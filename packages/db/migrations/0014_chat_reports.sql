-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

ALTER TABLE "reports" DROP CONSTRAINT "reports_subject_kind";--> statement-breakpoint
ALTER TABLE "reports" ADD COLUMN "message_id" uuid;--> statement-breakpoint
ALTER TABLE "reports" ADD COLUMN "mailed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_message_id_messages_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."messages"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "reports_message_idx" ON "reports" USING btree ("message_id");--> statement-breakpoint
ALTER TABLE "reports" ADD CONSTRAINT "reports_subject_kind" CHECK ("reports"."subject_kind" in ('post', 'comment', 'message'));--> statement-breakpoint
-- Reports a chat message in the current group, as app.report() does for the notice
-- board. Only a message this member can read: in the chat of the group, or of a
-- floor they are on. Any other gives the same answer as one that does not exist.
CREATE FUNCTION app.report_message(p_message uuid, p_reason text, p_explanation text)
	RETURNS uuid
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_group uuid := app.current_group_id();
	v_me uuid;
	v_author uuid;
	v_created timestamptz;
	v_id uuid;
BEGIN
	IF app.member_role() IS NULL THEN
		RAISE EXCEPTION 'not a member' USING ERRCODE = '42501';
	END IF;
	SELECT m.author_actor_id, m.created_at INTO v_author, v_created
		FROM public.messages m
		WHERE m.id = p_message AND m.group_id = v_group
			AND (m.subgroup_id IS NULL OR EXISTS (SELECT 1 FROM public.subgroup_members sm
				WHERE sm.subgroup_id = m.subgroup_id AND sm.user_id = app.current_user_id()));
	IF v_author IS NULL THEN
		RAISE EXCEPTION 'nothing to report' USING ERRCODE = 'P0002';
	END IF;
	v_me := app.my_actor();
	IF v_author = v_me THEN
		RAISE EXCEPTION 'own message' USING ERRCODE = '22023';
	END IF;
	SELECT r.id INTO v_id FROM public.reports r
		WHERE r.group_id = v_group AND r.reporter_actor_id = v_me AND r.status = 'open'
			AND r.message_id = p_message;
	IF v_id IS NOT NULL THEN
		RETURN v_id;
	END IF;
	INSERT INTO public.reports (group_id, subject_kind, message_id, subject_author_actor_id,
			subject_created_at, reporter_actor_id, reason, explanation)
		VALUES (v_group, 'message', p_message, v_author, v_created, v_me, p_reason,
			coalesce(p_explanation, ''))
		RETURNING id INTO v_id;
	RETURN v_id;
END
$$;
--> statement-breakpoint
-- The text of the chat messages that wait for a decision, for an owner or admin.
-- Also from the chat of a floor they are not on: someone on that floor showed them
-- this one message by reporting it. After the decision they no longer see it.
CREATE FUNCTION app.reported_messages() RETURNS TABLE (report_id uuid, body text)
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT r.id, m.body
		FROM public.reports r
			JOIN public.messages m ON m.id = r.message_id AND m.group_id = r.group_id
		WHERE r.group_id = app.current_group_id() AND r.status = 'open'
			AND app.member_role() IN ('owner', 'admin')
$$;
--> statement-breakpoint
-- As in 0008, and now also for chat messages.
CREATE OR REPLACE FUNCTION app.decide_report(p_report uuid, p_decision text, p_reason text)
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
	PERFORM pg_advisory_xact_lock(hashtext('report:'
		|| coalesce(v_report.post_id, v_report.message_id, v_report.id)::text));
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
			OR (v_report.subject_kind = 'message' AND r.message_id = v_report.message_id)
			OR (v_report.subject_kind = 'post' AND r.post_id = v_report.post_id
				AND (r.subject_kind = 'post' OR p_decision = 'removed'))
		);
	IF p_decision = 'removed' THEN
		IF v_report.subject_kind = 'message' THEN
			DELETE FROM public.messages WHERE id = v_report.message_id AND group_id = v_group;
		ELSIF v_report.subject_kind = 'comment' THEN
			DELETE FROM public.comments WHERE id = v_report.comment_id AND group_id = v_group;
		ELSE
			DELETE FROM public.posts WHERE id = v_report.post_id AND group_id = v_group;
		END IF;
	END IF;
	RETURN true;
END
$$;
--> statement-breakpoint
-- The addresses of the owners and admins, to tell them about a new report. Only for
-- who made the report, once, and without their own address: an admin who reports
-- something need not be told.
CREATE FUNCTION app.claim_report_mail(p_report uuid) RETURNS TABLE (email text)
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_group uuid := app.current_group_id();
	v_me uuid := app.current_user_id();
BEGIN
	IF app.member_role() IS NULL THEN
		RETURN;
	END IF;
	UPDATE public.reports r SET mailed_at = now()
		FROM public.actors a
		WHERE r.id = p_report AND r.group_id = v_group AND r.status = 'open' AND r.mailed_at IS NULL
			AND a.id = r.reporter_actor_id AND a.user_id = v_me;
	IF NOT FOUND THEN
		RETURN;
	END IF;
	RETURN QUERY
		SELECT u.email FROM public.memberships m
			JOIN public.users u ON u.id = m.user_id
			WHERE m.group_id = v_group AND m.status = 'active' AND m.role IN ('owner', 'admin')
				AND m.user_id <> v_me
			ORDER BY u.email;
END
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.report_message(uuid, text, text) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.reported_messages() FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.claim_report_mail(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.report_message(uuid, text, text) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.reported_messages() TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.claim_report_mail(uuid) TO closeknit_app;
--> statement-breakpoint
GRANT SELECT (message_id) ON public.reports TO closeknit_app;
