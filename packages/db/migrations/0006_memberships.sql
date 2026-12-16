-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

CREATE TABLE "invites" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"created_by" uuid,
	"expires_at" timestamp with time zone NOT NULL,
	"max_uses" integer,
	"uses" integer DEFAULT 0 NOT NULL,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "invites_token_hash_unique" UNIQUE("token_hash"),
	CONSTRAINT "invites_max_uses" CHECK ("invites"."max_uses" is null or "invites"."max_uses" > 0)
);
--> statement-breakpoint
ALTER TABLE "invites" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "memberships" (
	"group_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"role" text DEFAULT 'member' NOT NULL,
	"status" text NOT NULL,
	"unit" text,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "memberships_group_id_user_id_pk" PRIMARY KEY("group_id","user_id"),
	CONSTRAINT "memberships_role" CHECK ("memberships"."role" in ('owner', 'admin', 'member')),
	CONSTRAINT "memberships_status" CHECK ("memberships"."status" in ('pending', 'active'))
);
--> statement-breakpoint
ALTER TABLE "memberships" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "subgroup_members" (
	"group_id" uuid NOT NULL,
	"subgroup_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	CONSTRAINT "subgroup_members_subgroup_id_user_id_pk" PRIMARY KEY("subgroup_id","user_id")
);
--> statement-breakpoint
ALTER TABLE "subgroup_members" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "subgroups" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"name" text NOT NULL,
	"kind" text DEFAULT 'floor' NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "subgroups_group_id_id_unique" UNIQUE("group_id","id"),
	CONSTRAINT "subgroups_group_id_name_unique" UNIQUE("group_id","name"),
	CONSTRAINT "subgroups_kind" CHECK ("subgroups"."kind" in ('floor', 'stairwell', 'working_group', 'other'))
);
--> statement-breakpoint
ALTER TABLE "subgroups" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "groups" ADD COLUMN "type" text DEFAULT 'building' NOT NULL;--> statement-breakpoint
ALTER TABLE "groups" ADD COLUMN "require_approval" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "invites" ADD CONSTRAINT "invites_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invites" ADD CONSTRAINT "invites_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subgroup_members" ADD CONSTRAINT "subgroup_members_subgroup_fk" FOREIGN KEY ("group_id","subgroup_id") REFERENCES "public"."subgroups"("group_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subgroup_members" ADD CONSTRAINT "subgroup_members_member_fk" FOREIGN KEY ("group_id","user_id") REFERENCES "public"."memberships"("group_id","user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subgroups" ADD CONSTRAINT "subgroups_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "invites_group_id_idx" ON "invites" USING btree ("group_id");--> statement-breakpoint
CREATE INDEX "memberships_user_id_idx" ON "memberships" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "subgroup_members_member_idx" ON "subgroup_members" USING btree ("group_id","user_id");--> statement-breakpoint
ALTER TABLE "groups" ADD CONSTRAINT "groups_slug_format" CHECK ("groups"."slug" ~ '^[a-z0-9]([a-z0-9-]{1,38})[a-z0-9]$');--> statement-breakpoint
ALTER TABLE "groups" ADD CONSTRAINT "groups_type" CHECK ("groups"."type" in ('building', 'association', 'other'));--> statement-breakpoint
-- The role of the signed-in user in the current group, or NULL without an active
-- membership. The policies below use it; as the owner it reads memberships
-- without running into those same policies.
CREATE FUNCTION app.member_role() RETURNS text
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT role FROM public.memberships
		WHERE group_id = app.current_group_id() AND user_id = app.current_user_id()
			AND status = 'active'
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.member_role() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.member_role() TO closeknit_app;
--> statement-breakpoint
CREATE POLICY "invites_admin_select" ON "invites" AS PERMISSIVE FOR SELECT TO public USING ("invites"."group_id" = app.current_group_id() and app.member_role() in ('owner', 'admin'));--> statement-breakpoint
CREATE POLICY "invites_admin_insert" ON "invites" AS PERMISSIVE FOR INSERT TO public WITH CHECK ("invites"."group_id" = app.current_group_id() and app.member_role() in ('owner', 'admin') and "invites"."created_by" = app.current_user_id());--> statement-breakpoint
CREATE POLICY "invites_admin_revoke" ON "invites" AS PERMISSIVE FOR UPDATE TO public USING ("invites"."group_id" = app.current_group_id() and app.member_role() in ('owner', 'admin')) WITH CHECK ("invites"."group_id" = app.current_group_id());--> statement-breakpoint
CREATE POLICY "memberships_select" ON "memberships" AS PERMISSIVE FOR SELECT TO public USING ("memberships"."group_id" = app.current_group_id() and ("memberships"."user_id" = app.current_user_id() or app.member_role() in ('owner', 'admin') or (app.member_role() = 'member' and "memberships"."status" = 'active')));--> statement-breakpoint
CREATE POLICY "memberships_approve" ON "memberships" AS PERMISSIVE FOR UPDATE TO public USING ("memberships"."group_id" = app.current_group_id() and "memberships"."role" = 'member' and app.member_role() in ('owner', 'admin')) WITH CHECK ("memberships"."group_id" = app.current_group_id() and "memberships"."status" = 'active');--> statement-breakpoint
CREATE POLICY "memberships_delete" ON "memberships" AS PERMISSIVE FOR DELETE TO public USING ("memberships"."group_id" = app.current_group_id() and "memberships"."role" <> 'owner' and ("memberships"."user_id" = app.current_user_id() or app.member_role() = 'owner' or (app.member_role() = 'admin' and "memberships"."role" = 'member')));--> statement-breakpoint
CREATE POLICY "subgroup_members_select" ON "subgroup_members" AS PERMISSIVE FOR SELECT TO public USING ("subgroup_members"."group_id" = app.current_group_id() and app.member_role() is not null and exists (select 1 from memberships m where m.group_id = "subgroup_members"."group_id" and m.user_id = "subgroup_members"."user_id"));--> statement-breakpoint
CREATE POLICY "subgroup_members_insert_own" ON "subgroup_members" AS PERMISSIVE FOR INSERT TO public WITH CHECK ("subgroup_members"."group_id" = app.current_group_id() and "subgroup_members"."user_id" = app.current_user_id() and app.member_role() is not null);--> statement-breakpoint
CREATE POLICY "subgroup_members_delete_own" ON "subgroup_members" AS PERMISSIVE FOR DELETE TO public USING ("subgroup_members"."group_id" = app.current_group_id() and "subgroup_members"."user_id" = app.current_user_id());--> statement-breakpoint
CREATE POLICY "subgroups_select" ON "subgroups" AS PERMISSIVE FOR SELECT TO public USING ("subgroups"."group_id" = app.current_group_id() and app.member_role() is not null);--> statement-breakpoint
CREATE POLICY "subgroups_insert" ON "subgroups" AS PERMISSIVE FOR INSERT TO public WITH CHECK ("subgroups"."group_id" = app.current_group_id() and app.member_role() in ('owner', 'admin'));--> statement-breakpoint
CREATE POLICY "subgroups_delete" ON "subgroups" AS PERMISSIVE FOR DELETE TO public USING ("subgroups"."group_id" = app.current_group_id() and app.member_role() in ('owner', 'admin'));
--> statement-breakpoint
-- Creates a group with its floors and makes the signed-in user the owner. At
-- most ten groups per owner, so one account cannot claim addresses in bulk.
CREATE FUNCTION app.create_group(
	p_slug text, p_name text, p_type text, p_require_approval boolean, p_floors text[]
) RETURNS uuid
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_user_id uuid := app.current_user_id();
	v_group_id uuid;
BEGIN
	IF v_user_id IS NULL THEN
		RAISE EXCEPTION 'not signed in';
	END IF;
	-- One at a time per user, so the count below holds.
	PERFORM 1 FROM public.users WHERE id = v_user_id FOR UPDATE;
	IF (SELECT count(*) FROM public.memberships WHERE user_id = v_user_id AND role = 'owner') >= 10 THEN
		RAISE EXCEPTION 'too many groups' USING ERRCODE = 'CK001';
	END IF;
	INSERT INTO public.groups (slug, name, type, require_approval)
		VALUES (p_slug, p_name, p_type, p_require_approval)
		RETURNING id INTO v_group_id;
	INSERT INTO public.memberships (group_id, user_id, role, status)
		VALUES (v_group_id, v_user_id, 'owner', 'active');
	INSERT INTO public.subgroups (group_id, name, kind, position)
		SELECT v_group_id, f.name, 'floor', f.ord - 1
			FROM unnest(p_floors) WITH ORDINALITY AS f(name, ord);
	RETURN v_group_id;
END
$$;
--> statement-breakpoint
-- The signed-in user's groups, across group contexts.
CREATE FUNCTION app.my_groups()
	RETURNS TABLE (id uuid, slug text, name text, role text, status text)
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT g.id, g.slug, g.name, m.role, m.status
		FROM public.memberships m JOIN public.groups g ON g.id = m.group_id
		WHERE m.user_id = app.current_user_id()
		ORDER BY lower(g.name), g.id
$$;
--> statement-breakpoint
-- What someone with a working invitation may see before joining.
CREATE FUNCTION app.invite_for_token(p_token_hash text)
	RETURNS TABLE (group_id uuid, slug text, name text, require_approval boolean, subgroups jsonb)
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT g.id, g.slug, g.name, g.require_approval,
		coalesce((
			SELECT jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name) ORDER BY s.position, s.name)
				FROM public.subgroups s WHERE s.group_id = g.id AND s.kind = 'floor'
		), '[]'::jsonb)
		FROM public.invites i JOIN public.groups g ON g.id = i.group_id
		WHERE i.token_hash = p_token_hash AND i.revoked_at IS NULL AND i.expires_at > now()
			AND (i.max_uses IS NULL OR i.uses < i.max_uses)
