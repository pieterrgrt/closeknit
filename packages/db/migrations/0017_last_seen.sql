-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

CREATE TABLE "last_seen" (
	"membership_id" uuid NOT NULL,
	"area" text NOT NULL,
	"seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "last_seen_membership_id_area_pk" PRIMARY KEY("membership_id","area"),
	CONSTRAINT "last_seen_area" CHECK ("last_seen"."area" in ('board', 'chat', 'calendar'))
);
--> statement-breakpoint
ALTER TABLE "last_seen" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "memberships" ADD COLUMN "id" uuid DEFAULT gen_random_uuid() NOT NULL;--> statement-breakpoint
ALTER TABLE "last_seen" ADD CONSTRAINT "last_seen_membership_id_memberships_id_fk" FOREIGN KEY ("membership_id") REFERENCES "public"."memberships"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_id_unique" UNIQUE("id");--> statement-breakpoint
-- The membership of the signed-in user in the current group, when active. Used
-- by the policy on `last_seen`, so one member never sees another's rows.
CREATE FUNCTION app.my_membership_id() RETURNS uuid
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT m.id FROM public.memberships m
		WHERE m.group_id = app.current_group_id() AND m.user_id = app.current_user_id()
			AND m.status = 'active'
$$;
--> statement-breakpoint
CREATE POLICY "last_seen_own" ON "last_seen" AS PERMISSIVE FOR ALL TO public USING ("last_seen"."membership_id" = app.my_membership_id()) WITH CHECK ("last_seen"."membership_id" = app.my_membership_id());
--> statement-breakpoint
-- Marks an area as seen now and returns the time from before this visit (the
-- previous mark, or when the member joined). Raises 42501 without an active
-- membership in the group, 22023 for another area.
CREATE FUNCTION app.mark_seen(p_area text) RETURNS timestamptz
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_membership uuid;
	v_joined timestamptz;
	v_previous timestamptz;
BEGIN
	IF p_area IS NULL OR p_area NOT IN ('board', 'chat', 'calendar') THEN
		RAISE EXCEPTION 'invalid area' USING ERRCODE = '22023';
	END IF;
	SELECT m.id, m.joined_at INTO v_membership, v_joined
		FROM public.memberships m
		WHERE m.group_id = app.current_group_id() AND m.user_id = app.current_user_id()
			AND m.status = 'active'
		FOR UPDATE;
	IF NOT FOUND THEN
		RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501';
	END IF;
	SELECT ls.seen_at INTO v_previous FROM public.last_seen ls
		WHERE ls.membership_id = v_membership AND ls.area = p_area;
	INSERT INTO public.last_seen (membership_id, area, seen_at)
		VALUES (v_membership, p_area, now())
		ON CONFLICT (membership_id, area) DO UPDATE SET seen_at = EXCLUDED.seen_at;
	RETURN coalesce(v_previous, v_joined);
END
$$;
--> statement-breakpoint
-- How many readable messages, chat messages and activities are newer than the
-- last visit to their area. A floor's chat or activity only counts for who is on
-- that floor, and the count never tells how much there is elsewhere.
CREATE FUNCTION app.unseen_counts()
	RETURNS TABLE (area text, unseen integer)
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	WITH me AS (
		SELECT m.id, m.joined_at FROM public.memberships m
			WHERE m.group_id = app.current_group_id() AND m.user_id = app.current_user_id()
				AND m.status = 'active'
	), areas AS (
		SELECT a.area, coalesce(ls.seen_at, me.joined_at) AS since
			FROM me
				CROSS JOIN (VALUES ('board'), ('chat'), ('calendar')) AS a(area)
				LEFT JOIN public.last_seen ls ON ls.membership_id = me.id AND ls.area = a.area
	)
	SELECT a.area,
			CASE a.area
				WHEN 'board' THEN (
					SELECT count(*)::int FROM public.posts p
						WHERE p.group_id = app.current_group_id() AND p.created_at > a.since)
				WHEN 'chat' THEN (
					SELECT count(*)::int FROM public.messages ms
						WHERE ms.group_id = app.current_group_id() AND ms.created_at > a.since
							AND (ms.subgroup_id IS NULL OR EXISTS (
								SELECT 1 FROM public.subgroup_members sm
									WHERE sm.group_id = app.current_group_id()
										AND sm.subgroup_id = ms.subgroup_id
										AND sm.user_id = app.current_user_id())))
				WHEN 'calendar' THEN (
					SELECT count(*)::int FROM public.events e
						WHERE e.group_id = app.current_group_id() AND e.created_at > a.since
							AND app.sees_floor(e.subgroup_id))
			END AS unseen
		FROM areas a
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.my_membership_id() FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.mark_seen(text) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.unseen_counts() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.my_membership_id() TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.mark_seen(text) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.unseen_counts() TO closeknit_app;
