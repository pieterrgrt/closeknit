-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

-- Hands the current group to another active member; the old owner becomes an
-- admin. False if the signed-in user is not the owner, or the other person is
-- not an active member. The same limit as in app.create_group() applies, or
-- handing groups over would be a way around it.
CREATE FUNCTION app.transfer_ownership(p_user uuid) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_group uuid := app.current_group_id();
	v_me uuid := app.current_user_id();
BEGIN
	-- One change of owner per group at a time, and the new owner cannot delete
	-- their account halfway. Roles are read after both locks.
	PERFORM 1 FROM public.groups WHERE id = v_group FOR UPDATE;
	PERFORM 1 FROM public.users WHERE id = p_user FOR UPDATE;
	IF coalesce(app.member_role(), '') <> 'owner' OR p_user = v_me THEN
		RETURN false;
	END IF;
	PERFORM 1 FROM public.memberships
		WHERE group_id = v_group AND user_id = p_user AND status = 'active'
		FOR UPDATE;
	IF NOT FOUND THEN
		RETURN false;
	END IF;
	IF (SELECT count(*) FROM public.memberships WHERE user_id = p_user AND role = 'owner') >= 10 THEN
		RAISE EXCEPTION 'too many groups' USING ERRCODE = 'CK001';
	END IF;
	UPDATE public.memberships SET role = 'admin' WHERE group_id = v_group AND user_id = v_me;
	UPDATE public.memberships SET role = 'owner' WHERE group_id = v_group AND user_id = p_user;
	RETURN true;
END
$$;
--> statement-breakpoint
-- Deletes the current group with everything in it, for good. Owner only; false
-- for anyone else.
CREATE FUNCTION app.delete_group() RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_group uuid := app.current_group_id();
BEGIN
	PERFORM 1 FROM public.groups WHERE id = v_group FOR UPDATE;
	IF coalesce(app.member_role(), '') <> 'owner' THEN
		RETURN false;
	END IF;
	DELETE FROM public.groups WHERE id = v_group;
	RETURN FOUND;
END
$$;
--> statement-breakpoint
-- Deletes the signed-in user with everything of theirs, for good: sessions,
-- passkeys, memberships, messages, replies, chat and reports. False while they
-- own a group, which would be left without an owner. Sign-in links for their
-- address go too, so an old one does not open a new account.
CREATE FUNCTION app.delete_account() RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_me uuid := app.current_user_id();
	v_email text;
BEGIN
	-- The same lock as in app.create_group() and app.transfer_ownership(), so
	-- nobody becomes an owner between the check and the delete.
	SELECT email INTO v_email FROM public.users WHERE id = v_me FOR UPDATE;
	IF NOT FOUND THEN
		RETURN false;
	END IF;
	IF EXISTS (SELECT 1 FROM public.memberships WHERE user_id = v_me AND role = 'owner') THEN
		RETURN false;
	END IF;
	DELETE FROM public.login_tokens WHERE email = v_email;
	DELETE FROM public.users WHERE id = v_me;
	RETURN true;
END
$$;
--> statement-breakpoint
-- What the signed-in user wrote in the chats of the current group, for their
-- download: also in the chat of a floor they have left, which the policy on
-- messages no longer shows them.
CREATE FUNCTION app.my_messages()
	RETURNS TABLE (id uuid, floor text, body text, created_at timestamptz)
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT m.id, s.name, m.body, m.created_at
		FROM public.messages m
			JOIN public.actors a ON a.id = m.author_actor_id
			LEFT JOIN public.subgroups s ON s.id = m.subgroup_id
		WHERE m.group_id = app.current_group_id() AND a.user_id = app.current_user_id()
			AND app.member_role() IS NOT NULL
		ORDER BY m.created_at, m.id
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.transfer_ownership(uuid) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.delete_group() FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.delete_account() FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.my_messages() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.transfer_ownership(uuid) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.delete_group() TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.delete_account() TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.my_messages() TO closeknit_app;
