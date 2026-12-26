-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

CREATE TABLE "last_seen" (
	"group_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"area" text NOT NULL,
	"seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "last_seen_group_id_user_id_area_pk" PRIMARY KEY("group_id","user_id","area"),
	CONSTRAINT "last_seen_area" CHECK ("last_seen"."area" in ('board', 'chat', 'calendar'))
);
--> statement-breakpoint
ALTER TABLE "last_seen" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "last_seen" ADD CONSTRAINT "last_seen_member_fk" FOREIGN KEY ("group_id","user_id") REFERENCES "public"."memberships"("group_id","user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE POLICY "last_seen_select_own" ON "last_seen" AS PERMISSIVE FOR SELECT TO public USING ("last_seen"."group_id" = app.current_group_id() and "last_seen"."user_id" = app.current_user_id());
--> statement-breakpoint
-- Only the two functions below write; the app role reads its own rows and no more.
REVOKE INSERT, UPDATE, DELETE ON public.last_seen FROM closeknit_app;
--> statement-breakpoint
-- Notes that the signed-in member opens `p_area` now, and answers when they were there
-- before: the start of what is new on that page. Without an earlier visit that is the
-- day they joined. Null without an active membership. Raises 22023 for another area.
CREATE FUNCTION app.mark_seen(p_area text) RETURNS timestamptz
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_before timestamptz;
BEGIN
	IF p_area IS NULL OR p_area NOT IN ('board', 'chat', 'calendar') THEN
		RAISE EXCEPTION 'unknown area' USING ERRCODE = '22023';
	END IF;
	IF app.member_role() IS NULL THEN
		RETURN NULL;
	END IF;
	SELECT coalesce(
			(SELECT l.seen_at FROM public.last_seen l
				WHERE l.group_id = app.current_group_id() AND l.user_id = app.current_user_id()
					AND l.area = p_area),
			m.joined_at)
		INTO v_before
		FROM public.memberships m
		WHERE m.group_id = app.current_group_id() AND m.user_id = app.current_user_id();
	INSERT INTO public.last_seen (group_id, user_id, area, seen_at)
		VALUES (app.current_group_id(), app.current_user_id(), p_area, now())
		ON CONFLICT (group_id, user_id, area) DO UPDATE SET seen_at = excluded.seen_at;
	RETURN v_before;
END
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.mark_seen(text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.mark_seen(text) TO closeknit_app;
--> statement-breakpoint
-- How much is new since the member was last on each page: what others wrote, up to 10
-- (so that "10" means "10 or more"). It runs with the rights of the caller, so the
-- policies on posts, messages and events decide what counts: a message for another
-- floor is not counted and does not show in the number. Without an earlier visit, what
-- came after the member joined counts.
CREATE FUNCTION app.unseen_counts() RETURNS TABLE (area text, n integer)
	LANGUAGE sql STABLE SECURITY INVOKER
	SET search_path = pg_catalog, pg_temp
	AS $$
	WITH since AS (
		SELECT a.area, coalesce(
				(SELECT l.seen_at FROM public.last_seen l
					WHERE l.group_id = app.current_group_id() AND l.user_id = app.current_user_id()
						AND l.area = a.area),
				(SELECT m.joined_at FROM public.memberships m
					WHERE m.group_id = app.current_group_id() AND m.user_id = app.current_user_id())
			) AS at
		FROM (VALUES ('board'), ('chat'), ('calendar')) AS a(area)
	)
	SELECT 'board', (SELECT count(*)::integer FROM (
			SELECT 1 FROM public.posts p
				WHERE p.group_id = app.current_group_id() AND p.author_actor_id NOT IN (SELECT o.id FROM public.actors o WHERE o.user_id = app.current_user_id())
					AND p.created_at > (SELECT s.at FROM since s WHERE s.area = 'board')
				LIMIT 10) x)
	UNION ALL
	SELECT 'chat', (SELECT count(*)::integer FROM (
			SELECT 1 FROM public.messages c
				WHERE c.group_id = app.current_group_id() AND c.author_actor_id NOT IN (SELECT o.id FROM public.actors o WHERE o.user_id = app.current_user_id())
					AND c.created_at > (SELECT s.at FROM since s WHERE s.area = 'chat')
				LIMIT 10) x)
	UNION ALL
	SELECT 'calendar', (SELECT count(*)::integer FROM (
			SELECT 1 FROM public.events e
				WHERE e.group_id = app.current_group_id() AND e.author_actor_id NOT IN (SELECT o.id FROM public.actors o WHERE o.user_id = app.current_user_id())
					AND e.canceled_at IS NULL
					AND e.created_at > (SELECT s.at FROM since s WHERE s.area = 'calendar')
				LIMIT 10) x)
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.unseen_counts() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.unseen_counts() TO closeknit_app;
