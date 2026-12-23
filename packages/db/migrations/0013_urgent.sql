-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

ALTER TABLE "posts" ADD COLUMN "urgent" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "posts" ADD COLUMN "urgent_mailed_at" timestamp with time zone;--> statement-breakpoint
-- The addresses an urgent message goes to: the other active members of the group,
-- or of the floor it is for. Only for the author of the message, while they are an
-- active member, and only once per message, so it cannot be used to look up
-- addresses again later. The app role has no other way to read them.
CREATE FUNCTION app.claim_urgent_mail(p_post uuid) RETURNS TABLE (email text)
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_group uuid := app.current_group_id();
	v_me uuid := app.current_user_id();
	v_floor uuid;
BEGIN
	IF app.member_role() IS NULL THEN
		RETURN;
	END IF;
	UPDATE public.posts p SET urgent_mailed_at = now()
		FROM public.actors a
		WHERE p.id = p_post AND p.group_id = v_group AND p.urgent AND p.urgent_mailed_at IS NULL
			AND a.id = p.author_actor_id AND a.user_id = v_me
		RETURNING p.subgroup_id INTO v_floor;
	IF NOT FOUND THEN
		RETURN;
	END IF;
	RETURN QUERY
		SELECT u.email FROM public.memberships m
			JOIN public.users u ON u.id = m.user_id
			WHERE m.group_id = v_group AND m.status = 'active' AND m.user_id <> v_me
				AND (v_floor IS NULL OR EXISTS (SELECT 1 FROM public.subgroup_members sm
					WHERE sm.subgroup_id = v_floor AND sm.user_id = m.user_id))
			ORDER BY u.email;
END
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.claim_urgent_mail(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.claim_urgent_mail(uuid) TO closeknit_app;
