-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

CREATE TABLE "reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"subject_kind" text NOT NULL,
	"post_id" uuid,
	"comment_id" uuid,
	"subject_author_actor_id" uuid NOT NULL,
	"subject_created_at" timestamp with time zone NOT NULL,
	"reporter_actor_id" uuid NOT NULL,
	"reason" text NOT NULL,
	"explanation" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"decision_reason" text,
	"decided_by_actor_id" uuid,
	"decided_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reports_subject_kind" CHECK ("reports"."subject_kind" in ('post', 'comment')),
	CONSTRAINT "reports_reason" CHECK ("reports"."reason" in ('illegal', 'harassment', 'privacy', 'spam', 'other')),
	CONSTRAINT "reports_explanation_length" CHECK (char_length("reports"."explanation") <= 2000),
	CONSTRAINT "reports_status" CHECK ("reports"."status" in ('open', 'removed', 'kept')),
	CONSTRAINT "reports_decision" CHECK (("reports"."status" = 'open' and "reports"."decided_at" is null and "reports"."decision_reason" is null) or ("reports"."status" <> 'open' and "reports"."decided_at" is not null and char_length("reports"."decision_reason") between 1 and 2000))
);
--> statement-breakpoint
ALTER TABLE "reports" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_comment_id_comments_id_fk" FOREIGN KEY ("comment_id") REFERENCES "public"."comments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_subject_author_actor_id_actors_id_fk" FOREIGN KEY ("subject_author_actor_id") REFERENCES "public"."actors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_reporter_actor_id_actors_id_fk" FOREIGN KEY ("reporter_actor_id") REFERENCES "public"."actors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_decided_by_actor_id_actors_id_fk" FOREIGN KEY ("decided_by_actor_id") REFERENCES "public"."actors"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_post_fk" FOREIGN KEY ("group_id","post_id") REFERENCES "public"."posts"("group_id","id") ON DELETE set null ("post_id") ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "reports_group_idx" ON "reports" USING btree ("group_id","status","created_at");--> statement-breakpoint
CREATE INDEX "reports_post_idx" ON "reports" USING btree ("post_id");--> statement-breakpoint
CREATE INDEX "reports_comment_idx" ON "reports" USING btree ("comment_id");--> statement-breakpoint
CREATE INDEX "reports_reporter_idx" ON "reports" USING btree ("reporter_actor_id");--> statement-breakpoint
CREATE INDEX "reports_subject_author_idx" ON "reports" USING btree ("subject_author_actor_id");--> statement-breakpoint
CREATE POLICY "reports_select" ON "reports" AS PERMISSIVE FOR SELECT TO public USING ("reports"."group_id" = app.current_group_id() and (app.member_role() in ('owner', 'admin') or (app.member_role() is not null and "reports"."reporter_actor_id" in (select a.id from actors a where a.user_id = app.current_user_id()))));
--> statement-breakpoint
-- Reports a message, or a reply to it, in the current group. An active member
-- only, never their own. Reporting the same thing twice while it is open gives
-- back the first report.
CREATE FUNCTION app.report(p_post uuid, p_comment uuid, p_reason text, p_explanation text)
	RETURNS uuid
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_group uuid := app.current_group_id();
	v_me uuid;
	v_kind text;
	v_author uuid;
	v_created timestamptz;
	v_id uuid;
BEGIN
	IF app.member_role() IS NULL THEN
		RAISE EXCEPTION 'not a member' USING ERRCODE = '42501';
	END IF;
	IF p_comment IS NULL THEN
		v_kind := 'post';
		SELECT p.author_actor_id, p.created_at INTO v_author, v_created
			FROM public.posts p WHERE p.id = p_post AND p.group_id = v_group;
	ELSE
		v_kind := 'comment';
		SELECT c.author_actor_id, c.created_at INTO v_author, v_created
			FROM public.comments c
			WHERE c.id = p_comment AND c.post_id = p_post AND c.group_id = v_group;
	END IF;
	IF v_author IS NULL THEN
		RAISE EXCEPTION 'nothing to report' USING ERRCODE = 'P0002';
	END IF;
	v_me := app.my_actor();
	IF v_author = v_me THEN
		RAISE EXCEPTION 'own message' USING ERRCODE = '22023';
	END IF;
	SELECT r.id INTO v_id FROM public.reports r
		WHERE r.group_id = v_group AND r.reporter_actor_id = v_me AND r.status = 'open'
			AND r.subject_kind = v_kind AND r.post_id = p_post
			AND r.comment_id IS NOT DISTINCT FROM p_comment;
	IF v_id IS NOT NULL THEN
		RETURN v_id;
	END IF;
	INSERT INTO public.reports (group_id, subject_kind, post_id, comment_id,
			subject_author_actor_id, subject_created_at, reporter_actor_id, reason, explanation)
		VALUES (v_group, v_kind, p_post, p_comment, v_author, v_created, v_me, p_reason,
			coalesce(p_explanation, ''))
		RETURNING id INTO v_id;
	RETURN v_id;
