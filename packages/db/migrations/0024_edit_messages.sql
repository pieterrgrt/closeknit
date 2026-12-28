-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

ALTER TABLE "messages" ADD COLUMN "edited_at" timestamp with time zone;--> statement-breakpoint
-- The author of a chat message can change its text; admins cannot.
-- Only in a chat they can still read. False without the right to.
CREATE FUNCTION app.update_message(p_message uuid, p_body text) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	UPDATE public.messages m
		SET body = p_body,
			edited_at = CASE
				WHEN m.body IS DISTINCT FROM p_body THEN now()
				ELSE m.edited_at
			END
		WHERE m.id = p_message AND m.group_id = app.current_group_id()
			AND app.sees_floor(m.subgroup_id)
			AND m.author_actor_id = app.my_actor();
	RETURN FOUND;
END
$$;
--> statement-breakpoint
-- Also the moment the author last changed a message, for the account download.
DROP FUNCTION app.my_messages();--> statement-breakpoint
CREATE FUNCTION app.my_messages()
	RETURNS TABLE (id uuid, floor text, body text, edited_at timestamptz, created_at timestamptz)
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT m.id, s.name, m.body, m.edited_at, m.created_at
		FROM public.messages m
			JOIN public.actors a ON a.id = m.author_actor_id
			LEFT JOIN public.subgroups s ON s.id = m.subgroup_id
		WHERE m.group_id = app.current_group_id() AND a.user_id = app.current_user_id()
			AND app.member_role() IS NOT NULL
		ORDER BY m.created_at, m.id
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.update_message(uuid, text) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.my_messages() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.update_message(uuid, text) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.my_messages() TO closeknit_app;
