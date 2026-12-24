-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

CREATE TABLE "notices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"location" text NOT NULL,
	"reason" text NOT NULL,
	"explanation" text NOT NULL,
	"notifier_name" text,
	"notifier_email" text,
	"locale" text NOT NULL,
	"group_id" uuid,
	"subject_kind" text,
	"subject_id" uuid,
	"subject_author_actor_id" uuid,
	"subject_created_at" timestamp with time zone,
	"status" text DEFAULT 'open' NOT NULL,
	"decision_reason" text,
	"decided_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notices_location_length" CHECK (char_length("notices"."location") between 1 and 500),
	CONSTRAINT "notices_reason" CHECK ("notices"."reason" in ('illegal', 'harassment', 'privacy', 'child_abuse', 'other')),
	CONSTRAINT "notices_explanation_length" CHECK (char_length("notices"."explanation") between 1 and 5000),
	CONSTRAINT "notices_notifier" CHECK ("notices"."reason" = 'child_abuse' or ("notices"."notifier_name" is not null and "notices"."notifier_email" is not null)),
	CONSTRAINT "notices_notifier_name_length" CHECK (char_length("notices"."notifier_name") between 1 and 100),
	CONSTRAINT "notices_notifier_email_length" CHECK (char_length("notices"."notifier_email") between 3 and 254),
	CONSTRAINT "notices_locale" CHECK ("notices"."locale" in ('nl', 'en')),
	CONSTRAINT "notices_subject_kind" CHECK ("notices"."subject_kind" in ('post', 'event', 'item')),
	CONSTRAINT "notices_status" CHECK ("notices"."status" in ('open', 'removed', 'kept')),
	CONSTRAINT "notices_decision" CHECK (("notices"."status" = 'open' and "notices"."decided_at" is null and "notices"."decision_reason" is null) or ("notices"."status" <> 'open' and "notices"."decided_at" is not null and char_length("notices"."decision_reason") between 1 and 2000))
);
--> statement-breakpoint
ALTER TABLE "notices" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "operators" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "operators" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "reports" ADD COLUMN "escalated_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "reports" ADD COLUMN "by_operator" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "notices" ADD CONSTRAINT "notices_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notices" ADD CONSTRAINT "notices_subject_author_actor_id_actors_id_fk" FOREIGN KEY ("subject_author_actor_id") REFERENCES "public"."actors"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "operators" ADD CONSTRAINT "operators_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "notices_status_idx" ON "notices" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "notices_group_idx" ON "notices" USING btree ("group_id");--> statement-breakpoint
CREATE INDEX "notices_subject_author_idx" ON "notices" USING btree ("subject_author_actor_id");--> statement-breakpoint
-- Everything about these two goes through the functions below.
REVOKE ALL ON public.operators, public.notices FROM closeknit_app;
--> statement-breakpoint
-- Whether the signed-in user is an operator of this server.
CREATE FUNCTION app.is_operator() RETURNS boolean
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT EXISTS (SELECT 1 FROM public.operators o WHERE o.user_id = app.current_user_id())
$$;
--> statement-breakpoint
-- Takes a notice from anyone, signed in or not. `p_slug`, `p_kind` and `p_subject` come
-- from the address in it, if it is one of ours. Whether that exists is not told: the
-- answer is only the number of the notice.
CREATE FUNCTION app.submit_notice(p_location text, p_reason text, p_explanation text,
		p_name text, p_email text, p_locale text, p_slug text, p_kind text, p_subject uuid)
	RETURNS uuid
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_group uuid;
	v_author uuid;
	v_created timestamptz;
	v_id uuid;
BEGIN
	SELECT g.id INTO v_group FROM public.groups g WHERE g.slug = p_slug;
	IF p_kind = 'post' THEN
		SELECT p.author_actor_id, p.created_at INTO v_author, v_created
			FROM public.posts p WHERE p.id = p_subject AND p.group_id = v_group;
	ELSIF p_kind = 'event' THEN
		SELECT e.author_actor_id, e.created_at INTO v_author, v_created
			FROM public.events e WHERE e.id = p_subject AND e.group_id = v_group;
	ELSIF p_kind = 'item' THEN
		SELECT i.owner_actor_id, i.created_at INTO v_author, v_created
			FROM public.items i WHERE i.id = p_subject AND i.group_id = v_group;
	END IF;
	INSERT INTO public.notices (location, reason, explanation, notifier_name, notifier_email,
			locale, group_id, subject_kind, subject_id, subject_author_actor_id, subject_created_at)
		VALUES (p_location, p_reason, p_explanation, p_name, p_email, p_locale, v_group,
			CASE WHEN v_author IS NOT NULL THEN p_kind END,
			CASE WHEN v_author IS NOT NULL THEN p_subject END, v_author, v_created)
		RETURNING id INTO v_id;
	RETURN v_id;
