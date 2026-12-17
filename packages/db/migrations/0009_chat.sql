-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

CREATE TABLE "messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"subgroup_id" uuid,
	"author_actor_id" uuid NOT NULL,
	"body" text NOT NULL,
	"ap_id" text,
	"origin_server" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "messages_ap_id_unique" UNIQUE("ap_id"),
	CONSTRAINT "messages_body_length" CHECK (char_length("messages"."body") between 1 and 2000)
);
--> statement-breakpoint
ALTER TABLE "messages" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_author_actor_id_actors_id_fk" FOREIGN KEY ("author_actor_id") REFERENCES "public"."actors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_subgroup_fk" FOREIGN KEY ("group_id","subgroup_id") REFERENCES "public"."subgroups"("group_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "messages_chat_idx" ON "messages" USING btree ("group_id","subgroup_id","created_at","id");--> statement-breakpoint
CREATE INDEX "messages_author_idx" ON "messages" USING btree ("author_actor_id");--> statement-breakpoint
CREATE POLICY "messages_select" ON "messages" AS PERMISSIVE FOR SELECT TO public USING ("messages"."group_id" = app.current_group_id() and app.member_role() is not null and ("messages"."subgroup_id" is null or exists (select 1 from subgroup_members sm where sm.subgroup_id = "messages"."subgroup_id" and sm.user_id = app.current_user_id())));--> statement-breakpoint
CREATE POLICY "messages_insert" ON "messages" AS PERMISSIVE FOR INSERT TO public WITH CHECK ("messages"."group_id" = app.current_group_id() and app.member_role() is not null and ("messages"."subgroup_id" is null or exists (select 1 from subgroup_members sm where sm.subgroup_id = "messages"."subgroup_id" and sm.user_id = app.current_user_id())) and "messages"."author_actor_id" in (select a.id from actors a where a.user_id = app.current_user_id()));--> statement-breakpoint
CREATE POLICY "messages_delete" ON "messages" AS PERMISSIVE FOR DELETE TO public USING ("messages"."group_id" = app.current_group_id() and app.member_role() is not null and ("messages"."subgroup_id" is null or exists (select 1 from subgroup_members sm where sm.subgroup_id = "messages"."subgroup_id" and sm.user_id = app.current_user_id())) and (app.member_role() in ('owner', 'admin') or "messages"."author_actor_id" in (select a.id from actors a where a.user_id = app.current_user_id())));--> statement-breakpoint
-- Names also for who wrote in the chat. Same answer as in 0007 otherwise.
CREATE OR REPLACE FUNCTION app.author_names(p_actor_ids uuid[])
	RETURNS TABLE (actor_id uuid, display_name text, unit text)
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT a.id, u.display_name, m.unit
		FROM public.actors a
			JOIN public.users u ON u.id = a.user_id
			LEFT JOIN public.memberships m ON m.user_id = a.user_id
				AND m.group_id = app.current_group_id() AND m.status = 'active'
		WHERE a.id = ANY (p_actor_ids) AND app.member_role() IS NOT NULL
			AND (
				EXISTS (SELECT 1 FROM public.posts p
					WHERE p.group_id = app.current_group_id() AND p.author_actor_id = a.id)
				OR EXISTS (SELECT 1 FROM public.comments c
					WHERE c.group_id = app.current_group_id() AND c.author_actor_id = a.id)
				OR EXISTS (SELECT 1 FROM public.messages ms
					WHERE ms.group_id = app.current_group_id() AND ms.author_actor_id = a.id)
			)
$$;
--> statement-breakpoint
-- A chat message does not change under its author's name.
REVOKE UPDATE ON public.messages FROM closeknit_app;
