-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

ALTER TABLE "memberships" ADD COLUMN "urgent_mail" boolean DEFAULT true NOT NULL;--> statement-breakpoint
-- Members choose per group whether urgent notice-board messages are also sent
-- to them by e-mail. Only their own active membership, and never another column.
CREATE FUNCTION app.set_urgent_mail(p_urgent boolean) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	UPDATE public.memberships m SET urgent_mail = p_urgent
		WHERE m.group_id = app.current_group_id()
			AND m.user_id = app.current_user_id()
			AND m.status = 'active'
			AND app.member_role() IS NOT NULL;
	RETURN FOUND;
END
$$;
--> statement-breakpoint
-- As in 0013, without the members who turned the e-mail for urgent messages off.
CREATE OR REPLACE FUNCTION app.claim_urgent_mail(p_post uuid) RETURNS TABLE (email text)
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
				AND m.urgent_mail
				AND (v_floor IS NULL OR EXISTS (SELECT 1 FROM public.subgroup_members sm
					WHERE sm.subgroup_id = v_floor AND sm.user_id = m.user_id))
			ORDER BY u.email;
END
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.set_urgent_mail(boolean) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.set_urgent_mail(boolean) TO closeknit_app;