$$;
--> statement-breakpoint
-- Uses an invitation for the signed-in user and returns the membership status,
-- or NULL when the invitation is unknown, used up, expired or withdrawn. The row
-- lock keeps two people from taking the last use at once. Someone who is already
-- in the group, or waiting, keeps that membership and does not use up the link.
CREATE FUNCTION app.redeem_invite(p_token_hash text, p_unit text, p_subgroup_id uuid) RETURNS text
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_user_id uuid := app.current_user_id();
	v_invite_id uuid;
	v_group_id uuid;
	v_status text;
BEGIN
	IF v_user_id IS NULL THEN
		RAISE EXCEPTION 'not signed in';
	END IF;
	SELECT id, group_id INTO v_invite_id, v_group_id FROM public.invites
		WHERE token_hash = p_token_hash AND revoked_at IS NULL AND expires_at > now()
			AND (max_uses IS NULL OR uses < max_uses)
		FOR UPDATE;
	IF v_invite_id IS NULL THEN
		RETURN NULL;
	END IF;
	INSERT INTO public.memberships (group_id, user_id, role, status, unit)
		SELECT g.id, v_user_id, 'member',
				CASE WHEN g.require_approval THEN 'pending' ELSE 'active' END, p_unit
			FROM public.groups g WHERE g.id = v_group_id
		ON CONFLICT (group_id, user_id) DO NOTHING
		RETURNING status INTO v_status;
	IF v_status IS NULL THEN
		SELECT status INTO v_status FROM public.memberships
			WHERE group_id = v_group_id AND user_id = v_user_id;
		RETURN v_status;
	END IF;
	UPDATE public.invites SET uses = uses + 1 WHERE id = v_invite_id;
	-- Only a floor of this very group; anything else is ignored.
	INSERT INTO public.subgroup_members (group_id, subgroup_id, user_id)
		SELECT v_group_id, s.id, v_user_id FROM public.subgroups s
			WHERE s.id = p_subgroup_id AND s.group_id = v_group_id AND s.kind = 'floor';
	RETURN v_status;