END
$$;
--> statement-breakpoint
-- The notices that wait for a decision, for an operator. The text of what it is about
-- is read now, not kept; null if it was not found or is gone.
CREATE FUNCTION app.operator_notices()
	RETURNS TABLE (id uuid, location text, reason text, explanation text, notifier_name text,
		notifier_email text, created_at timestamptz, group_name text, subject_kind text, body text)
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT n.id, n.location, n.reason, n.explanation, n.notifier_name, n.notifier_email,
			n.created_at, g.name, n.subject_kind,
			CASE n.subject_kind
				WHEN 'post' THEN (SELECT concat_ws(E'\n\n', p.title, nullif(p.body, ''))
					FROM public.posts p WHERE p.id = n.subject_id AND p.group_id = n.group_id)
				WHEN 'event' THEN (SELECT concat_ws(E'\n\n', e.title, nullif(e.location, ''), nullif(e.description, ''))
					FROM public.events e WHERE e.id = n.subject_id AND e.group_id = n.group_id)
				WHEN 'item' THEN (SELECT concat_ws(E'\n\n', i.title, nullif(i.description, ''))
					FROM public.items i WHERE i.id = n.subject_id AND i.group_id = n.group_id)
			END
		FROM public.notices n LEFT JOIN public.groups g ON g.id = n.group_id
		WHERE n.status = 'open' AND app.is_operator()
		ORDER BY n.created_at, n.id
$$;
--> statement-breakpoint
-- Carries out a decision on an open report; the callers check who may. Other open
-- reports about the same thing get the same decision, and so do open reports about
-- the replies of a removed message. The app role cannot call it.
CREATE FUNCTION app.settle_report(p_report uuid, p_decision text, p_reason text, p_by_operator boolean)
	RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_report public.reports;
BEGIN
	IF p_decision IS NULL OR p_decision NOT IN ('removed', 'kept') THEN
		RAISE EXCEPTION 'unknown decision' USING ERRCODE = '22023';
	END IF;
	IF char_length(coalesce(p_reason, '')) NOT BETWEEN 1 AND 2000 THEN
		RAISE EXCEPTION 'reasons required' USING ERRCODE = '22023';
	END IF;
	SELECT * INTO v_report FROM public.reports WHERE id = p_report AND status = 'open';
	IF NOT FOUND THEN
		RETURN false;
	END IF;
	-- One decision per message at a time, so two people cannot lock each other out.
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
			decided_by_actor_id = CASE WHEN p_by_operator THEN NULL ELSE app.my_actor() END,
			by_operator = p_by_operator, decided_at = now()
		WHERE r.group_id = v_report.group_id AND r.status = 'open' AND (
			r.id = v_report.id
			OR (v_report.subject_kind = 'comment' AND r.subject_kind = 'comment'
				AND r.comment_id = v_report.comment_id)
			OR (v_report.subject_kind = 'message' AND r.message_id = v_report.message_id)
			OR (v_report.subject_kind = 'post' AND r.post_id = v_report.post_id
				AND (r.subject_kind = 'post' OR p_decision = 'removed'))
		);
	IF p_decision = 'removed' THEN
		IF v_report.subject_kind = 'message' THEN
			DELETE FROM public.messages WHERE id = v_report.message_id AND group_id = v_report.group_id;
		ELSIF v_report.subject_kind = 'comment' THEN
			DELETE FROM public.comments WHERE id = v_report.comment_id AND group_id = v_report.group_id;
		ELSE
			DELETE FROM public.posts WHERE id = v_report.post_id AND group_id = v_report.group_id;
		END IF;
	END IF;
	RETURN true;
