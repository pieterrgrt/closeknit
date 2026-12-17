-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

CREATE TABLE "actors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" text DEFAULT 'local' NOT NULL,
	"user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "actors_user_id_unique" UNIQUE("user_id"),
	CONSTRAINT "actors_kind" CHECK ("actors"."kind" in ('local', 'remote'))
);
--> statement-breakpoint
ALTER TABLE "actors" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"post_id" uuid NOT NULL,
	"author_actor_id" uuid NOT NULL,
	"body" text NOT NULL,
	"ap_id" text,
	"origin_server" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "comments_ap_id_unique" UNIQUE("ap_id"),
	CONSTRAINT "comments_body_length" CHECK (char_length("comments"."body") between 1 and 2000)
);
--> statement-breakpoint
ALTER TABLE "comments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"subgroup_id" uuid,
	"author_actor_id" uuid NOT NULL,
	"title" text NOT NULL,
	"body" text DEFAULT '' NOT NULL,
	"pinned" boolean DEFAULT false NOT NULL,
	"ap_id" text,
	"origin_server" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "posts_ap_id_unique" UNIQUE("ap_id"),
	CONSTRAINT "posts_group_id_id_unique" UNIQUE("group_id","id"),
	CONSTRAINT "posts_title_length" CHECK (char_length("posts"."title") between 1 and 120),
	CONSTRAINT "posts_body_length" CHECK (char_length("posts"."body") <= 5000)
);
--> statement-breakpoint
ALTER TABLE "posts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "actors" ADD CONSTRAINT "actors_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_author_actor_id_actors_id_fk" FOREIGN KEY ("author_actor_id") REFERENCES "public"."actors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_post_fk" FOREIGN KEY ("group_id","post_id") REFERENCES "public"."posts"("group_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "posts" ADD CONSTRAINT "posts_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "posts" ADD CONSTRAINT "posts_author_actor_id_actors_id_fk" FOREIGN KEY ("author_actor_id") REFERENCES "public"."actors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "posts" ADD CONSTRAINT "posts_subgroup_fk" FOREIGN KEY ("group_id","subgroup_id") REFERENCES "public"."subgroups"("group_id","id") ON DELETE set null ("subgroup_id") ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "comments_post_idx" ON "comments" USING btree ("group_id","post_id","created_at");--> statement-breakpoint
CREATE INDEX "comments_author_idx" ON "comments" USING btree ("author_actor_id");--> statement-breakpoint
CREATE INDEX "posts_board_idx" ON "posts" USING btree ("group_id","created_at","id");--> statement-breakpoint
CREATE INDEX "posts_author_idx" ON "posts" USING btree ("author_actor_id");--> statement-breakpoint
CREATE INDEX "posts_subgroup_idx" ON "posts" USING btree ("group_id","subgroup_id");--> statement-breakpoint
CREATE POLICY "actors_own" ON "actors" AS PERMISSIVE FOR SELECT TO public USING ("actors"."user_id" = app.current_user_id());--> statement-breakpoint
CREATE POLICY "comments_select" ON "comments" AS PERMISSIVE FOR SELECT TO public USING ("comments"."group_id" = app.current_group_id() and app.member_role() is not null);--> statement-breakpoint
CREATE POLICY "comments_insert" ON "comments" AS PERMISSIVE FOR INSERT TO public WITH CHECK ("comments"."group_id" = app.current_group_id() and app.member_role() is not null and "comments"."author_actor_id" in (select a.id from actors a where a.user_id = app.current_user_id()));--> statement-breakpoint
CREATE POLICY "comments_delete" ON "comments" AS PERMISSIVE FOR DELETE TO public USING ("comments"."group_id" = app.current_group_id() and (app.member_role() in ('owner', 'admin') or (app.member_role() is not null and "comments"."author_actor_id" in (select a.id from actors a where a.user_id = app.current_user_id()))));--> statement-breakpoint
CREATE POLICY "posts_select" ON "posts" AS PERMISSIVE FOR SELECT TO public USING ("posts"."group_id" = app.current_group_id() and app.member_role() is not null);--> statement-breakpoint
CREATE POLICY "posts_insert" ON "posts" AS PERMISSIVE FOR INSERT TO public WITH CHECK ("posts"."group_id" = app.current_group_id() and app.member_role() is not null and not "posts"."pinned" and "posts"."author_actor_id" in (select a.id from actors a where a.user_id = app.current_user_id()));--> statement-breakpoint
CREATE POLICY "posts_pin" ON "posts" AS PERMISSIVE FOR UPDATE TO public USING ("posts"."group_id" = app.current_group_id() and app.member_role() in ('owner', 'admin')) WITH CHECK ("posts"."group_id" = app.current_group_id());--> statement-breakpoint
CREATE POLICY "posts_delete" ON "posts" AS PERMISSIVE FOR DELETE TO public USING ("posts"."group_id" = app.current_group_id() and (app.member_role() in ('owner', 'admin') or (app.member_role() is not null and "posts"."author_actor_id" in (select a.id from actors a where a.user_id = app.current_user_id()))));
--> statement-breakpoint
-- The signed-in user's actor, made when it is first needed.
CREATE FUNCTION app.my_actor() RETURNS uuid
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_user_id uuid := app.current_user_id();
BEGIN
	IF v_user_id IS NULL THEN
		RAISE EXCEPTION 'not signed in';
	END IF;
	INSERT INTO public.actors (user_id) VALUES (v_user_id) ON CONFLICT (user_id) DO NOTHING;
	RETURN (SELECT id FROM public.actors WHERE user_id = v_user_id);
END
$$;
--> statement-breakpoint
-- Names to show with what people wrote in the current group, for an active member
-- of it. Only answers for actors who wrote something there, so it cannot be used
-- to look up anyone else. Someone who left keeps their name on what they wrote,
-- without a house number.
CREATE FUNCTION app.author_names(p_actor_ids uuid[])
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
			)
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.my_actor() FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.author_names(uuid[]) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.my_actor() TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.author_names(uuid[]) TO closeknit_app;
--> statement-breakpoint
REVOKE INSERT, UPDATE, DELETE ON public.actors FROM closeknit_app;
--> statement-breakpoint
-- What someone wrote does not change under their name: only pinning is an update.
REVOKE UPDATE ON public.posts, public.comments FROM closeknit_app;
--> statement-breakpoint
GRANT UPDATE (pinned) ON public.posts TO closeknit_app;