END
$$;
--> statement-breakpoint
-- The members of the current group, for an active member of it. Names live in
-- users, where the app sees only the signed-in user's own row; e-mail addresses
-- stay there. Only owners and admins see who is waiting.
CREATE FUNCTION app.group_members()
	RETURNS TABLE (
		user_id uuid, display_name text, role text, status text, unit text,
		joined_at timestamptz, subgroups text[]
	)
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT m.user_id, u.display_name, m.role, m.status, m.unit, m.joined_at,
		array(
			SELECT s.name FROM public.subgroup_members sm
				JOIN public.subgroups s ON s.id = sm.subgroup_id
				WHERE sm.group_id = m.group_id AND sm.user_id = m.user_id
				ORDER BY s.position, s.name
		)
		FROM public.memberships m JOIN public.users u ON u.id = m.user_id
		WHERE m.group_id = app.current_group_id()
			AND (
				app.member_role() IN ('owner', 'admin')
				OR (app.member_role() = 'member' AND m.status = 'active')
			)
		ORDER BY lower(u.display_name) NULLS LAST, m.joined_at
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.create_group(text, text, text, boolean, text[]) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.my_groups() FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.invite_for_token(text) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.redeem_invite(text, text, uuid) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.group_members() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.create_group(text, text, text, boolean, text[]) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.my_groups() TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.invite_for_token(text) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.redeem_invite(text, text, uuid) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.group_members() TO closeknit_app;
--> statement-breakpoint
-- Groups come from app.create_group(); nothing in the app changes or deletes one
-- yet. Whatever does so later brings its own check of the role.
REVOKE INSERT, UPDATE, DELETE ON public.groups FROM closeknit_app;
--> statement-breakpoint
-- Joining goes through an invitation and nobody changes their own role: the app
-- can only let a waiting member in, or end a membership.
REVOKE INSERT, UPDATE ON public.memberships FROM closeknit_app;
--> statement-breakpoint
GRANT UPDATE (status) ON public.memberships TO closeknit_app;
--> statement-breakpoint
REVOKE UPDATE ON public.subgroup_members FROM closeknit_app;
--> statement-breakpoint
REVOKE UPDATE ON public.subgroups FROM closeknit_app;
--> statement-breakpoint
-- An invitation can be withdrawn, not extended or counted back.
REVOKE UPDATE, DELETE ON public.invites FROM closeknit_app;
--> statement-breakpoint
GRANT UPDATE (revoked_at) ON public.invites TO closeknit_app;