END
$$;
--> statement-breakpoint
-- An owner or admin decides on an open report: 'removed' deletes the message or
-- reply for good, 'kept' leaves it. Other open reports about the same thing get
-- the same decision, and so do open reports about the replies of a removed
-- message. False if there is no open report or no right to decide.
CREATE FUNCTION app.decide_report(p_report uuid, p_decision text, p_reason text)
	RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_group uuid := app.current_group_id();
	v_report public.reports;
BEGIN
	IF p_decision NOT IN ('removed', 'kept') THEN
		RAISE EXCEPTION 'unknown decision' USING ERRCODE = '22023';
	END IF;
	IF char_length(coalesce(p_reason, '')) NOT BETWEEN 1 AND 2000 THEN
		RAISE EXCEPTION 'reasons required' USING ERRCODE = '22023';
	END IF;
	IF coalesce(app.member_role(), '') NOT IN ('owner', 'admin') THEN
		RETURN false;
	END IF;
	SELECT * INTO v_report FROM public.reports
		WHERE id = p_report AND group_id = v_group AND status = 'open';
	IF NOT FOUND THEN
		RETURN false;
	END IF;
	-- One decision per message at a time, so two admins cannot lock each other out.
	PERFORM pg_advisory_xact_lock(hashtext('report:' || coalesce(v_report.post_id, v_report.id)::text));
	SELECT * INTO v_report FROM public.reports
		WHERE id = p_report AND status = 'open'
		FOR UPDATE;
	IF NOT FOUND THEN
		RETURN false;
	END IF;
	UPDATE public.reports r
		SET status = p_decision, decision_reason = p_reason,
			decided_by_actor_id = app.my_actor(), decided_at = now()
		WHERE r.group_id = v_group AND r.status = 'open' AND (
			r.id = v_report.id
			OR (v_report.subject_kind = 'comment' AND r.subject_kind = 'comment'
				AND r.comment_id = v_report.comment_id)
			OR (v_report.subject_kind = 'post' AND r.post_id = v_report.post_id
				AND (r.subject_kind = 'post' OR p_decision = 'removed'))
		);
	IF p_decision = 'removed' THEN
		IF v_report.subject_kind = 'comment' THEN
			DELETE FROM public.comments WHERE id = v_report.comment_id AND group_id = v_group;
		ELSE
			DELETE FROM public.posts WHERE id = v_report.post_id AND group_id = v_group;
		END IF;
	END IF;
	RETURN true;
END
$$;
--> statement-breakpoint
-- For the signed-in member: what of theirs was removed after a report in this
-- group, and why (DSA art. 17). Without who reported it.
CREATE FUNCTION app.my_removals()
	RETURNS TABLE (subject_kind text, subject_created_at timestamptz, reason text,
		decision_reason text, decided_at timestamptz)
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT DISTINCT r.subject_kind, r.subject_created_at, r.reason, r.decision_reason, r.decided_at
		FROM public.reports r
			JOIN public.actors a ON a.id = r.subject_author_actor_id
		WHERE r.group_id = app.current_group_id() AND r.status = 'removed'
			AND a.user_id = app.current_user_id() AND app.member_role() IS NOT NULL
		ORDER BY r.decided_at DESC
$$;
--> statement-breakpoint
-- Whether the signed-in user made this report; the app role cannot read who did.
CREATE FUNCTION app.reported_by_me(p_report uuid) RETURNS boolean
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT EXISTS (SELECT 1 FROM public.reports r JOIN public.actors a ON a.id = r.reporter_actor_id
		WHERE r.id = p_report AND a.user_id = app.current_user_id())
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.reported_by_me(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.reported_by_me(uuid) TO closeknit_app;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.report(uuid, uuid, text, text) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.decide_report(uuid, text, text) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.my_removals() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.report(uuid, uuid, text, text) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.decide_report(uuid, text, text) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.my_removals() TO closeknit_app;
--> statement-breakpoint
-- Reports are written only through the functions above.
REVOKE INSERT, UPDATE, DELETE ON public.reports FROM closeknit_app;
--> statement-breakpoint
-- Nobody sees who reported, admins included: every column but that one.
REVOKE SELECT ON public.reports FROM closeknit_app;
--> statement-breakpoint
GRANT SELECT (id, group_id, subject_kind, post_id, comment_id, subject_author_actor_id,
	subject_created_at, reason, explanation, status, decision_reason, decided_by_actor_id,
	decided_at, created_at) ON public.reports TO closeknit_app;