END
$$;
--> statement-breakpoint
-- As in 0014, through app.settle_report().
CREATE OR REPLACE FUNCTION app.decide_report(p_report uuid, p_decision text, p_reason text)
	RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	IF coalesce(app.member_role(), '') NOT IN ('owner', 'admin') OR NOT EXISTS (
		SELECT 1 FROM public.reports r WHERE r.id = p_report AND r.group_id = app.current_group_id()
	) THEN
		RETURN false;
	END IF;
	RETURN app.settle_report(p_report, p_decision, p_reason, false);
END
$$;
--> statement-breakpoint
-- Reports inside groups that nobody there decided on within seven days, in every
-- group, for an operator: only what was reported, without who reported it.
CREATE FUNCTION app.operator_reports()
	RETURNS TABLE (id uuid, group_name text, subject_kind text, reason text, explanation text,
		created_at timestamptz, body text)
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT r.id, g.name, r.subject_kind, r.reason, r.explanation, r.created_at,
			CASE r.subject_kind
				WHEN 'post' THEN (SELECT concat_ws(E'\n\n', p.title, nullif(p.body, ''))
					FROM public.posts p WHERE p.id = r.post_id)
				WHEN 'comment' THEN (SELECT c.body FROM public.comments c WHERE c.id = r.comment_id)
				ELSE (SELECT m.body FROM public.messages m WHERE m.id = r.message_id)
			END
		FROM public.reports r JOIN public.groups g ON g.id = r.group_id
		WHERE r.status = 'open' AND r.created_at <= now() - interval '7 days' AND app.is_operator()
		ORDER BY r.created_at, r.id
$$;
--> statement-breakpoint
-- An operator decides on such a report. False for anyone else, and before the seven
-- days are over: until then it is up to the group.
CREATE FUNCTION app.operator_decide_report(p_report uuid, p_decision text, p_reason text)
	RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	IF NOT app.is_operator() OR NOT EXISTS (SELECT 1 FROM public.reports r
			WHERE r.id = p_report AND r.created_at <= now() - interval '7 days') THEN
		RETURN false;
	END IF;
	RETURN app.settle_report(p_report, p_decision, p_reason, true);
END
$$;
--> statement-breakpoint
-- An operator decides on a notice. 'removed' deletes what it is about, if that is
-- known, and closes the open reports about it. Returns whom to tell, and whether
-- something was deleted: no row if there is no such open notice or no right to decide,
-- and no address if none was given.
CREATE FUNCTION app.operator_decide_notice(p_notice uuid, p_decision text, p_reason text)
	RETURNS TABLE (email text, locale text, deleted boolean)
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_notice public.notices;
	v_count integer := 0;
BEGIN
	IF NOT app.is_operator() THEN
		RETURN;
	END IF;
	IF p_decision IS NULL OR p_decision NOT IN ('removed', 'kept') THEN
		RAISE EXCEPTION 'unknown decision' USING ERRCODE = '22023';
	END IF;
	IF char_length(coalesce(p_reason, '')) NOT BETWEEN 1 AND 2000 THEN
		RAISE EXCEPTION 'reasons required' USING ERRCODE = '22023';
	END IF;
	UPDATE public.notices n
		SET status = p_decision, decision_reason = p_reason, decided_at = now()
		WHERE n.id = p_notice AND n.status = 'open'
		RETURNING * INTO v_notice;
	IF NOT FOUND THEN
		RETURN;
	END IF;
	IF p_decision = 'removed' THEN
		IF v_notice.subject_kind = 'post' THEN
			-- The same lock as app.settle_report().
			PERFORM pg_advisory_xact_lock(hashtext('report:' || v_notice.subject_id::text));
			UPDATE public.reports r
				SET status = 'removed', decision_reason = p_reason, by_operator = true, decided_at = now()
				WHERE r.group_id = v_notice.group_id AND r.post_id = v_notice.subject_id AND r.status = 'open';
			DELETE FROM public.posts WHERE id = v_notice.subject_id AND group_id = v_notice.group_id;
			GET DIAGNOSTICS v_count = ROW_COUNT;
		ELSIF v_notice.subject_kind = 'event' THEN
			DELETE FROM public.events WHERE id = v_notice.subject_id AND group_id = v_notice.group_id;
			GET DIAGNOSTICS v_count = ROW_COUNT;
		ELSIF v_notice.subject_kind = 'item' THEN
			DELETE FROM public.items WHERE id = v_notice.subject_id AND group_id = v_notice.group_id;
			GET DIAGNOSTICS v_count = ROW_COUNT;
		END IF;
		IF v_count = 0 THEN
			-- It was gone already: the writer is not told that Closeknit deleted it.
			UPDATE public.notices SET subject_author_actor_id = NULL WHERE id = v_notice.id;
		END IF;
	END IF;
	RETURN QUERY SELECT v_notice.notifier_email, v_notice.locale, v_count > 0;
