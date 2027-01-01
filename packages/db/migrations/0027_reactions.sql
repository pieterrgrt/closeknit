-- SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

CREATE TABLE "reactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"post_id" uuid,
	"message_id" uuid,
	"kind" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reactions_post_unique" UNIQUE("user_id","post_id","kind"),
	CONSTRAINT "reactions_message_unique" UNIQUE("user_id","message_id","kind"),
	CONSTRAINT "reactions_kind" CHECK ("reactions"."kind" in ('thumb', 'heart')),
	CONSTRAINT "reactions_one_target" CHECK (("reactions"."post_id" is not null and "reactions"."message_id" is null) or ("reactions"."post_id" is null and "reactions"."message_id" is not null))
);
--> statement-breakpoint
ALTER TABLE "reactions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "reactions" ADD CONSTRAINT "reactions_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reactions" ADD CONSTRAINT "reactions_message_id_messages_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."messages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reactions" ADD CONSTRAINT "reactions_member_fk" FOREIGN KEY ("group_id","user_id") REFERENCES "public"."memberships"("group_id","user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "reactions_post_idx" ON "reactions" USING btree ("post_id");--> statement-breakpoint
CREATE INDEX "reactions_message_idx" ON "reactions" USING btree ("message_id");--> statement-breakpoint
CREATE POLICY "reactions_select_own" ON "reactions" AS PERMISSIVE FOR SELECT TO public USING ("reactions"."group_id" = app.current_group_id() and "reactions"."user_id" = app.current_user_id());
--> statement-breakpoint
-- Only the functions below write; the app role reads its own rows and no more.
REVOKE INSERT, UPDATE, DELETE ON public.reactions FROM closeknit_app;
--> statement-breakpoint
-- Sets or takes back the signed-in member's reaction (`thumb` or `heart`) to a message
-- on the board (`post`) or in the chat (`message`): `p_on` true puts it there, false
-- takes it away. False when the message is not in this group or is for a floor the
-- member is not on, and for a member without an active membership. Raises 22023 for
-- an unknown kind or target, and 54000 for more than thirty new reactions in a minute.
CREATE FUNCTION app.set_reaction(p_target text, p_id uuid, p_kind text, p_on boolean) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_floor uuid;
	v_found boolean;
BEGIN
	IF p_target IS NULL OR p_target NOT IN ('post', 'message') OR p_kind IS NULL
			OR p_kind NOT IN ('thumb', 'heart') OR p_on IS NULL THEN
		RAISE EXCEPTION 'unknown reaction' USING ERRCODE = '22023';
	END IF;
	IF app.member_role() IS NULL THEN
		RETURN false;
	END IF;
	IF p_target = 'post' THEN
		SELECT p.subgroup_id, true INTO v_floor, v_found FROM public.posts p
			WHERE p.id = p_id AND p.group_id = app.current_group_id();
	ELSE
		SELECT m.subgroup_id, true INTO v_floor, v_found FROM public.messages m
			WHERE m.id = p_id AND m.group_id = app.current_group_id();
	END IF;
	IF v_found IS NOT TRUE OR NOT app.sees_floor(v_floor) THEN
		RETURN false;
	END IF;
	IF NOT p_on THEN
		DELETE FROM public.reactions r
			WHERE r.user_id = app.current_user_id() AND r.kind = p_kind
				AND CASE WHEN p_target = 'post' THEN r.post_id ELSE r.message_id END = p_id;
		RETURN true;
	END IF;
	IF (SELECT count(*) FROM public.reactions r
			WHERE r.user_id = app.current_user_id() AND r.created_at > now() - interval '1 minute') >= 30 THEN
		RAISE EXCEPTION 'too many reactions' USING ERRCODE = '54000';
	END IF;
	INSERT INTO public.reactions (group_id, user_id, post_id, message_id, kind)
		VALUES (app.current_group_id(), app.current_user_id(),
			CASE WHEN p_target = 'post' THEN p_id END, CASE WHEN p_target = 'message' THEN p_id END, p_kind)
		ON CONFLICT DO NOTHING;
	RETURN true;
END
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.set_reaction(text, uuid, text, boolean) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.set_reaction(text, uuid, text, boolean) TO closeknit_app;
--> statement-breakpoint
-- How many members reacted with each kind to the given messages, and whether the
-- signed-in member did. Only a number: nobody sees who reacted. Messages for a floor
-- the member is not on give no row.
CREATE FUNCTION app.reaction_counts(p_target text, p_ids uuid[])
	RETURNS TABLE (target_id uuid, kind text, n integer, mine boolean)
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT t.id, r.kind, count(*)::integer, bool_or(r.user_id = app.current_user_id())
		FROM unnest(p_ids) AS t(id)
		JOIN public.reactions r
			ON r.group_id = app.current_group_id()
				AND CASE WHEN p_target = 'post' THEN r.post_id ELSE r.message_id END = t.id
		WHERE p_target IN ('post', 'message') AND app.member_role() IS NOT NULL
			AND app.sees_floor(CASE WHEN p_target = 'post'
				THEN (SELECT p.subgroup_id FROM public.posts p WHERE p.id = t.id AND p.group_id = app.current_group_id())
				ELSE (SELECT m.subgroup_id FROM public.messages m WHERE m.id = t.id AND m.group_id = app.current_group_id()) END)
		GROUP BY t.id, r.kind
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.reaction_counts(text, uuid[]) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.reaction_counts(text, uuid[]) TO closeknit_app;
