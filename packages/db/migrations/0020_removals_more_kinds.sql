-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

ALTER TABLE "removals" DROP CONSTRAINT "removals_subject_kind";--> statement-breakpoint
ALTER TABLE "removals" ADD CONSTRAINT "removals_subject_kind" CHECK ("removals"."subject_kind" in ('post', 'comment', 'message', 'event', 'poll', 'item'));
--> statement-breakpoint
-- An owner or admin deletes a message, a reply, a chat message, an activity, a poll or an
-- item of someone else, for good, and says why (DSA art. 17). In the chat, an activity or
-- a poll of a floor only if they are on it, as in the policies on those tables. Open
-- reports about a message, a reply or a chat message are closed with the same reasons. If
-- one of them was about this very thing, the writer reads the reasons there and no
-- removal is kept. Activities, polls and items cannot be reported, so they always keep
-- one. False if it is not there, is one's own, or there is no right to delete it.
CREATE OR REPLACE FUNCTION app.remove_with_reason(p_kind text, p_subject uuid, p_reason text)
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
	v_reported boolean := false;
BEGIN
	IF p_kind IS NULL OR p_kind NOT IN ('post', 'comment', 'message', 'event', 'poll', 'item') THEN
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
	ELSIF p_kind = 'message' THEN
		SELECT m.author_actor_id, m.created_at INTO v_author, v_created
			FROM public.messages m
			WHERE m.id = p_subject AND m.group_id = v_group
				AND (m.subgroup_id IS NULL OR EXISTS (SELECT 1 FROM public.subgroup_members sm
					WHERE sm.subgroup_id = m.subgroup_id AND sm.user_id = app.current_user_id()))
			FOR UPDATE;
	ELSIF p_kind = 'event' THEN
		SELECT e.author_actor_id, e.created_at INTO v_author, v_created
			FROM public.events e
			WHERE e.id = p_subject AND e.group_id = v_group AND app.sees_floor(e.subgroup_id)
			FOR UPDATE;
	ELSIF p_kind = 'poll' THEN
		SELECT p.author_actor_id, p.created_at INTO v_author, v_created
			FROM public.polls p
			WHERE p.id = p_subject AND p.group_id = v_group AND app.sees_floor(p.subgroup_id)
			FOR UPDATE;
	ELSE
		SELECT i.owner_actor_id, i.created_at INTO v_author, v_created
			FROM public.items i WHERE i.id = p_subject AND i.group_id = v_group
			FOR UPDATE;
	END IF;
	IF v_author IS NULL OR v_author = v_me THEN
		RETURN false;
	END IF;
	IF p_kind IN ('post', 'comment', 'message') THEN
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
	END IF;
	IF p_kind = 'post' THEN
		DELETE FROM public.posts WHERE id = p_subject AND group_id = v_group;
	ELSIF p_kind = 'comment' THEN
		DELETE FROM public.comments WHERE id = p_subject AND group_id = v_group;
	ELSIF p_kind = 'message' THEN
		DELETE FROM public.messages WHERE id = p_subject AND group_id = v_group;
	ELSIF p_kind = 'event' THEN
		DELETE FROM public.events WHERE id = p_subject AND group_id = v_group;
	ELSIF p_kind = 'poll' THEN
		DELETE FROM public.polls WHERE id = p_subject AND group_id = v_group;
	ELSE
		DELETE FROM public.items WHERE id = p_subject AND group_id = v_group;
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
-- From now on only the maker deletes an activity, a poll or an item without saying why;
-- an owner or admin goes through app.remove_with_reason().
CREATE OR REPLACE FUNCTION app.delete_event(p_event uuid) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	DELETE FROM public.events e
		WHERE e.id = p_event AND e.group_id = app.current_group_id()
			AND app.sees_floor(e.subgroup_id) AND e.author_actor_id = app.my_actor();
	RETURN FOUND;
END
$$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION app.delete_poll(p_poll uuid) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	DELETE FROM public.polls p
		WHERE p.id = p_poll AND p.group_id = app.current_group_id()
			AND app.sees_floor(p.subgroup_id) AND p.author_actor_id = app.my_actor();
	RETURN FOUND;
END
$$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION app.delete_item(p_item uuid) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	DELETE FROM public.items i
		WHERE i.id = p_item AND i.group_id = app.current_group_id()
			AND app.member_role() IS NOT NULL AND i.owner_actor_id = app.my_actor();
	RETURN FOUND;
END
$$;