END
$$;
--> statement-breakpoint
-- How many reports passed the seven days since the last time this was asked, so that
-- Closeknit is told once about each.
CREATE FUNCTION app.claim_overdue_reports() RETURNS integer
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_count integer;
BEGIN
	UPDATE public.reports SET escalated_at = now()
		WHERE status = 'open' AND escalated_at IS NULL AND created_at <= now() - interval '7 days';
	GET DIAGNOSTICS v_count = ROW_COUNT;
	RETURN v_count;
END
$$;
--> statement-breakpoint
-- As in 0008, and now also what Closeknit removed, after a report or a notice. Without
-- who reported it.
DROP FUNCTION app.my_removals();
--> statement-breakpoint
CREATE FUNCTION app.my_removals()
	RETURNS TABLE (subject_kind text, subject_created_at timestamptz, reason text,
		decision_reason text, decided_at timestamptz, by_operator boolean)
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT r.subject_kind, r.subject_created_at, r.reason, r.decision_reason, r.decided_at, r.by_operator
		FROM public.reports r
			JOIN public.actors a ON a.id = r.subject_author_actor_id
		WHERE r.group_id = app.current_group_id() AND r.status = 'removed'
			AND a.user_id = app.current_user_id() AND app.member_role() IS NOT NULL
	UNION
	SELECT n.subject_kind, n.subject_created_at, n.reason, n.decision_reason, n.decided_at, true
		FROM public.notices n
			JOIN public.actors a ON a.id = n.subject_author_actor_id
		WHERE n.group_id = app.current_group_id() AND n.status = 'removed'
			AND a.user_id = app.current_user_id() AND app.member_role() IS NOT NULL
			-- Not twice, if there were reports about it that the same decision closed.
			AND NOT EXISTS (SELECT 1 FROM public.reports r
				WHERE r.group_id = n.group_id AND r.by_operator AND r.subject_kind = n.subject_kind
					AND r.subject_author_actor_id = n.subject_author_actor_id
					AND r.subject_created_at = n.subject_created_at AND r.decided_at = n.decided_at)
	ORDER BY 5 DESC
$$;
--> statement-breakpoint
-- As in 0011; notices go after the same six months and count as reports.
CREATE OR REPLACE FUNCTION app.purge_expired() RETURNS TABLE (sessions integer, reports integer)
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_notices integer;
BEGIN
	DELETE FROM public.sessions s WHERE s.expires_at <= now();
	GET DIAGNOSTICS sessions = ROW_COUNT;
	DELETE FROM public.reports r WHERE r.status <> 'open' AND r.decided_at <= now() - interval '6 months';
	GET DIAGNOSTICS reports = ROW_COUNT;
	DELETE FROM public.notices n WHERE n.status <> 'open' AND n.decided_at <= now() - interval '6 months';
	GET DIAGNOSTICS v_notices = ROW_COUNT;
	reports := reports + v_notices;
	RETURN NEXT;
END
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.settle_report(uuid, text, text, boolean) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.is_operator(), app.operator_notices(), app.operator_reports(),
	app.operator_decide_report(uuid, text, text), app.operator_decide_notice(uuid, text, text),
	app.submit_notice(text, text, text, text, text, text, text, text, uuid),
	app.claim_overdue_reports(), app.my_removals() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.is_operator(), app.operator_notices(), app.operator_reports(),
	app.operator_decide_report(uuid, text, text), app.operator_decide_notice(uuid, text, text),
	app.submit_notice(text, text, text, text, text, text, text, text, uuid),
	app.claim_overdue_reports(), app.my_removals() TO closeknit_app;
