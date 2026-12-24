-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

ALTER TABLE "events" ADD COLUMN "edited_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "posts" ADD COLUMN "edited_at" timestamp with time zone;--> statement-breakpoint
-- The author can change the title and text of a post they wrote; admins cannot.
-- The floor it is for stays as it is. False without the right to.
CREATE FUNCTION app.update_post(p_post uuid, p_title text, p_body text) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	UPDATE public.posts p
		SET title = p_title, body = p_body,
			edited_at = CASE
				WHEN p.title IS DISTINCT FROM p_title OR p.body IS DISTINCT FROM p_body THEN now()
				ELSE p.edited_at
			END
		WHERE p.id = p_post AND p.group_id = app.current_group_id()
			AND app.member_role() IS NOT NULL
			AND p.author_actor_id = app.my_actor();
	RETURN FOUND;
END
$$;
--> statement-breakpoint
-- The author can change an activity that has not been called off; admins cannot.
-- The floor it is for stays as it is, and existing answers stay. False without the right to.
CREATE FUNCTION app.update_event(p_event uuid, p_title text, p_description text,
		p_starts timestamptz, p_ends timestamptz, p_place text) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	UPDATE public.events e
		SET title = p_title, description = p_description, location = p_place,
			starts_at = p_starts, ends_at = p_ends,
			edited_at = CASE
				WHEN (e.title, e.description, e.location, e.starts_at, e.ends_at)
					IS DISTINCT FROM (p_title, p_description, p_place, p_starts, p_ends)
				THEN now()
				ELSE e.edited_at
			END
		WHERE e.id = p_event AND e.group_id = app.current_group_id()
			AND e.canceled_at IS NULL
			AND app.sees_floor(e.subgroup_id)
			AND e.author_actor_id = app.my_actor();
	RETURN FOUND;
END
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.update_post(uuid, text, text) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.update_event(uuid, text, text, timestamptz, timestamptz, text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.update_post(uuid, text, text) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.update_event(uuid, text, text, timestamptz, timestamptz, text) TO closeknit_app;
