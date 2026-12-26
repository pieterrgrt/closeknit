-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

CREATE TABLE "removals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"subject_kind" text NOT NULL,
	"subject_author_actor_id" uuid NOT NULL,
	"subject_created_at" timestamp with time zone NOT NULL,
	"reason" text NOT NULL,
	"removed_by_actor_id" uuid,
	"removed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "removals_subject_kind" CHECK ("removals"."subject_kind" in ('post', 'comment', 'message')),
	CONSTRAINT "removals_reason_length" CHECK (char_length("removals"."reason") between 1 and 2000)
);
--> statement-breakpoint
ALTER TABLE "removals" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "removals" ADD CONSTRAINT "removals_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "removals" ADD CONSTRAINT "removals_subject_author_actor_id_actors_id_fk" FOREIGN KEY ("subject_author_actor_id") REFERENCES "public"."actors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "removals" ADD CONSTRAINT "removals_removed_by_actor_id_actors_id_fk" FOREIGN KEY ("removed_by_actor_id") REFERENCES "public"."actors"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "removals_subject_author_idx" ON "removals" USING btree ("group_id","subject_author_actor_id");--> statement-breakpoint
CREATE INDEX "removals_removed_at_idx" ON "removals" USING btree ("removed_at");--> statement-breakpoint
-- Everything about it goes through the functions below.
REVOKE ALL ON public.removals FROM closeknit_app;
--> statement-breakpoint
-- An owner or admin deletes a message, a reply or a chat message of someone else, for
-- good, and says why (DSA art. 17). In the chat of a floor only if they are on it, as
-- in the policy on `messages`. Open reports about it, and about the replies of a
-- message, are closed with the same reasons. If one of them was about this very thing,
-- the writer reads the reasons there and no removal is kept. False if it is not there,
-- is one's own, or there is no right to delete it.
CREATE FUNCTION app.remove_with_reason(p_kind text, p_subject uuid, p_reason text)
	RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_group uuid := app.current_group_id();
	v_me uuid;
	v_lock uuid := p_subject;
	v_author uuid;
	v_created timestamptz;
	v_reported boolean;
BEGIN
	IF p_kind IS NULL OR p_kind NOT IN ('post', 'comment', 'message') THEN
		RAISE EXCEPTION 'unknown kind' USING ERRCODE = '22023';
	END IF;
	IF char_length(coalesce(p_reason, '')) NOT BETWEEN 1 AND 2000 THEN
		RAISE EXCEPTION 'reasons required' USING ERRCODE = '22023';
	END IF;
	IF coalesce(app.member_role(), '') NOT IN ('owner', 'admin') THEN
		RETURN false;
	END IF;
	v_me := app.my_actor();
	IF p_kind = 'comment' THEN
		SELECT c.post_id INTO v_lock FROM public.comments c
			WHERE c.id = p_subject AND c.group_id = v_group;
		IF NOT FOUND THEN
			RETURN false;
		END IF;
	END IF;
	-- The same lock as app.settle_report().
	PERFORM pg_advisory_xact_lock(hashtext('report:' || v_lock::text));
	IF p_kind = 'post' THEN
		SELECT p.author_actor_id, p.created_at INTO v_author, v_created
			FROM public.posts p WHERE p.id = p_subject AND p.group_id = v_group
			FOR UPDATE;
	ELSIF p_kind = 'comment' THEN
		SELECT c.author_actor_id, c.created_at INTO v_author, v_created
			FROM public.comments c WHERE c.id = p_subject AND c.group_id = v_group
			FOR UPDATE;
	ELSE
		SELECT m.author_actor_id, m.created_at INTO v_author, v_created
			FROM public.messages m
			WHERE m.id = p_subject AND m.group_id = v_group
				AND (m.subgroup_id IS NULL OR EXISTS (SELECT 1 FROM public.subgroup_members sm
					WHERE sm.subgroup_id = m.subgroup_id AND sm.user_id = app.current_user_id()))
			FOR UPDATE;
	END IF;
	IF v_author IS NULL OR v_author = v_me THEN
		RETURN false;
	END IF;
	WITH closed AS (
		UPDATE public.reports r
			SET status = 'removed', decision_reason = p_reason, decided_by_actor_id = v_me,
				decided_at = now()
			WHERE r.group_id = v_group AND r.status = 'open' AND CASE p_kind
				WHEN 'post' THEN r.post_id = p_subject
				WHEN 'comment' THEN r.comment_id = p_subject
				ELSE r.message_id = p_subject
			END
			RETURNING r.subject_kind
	)
	SELECT EXISTS (SELECT 1 FROM closed WHERE closed.subject_kind = p_kind) INTO v_reported;
	IF p_kind = 'post' THEN
		DELETE FROM public.posts WHERE id = p_subject AND group_id = v_group;
	ELSIF p_kind = 'comment' THEN
		DELETE FROM public.comments WHERE id = p_subject AND group_id = v_group;
	ELSE
		DELETE FROM public.messages WHERE id = p_subject AND group_id = v_group;
	END IF;
	IF NOT v_reported THEN
		INSERT INTO public.removals (group_id, subject_kind, subject_author_actor_id,
				subject_created_at, reason, removed_by_actor_id)
			VALUES (v_group, p_kind, v_author, v_created, p_reason, v_me);
	END IF;
	RETURN true;
END
$$;
--> statement-breakpoint
-- For the signed-in member: what of theirs an owner or admin of this group deleted
-- without a report, and why. `app.my_removals()` has the rest.
CREATE FUNCTION app.my_direct_removals()
	RETURNS TABLE (subject_kind text, subject_created_at timestamptz, reason text,
		removed_at timestamptz)
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT r.subject_kind, r.subject_created_at, r.reason, r.removed_at
		FROM public.removals r
			JOIN public.actors a ON a.id = r.subject_author_actor_id
		WHERE r.group_id = app.current_group_id() AND a.user_id = app.current_user_id()
			AND app.member_role() IS NOT NULL
$$;
--> statement-breakpoint
-- Removals go after the same six months as reports in app.purge_expired(). Takes no
-- arguments, so the app role cannot use it to delete anything else.
CREATE FUNCTION app.purge_removals() RETURNS integer
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_count integer;
BEGIN
	DELETE FROM public.removals r WHERE r.removed_at <= now() - interval '6 months';
	GET DIAGNOSTICS v_count = ROW_COUNT;
	RETURN v_count;
END
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.remove_with_reason(text, uuid, text), app.my_direct_removals(),
	app.purge_removals() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.remove_with_reason(text, uuid, text), app.my_direct_removals(),
	app.purge_removals() TO closeknit_app;
