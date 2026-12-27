-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

ALTER TABLE "comments" ADD COLUMN "edited_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "edited_at" timestamp with time zone;--> statement-breakpoint
-- The owner of a thing can change its title and description; admins cannot.
-- Its kind and status stay as they are. False without the right to.
CREATE FUNCTION app.update_item(p_item uuid, p_title text, p_description text) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	UPDATE public.items i
		SET title = p_title, description = p_description,
			edited_at = CASE
				WHEN i.title IS DISTINCT FROM p_title OR i.description IS DISTINCT FROM p_description
				THEN now()
				ELSE i.edited_at
			END
		WHERE i.id = p_item AND i.group_id = app.current_group_id()
			AND app.member_role() IS NOT NULL
			AND i.owner_actor_id = app.my_actor();
	RETURN FOUND;
END
$$;
--> statement-breakpoint
-- The author of a reply can change its text; admins cannot.
-- False without the right to.
CREATE FUNCTION app.update_comment(p_comment uuid, p_body text) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	UPDATE public.comments c
		SET body = p_body,
			edited_at = CASE
				WHEN c.body IS DISTINCT FROM p_body THEN now()
				ELSE c.edited_at
			END
		WHERE c.id = p_comment AND c.group_id = app.current_group_id()
			AND app.member_role() IS NOT NULL
			AND c.author_actor_id = app.my_actor();
	RETURN FOUND;
END
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.update_item(uuid, text, text) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.update_comment(uuid, text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.update_item(uuid, text, text) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.update_comment(uuid, text) TO closeknit_app;
