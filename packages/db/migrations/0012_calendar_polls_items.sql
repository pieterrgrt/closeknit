-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

-- Who may see and write what is for one floor: active members of that floor; what
-- is for the whole group (null): every active member. Used in the policies below.
CREATE FUNCTION app.sees_floor(p_subgroup uuid) RETURNS boolean
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT app.member_role() IS NOT NULL AND (p_subgroup IS NULL OR EXISTS (
		SELECT 1 FROM public.subgroup_members
			WHERE group_id = app.current_group_id() AND subgroup_id = p_subgroup
				AND user_id = app.current_user_id()))
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.sees_floor(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.sees_floor(uuid) TO closeknit_app;
--> statement-breakpoint
CREATE TABLE "event_attendees" (
	"event_id" uuid NOT NULL,
	"group_id" uuid NOT NULL,
	"actor_id" uuid NOT NULL,
	"status" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "event_attendees_event_id_actor_id_pk" PRIMARY KEY("event_id","actor_id"),
	CONSTRAINT "event_attendees_status" CHECK ("event_attendees"."status" in ('going', 'maybe'))
);
--> statement-breakpoint
ALTER TABLE "event_attendees" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"subgroup_id" uuid,
	"author_actor_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"location" text DEFAULT '' NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone,
	"canceled_at" timestamp with time zone,
	"ap_id" text,
	"origin_server" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "events_ap_id_unique" UNIQUE("ap_id"),
	CONSTRAINT "events_group_id_id_unique" UNIQUE("group_id","id"),
	CONSTRAINT "events_title_length" CHECK (char_length("events"."title") between 1 and 120),
	CONSTRAINT "events_description_length" CHECK (char_length("events"."description") <= 2000),
	CONSTRAINT "events_location_length" CHECK (char_length("events"."location") <= 120),
	CONSTRAINT "events_end_after_start" CHECK ("events"."ends_at" is null or "events"."ends_at" > "events"."starts_at")
);
--> statement-breakpoint
ALTER TABLE "events" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "item_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"item_id" uuid NOT NULL,
	"requester_actor_id" uuid NOT NULL,
	"message" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "item_requests_item_requester_unique" UNIQUE("item_id","requester_actor_id"),
	CONSTRAINT "item_requests_message_length" CHECK (char_length("item_requests"."message") <= 300)
);
--> statement-breakpoint
ALTER TABLE "item_requests" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"owner_actor_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'available' NOT NULL,
	"ap_id" text,
	"origin_server" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "items_ap_id_unique" UNIQUE("ap_id"),
	CONSTRAINT "items_group_id_id_unique" UNIQUE("group_id","id"),
	CONSTRAINT "items_kind" CHECK ("items"."kind" in ('lend', 'give')),
	CONSTRAINT "items_status" CHECK ("items"."status" in ('available', 'reserved', 'lent', 'gone')),
	CONSTRAINT "items_title_length" CHECK (char_length("items"."title") between 1 and 100),
	CONSTRAINT "items_description_length" CHECK (char_length("items"."description") <= 1000)
);
--> statement-breakpoint
ALTER TABLE "items" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "poll_options" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"poll_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"label" text NOT NULL,
	CONSTRAINT "poll_options_poll_id_id_unique" UNIQUE("poll_id","id"),
	CONSTRAINT "poll_options_label_unique" UNIQUE("poll_id","label"),
	CONSTRAINT "poll_options_label_length" CHECK (char_length("poll_options"."label") between 1 and 80)
);
--> statement-breakpoint
ALTER TABLE "poll_options" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "poll_votes" (
	"poll_id" uuid NOT NULL,
	"option_id" uuid NOT NULL,
	"group_id" uuid NOT NULL,
	"actor_id" uuid NOT NULL,
	CONSTRAINT "poll_votes_option_id_actor_id_pk" PRIMARY KEY("option_id","actor_id")
);
--> statement-breakpoint
ALTER TABLE "poll_votes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "polls" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"subgroup_id" uuid,
	"author_actor_id" uuid NOT NULL,
	"question" text NOT NULL,
	"multiple" boolean DEFAULT false NOT NULL,
	"closes_at" timestamp with time zone,
	"closed_at" timestamp with time zone,
	"ap_id" text,
	"origin_server" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "polls_ap_id_unique" UNIQUE("ap_id"),
	CONSTRAINT "polls_group_id_id_unique" UNIQUE("group_id","id"),
	CONSTRAINT "polls_question_length" CHECK (char_length("polls"."question") between 1 and 200)
);
--> statement-breakpoint
ALTER TABLE "polls" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "event_attendees" ADD CONSTRAINT "event_attendees_actor_id_actors_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."actors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "event_attendees" ADD CONSTRAINT "event_attendees_event_fk" FOREIGN KEY ("group_id","event_id") REFERENCES "public"."events"("group_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_author_actor_id_actors_id_fk" FOREIGN KEY ("author_actor_id") REFERENCES "public"."actors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_subgroup_fk" FOREIGN KEY ("group_id","subgroup_id") REFERENCES "public"."subgroups"("group_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_requests" ADD CONSTRAINT "item_requests_requester_actor_id_actors_id_fk" FOREIGN KEY ("requester_actor_id") REFERENCES "public"."actors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "item_requests" ADD CONSTRAINT "item_requests_item_fk" FOREIGN KEY ("group_id","item_id") REFERENCES "public"."items"("group_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_owner_actor_id_actors_id_fk" FOREIGN KEY ("owner_actor_id") REFERENCES "public"."actors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "poll_options" ADD CONSTRAINT "poll_options_poll_fk" FOREIGN KEY ("group_id","poll_id") REFERENCES "public"."polls"("group_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "poll_votes" ADD CONSTRAINT "poll_votes_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "poll_votes" ADD CONSTRAINT "poll_votes_actor_id_actors_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."actors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "poll_votes" ADD CONSTRAINT "poll_votes_option_fk" FOREIGN KEY ("poll_id","option_id") REFERENCES "public"."poll_options"("poll_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "polls" ADD CONSTRAINT "polls_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "polls" ADD CONSTRAINT "polls_author_actor_id_actors_id_fk" FOREIGN KEY ("author_actor_id") REFERENCES "public"."actors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "polls" ADD CONSTRAINT "polls_subgroup_fk" FOREIGN KEY ("group_id","subgroup_id") REFERENCES "public"."subgroups"("group_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "event_attendees_actor_idx" ON "event_attendees" USING btree ("actor_id");--> statement-breakpoint
CREATE INDEX "events_calendar_idx" ON "events" USING btree ("group_id","starts_at","id");--> statement-breakpoint
CREATE INDEX "events_author_idx" ON "events" USING btree ("author_actor_id");--> statement-breakpoint
CREATE INDEX "events_subgroup_idx" ON "events" USING btree ("group_id","subgroup_id");--> statement-breakpoint
CREATE INDEX "item_requests_requester_idx" ON "item_requests" USING btree ("requester_actor_id");--> statement-breakpoint
CREATE INDEX "item_requests_item_idx" ON "item_requests" USING btree ("group_id","item_id");--> statement-breakpoint
CREATE INDEX "items_list_idx" ON "items" USING btree ("group_id","created_at","id");--> statement-breakpoint
CREATE INDEX "items_owner_idx" ON "items" USING btree ("owner_actor_id");--> statement-breakpoint
CREATE INDEX "poll_options_poll_idx" ON "poll_options" USING btree ("group_id","poll_id");--> statement-breakpoint
CREATE INDEX "poll_votes_poll_idx" ON "poll_votes" USING btree ("poll_id","actor_id");--> statement-breakpoint
CREATE INDEX "poll_votes_actor_idx" ON "poll_votes" USING btree ("actor_id");--> statement-breakpoint
CREATE INDEX "poll_votes_group_idx" ON "poll_votes" USING btree ("group_id");--> statement-breakpoint
CREATE INDEX "polls_list_idx" ON "polls" USING btree ("group_id","created_at","id");--> statement-breakpoint
CREATE INDEX "polls_author_idx" ON "polls" USING btree ("author_actor_id");--> statement-breakpoint
CREATE INDEX "polls_subgroup_idx" ON "polls" USING btree ("group_id","subgroup_id");--> statement-breakpoint
CREATE POLICY "event_attendees_select" ON "event_attendees" AS PERMISSIVE FOR SELECT TO public USING ("event_attendees"."group_id" = app.current_group_id() and "event_attendees"."event_id" in (select e.id from events e));--> statement-breakpoint
CREATE POLICY "events_select" ON "events" AS PERMISSIVE FOR SELECT TO public USING ("events"."group_id" = app.current_group_id() and app.sees_floor("events"."subgroup_id"));--> statement-breakpoint
CREATE POLICY "item_requests_select" ON "item_requests" AS PERMISSIVE FOR SELECT TO public USING ("item_requests"."group_id" = app.current_group_id() and app.member_role() is not null and ("item_requests"."requester_actor_id" in (select a.id from actors a where a.user_id = app.current_user_id()) or "item_requests"."item_id" in (select i.id from items i where i.owner_actor_id in (select a.id from actors a where a.user_id = app.current_user_id()))));--> statement-breakpoint
CREATE POLICY "items_select" ON "items" AS PERMISSIVE FOR SELECT TO public USING ("items"."group_id" = app.current_group_id() and app.member_role() is not null);--> statement-breakpoint
CREATE POLICY "poll_options_select" ON "poll_options" AS PERMISSIVE FOR SELECT TO public USING ("poll_options"."group_id" = app.current_group_id() and "poll_options"."poll_id" in (select p.id from polls p));--> statement-breakpoint
CREATE POLICY "poll_votes_own" ON "poll_votes" AS PERMISSIVE FOR SELECT TO public USING ("poll_votes"."group_id" = app.current_group_id() and app.member_role() is not null and "poll_votes"."actor_id" in (select a.id from actors a where a.user_id = app.current_user_id()));--> statement-breakpoint
CREATE POLICY "polls_select" ON "polls" AS PERMISSIVE FOR SELECT TO public USING ("polls"."group_id" = app.current_group_id() and app.sees_floor("polls"."subgroup_id"));
--> statement-breakpoint
-- The app role reads these tables; every change goes through a function below.
REVOKE INSERT, UPDATE, DELETE ON public.events, public.event_attendees, public.polls,
	public.poll_options, public.poll_votes, public.items, public.item_requests FROM closeknit_app;
--> statement-breakpoint
-- Calendar. Raises 42501 without the right to, 22023 for a start in the past or more
-- than a year ahead.
CREATE FUNCTION app.create_event(p_subgroup uuid, p_title text, p_description text,
		p_location text, p_starts timestamptz, p_ends timestamptz) RETURNS uuid
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_id uuid;
BEGIN
	IF NOT app.sees_floor(p_subgroup) THEN
		RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501';
	END IF;
	IF p_starts < now() OR p_starts > now() + interval '1 year' THEN
		RAISE EXCEPTION 'start out of range' USING ERRCODE = '22023';
	END IF;
	INSERT INTO public.events
			(group_id, subgroup_id, author_actor_id, title, description, location, starts_at, ends_at)
		VALUES (app.current_group_id(), p_subgroup, app.my_actor(), p_title, p_description,
			p_location, p_starts, p_ends)
		RETURNING id INTO v_id;
	RETURN v_id;
END
$$;
--> statement-breakpoint
-- The author, and owners and admins who can see it. False for everybody else.
CREATE FUNCTION app.cancel_event(p_event uuid) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	UPDATE public.events e SET canceled_at = now()
		WHERE e.id = p_event AND e.group_id = app.current_group_id() AND e.canceled_at IS NULL
			AND app.sees_floor(e.subgroup_id)
			AND (app.member_role() IN ('owner', 'admin') OR e.author_actor_id = app.my_actor());
	RETURN FOUND;
END
$$;
--> statement-breakpoint
CREATE FUNCTION app.delete_event(p_event uuid) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	DELETE FROM public.events e
		WHERE e.id = p_event AND e.group_id = app.current_group_id()
			AND app.sees_floor(e.subgroup_id)
			AND (app.member_role() IN ('owner', 'admin') OR e.author_actor_id = app.my_actor());
	RETURN FOUND;
END
$$;
--> statement-breakpoint
-- Only for an activity that is still to come and goes ahead.
CREATE FUNCTION app.set_attendance(p_event uuid, p_status text) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	PERFORM 1 FROM public.events e
		WHERE e.id = p_event AND e.group_id = app.current_group_id() AND app.sees_floor(e.subgroup_id)
			AND e.canceled_at IS NULL AND coalesce(e.ends_at, e.starts_at) > now()
		FOR SHARE;
	IF NOT FOUND THEN
		RETURN false;
	END IF;
	INSERT INTO public.event_attendees (event_id, group_id, actor_id, status)
		VALUES (p_event, app.current_group_id(), app.my_actor(), p_status)
		ON CONFLICT (event_id, actor_id) DO UPDATE SET status = excluded.status;
	RETURN true;
END
$$;
--> statement-breakpoint
CREATE FUNCTION app.clear_attendance(p_event uuid) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	DELETE FROM public.event_attendees
		WHERE event_id = p_event AND group_id = app.current_group_id()
			AND app.member_role() IS NOT NULL AND actor_id = app.my_actor();
	RETURN FOUND;
END
$$;
--> statement-breakpoint
-- Polls. Raises 42501 without the right to, 22023 for the wrong number of answers,
-- the same answer twice, or a closing time in the past or more than a year ahead.
CREATE FUNCTION app.create_poll(p_subgroup uuid, p_question text, p_options text[],
		p_multiple boolean, p_closes timestamptz) RETURNS uuid
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_id uuid;
BEGIN
	IF NOT app.sees_floor(p_subgroup) THEN
		RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501';
	END IF;
	IF coalesce(cardinality(p_options), 0) NOT BETWEEN 2 AND 8
			OR (SELECT count(DISTINCT o) FROM unnest(p_options) o) <> cardinality(p_options)
			OR p_closes <= now() OR p_closes > now() + interval '1 year' THEN
		RAISE EXCEPTION 'invalid poll' USING ERRCODE = '22023';
	END IF;
	INSERT INTO public.polls (group_id, subgroup_id, author_actor_id, question, multiple, closes_at)
		VALUES (app.current_group_id(), p_subgroup, app.my_actor(), p_question, p_multiple, p_closes)
		RETURNING id INTO v_id;
	INSERT INTO public.poll_options (group_id, poll_id, position, label)
		SELECT app.current_group_id(), v_id, o.position, o.label
			FROM unnest(p_options) WITH ORDINALITY AS o(label, position);
	RETURN v_id;
END
$$;
--> statement-breakpoint
-- Replaces what the caller voted before. False when the poll is closed, not theirs
-- to see, or the answers do not fit it.
CREATE FUNCTION app.vote(p_poll uuid, p_options uuid[]) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_multiple boolean;
	v_actor uuid;
	v_options uuid[] := ARRAY(SELECT DISTINCT o FROM unnest(p_options) o);
BEGIN
	-- Locked, so two votes of one person at once do not both count, and none slips
	-- in while the poll closes.
	SELECT p.multiple INTO v_multiple FROM public.polls p
		WHERE p.id = p_poll AND p.group_id = app.current_group_id() AND app.sees_floor(p.subgroup_id)
			AND p.closed_at IS NULL AND (p.closes_at IS NULL OR p.closes_at > now())
		FOR UPDATE;
	IF NOT FOUND OR cardinality(v_options) = 0 OR (NOT v_multiple AND cardinality(v_options) > 1)
			OR (SELECT count(*) FROM public.poll_options o
				WHERE o.poll_id = p_poll AND o.id = ANY (v_options)) <> cardinality(v_options) THEN
		RETURN false;
	END IF;
	v_actor := app.my_actor();
	DELETE FROM public.poll_votes WHERE poll_id = p_poll AND actor_id = v_actor;
	INSERT INTO public.poll_votes (poll_id, option_id, group_id, actor_id)
		SELECT p_poll, o, app.current_group_id(), v_actor FROM unnest(v_options) o;
	RETURN true;
END
$$;
--> statement-breakpoint
-- Counts per answer, never who voted what. While a poll is open, only for who has
-- voted: nobody follows the crowd. `votes` and `voters` are null until then.
CREATE FUNCTION app.poll_results(p_polls uuid[])
	RETURNS TABLE (poll_id uuid, option_id uuid, votes integer, voters integer)
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT p.id, o.id,
			CASE WHEN r.shown THEN
				(SELECT count(*)::int FROM public.poll_votes v WHERE v.option_id = o.id) END,
			CASE WHEN r.shown THEN
				(SELECT count(DISTINCT v.actor_id)::int FROM public.poll_votes v WHERE v.poll_id = p.id) END
		FROM public.polls p
			JOIN public.poll_options o ON o.poll_id = p.id
			CROSS JOIN LATERAL (SELECT p.closed_at IS NOT NULL OR coalesce(p.closes_at <= now(), false)
				OR EXISTS (SELECT 1 FROM public.poll_votes v JOIN public.actors a ON a.id = v.actor_id
					WHERE v.poll_id = p.id AND a.user_id = app.current_user_id()) AS shown) r
		WHERE p.id = ANY (p_polls) AND p.group_id = app.current_group_id()
			AND app.sees_floor(p.subgroup_id)
$$;
--> statement-breakpoint
CREATE FUNCTION app.close_poll(p_poll uuid) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	UPDATE public.polls p SET closed_at = now()
		WHERE p.id = p_poll AND p.group_id = app.current_group_id() AND p.closed_at IS NULL
			AND (p.closes_at IS NULL OR p.closes_at > now())
			AND app.sees_floor(p.subgroup_id)
			AND (app.member_role() IN ('owner', 'admin') OR p.author_actor_id = app.my_actor());
	RETURN FOUND;
END
$$;
--> statement-breakpoint
CREATE FUNCTION app.delete_poll(p_poll uuid) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	DELETE FROM public.polls p
		WHERE p.id = p_poll AND p.group_id = app.current_group_id()
			AND app.sees_floor(p.subgroup_id)
			AND (app.member_role() IN ('owner', 'admin') OR p.author_actor_id = app.my_actor());
	RETURN FOUND;
END
$$;
--> statement-breakpoint
-- Lending corner.
CREATE FUNCTION app.create_item(p_kind text, p_title text, p_description text) RETURNS uuid
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_id uuid;
BEGIN
	IF app.member_role() IS NULL THEN
		RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501';
	END IF;
	INSERT INTO public.items (group_id, owner_actor_id, kind, title, description)
		VALUES (app.current_group_id(), app.my_actor(), p_kind, p_title, p_description)
		RETURNING id INTO v_id;
	RETURN v_id;
END
$$;
--> statement-breakpoint
-- Only the owner of the thing, admins included.
CREATE FUNCTION app.set_item_status(p_item uuid, p_status text) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	UPDATE public.items i SET status = p_status,
			updated_at = CASE WHEN i.status = p_status THEN i.updated_at ELSE now() END
		WHERE i.id = p_item AND i.group_id = app.current_group_id()
			AND app.member_role() IS NOT NULL AND i.owner_actor_id = app.my_actor();
	RETURN FOUND;
END
$$;
--> statement-breakpoint
-- Whether someone is (still) an active member of the current group.
CREATE FUNCTION app.is_active_actor(p_actor uuid) RETURNS boolean
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT app.member_role() IS NOT NULL AND EXISTS (
		SELECT 1 FROM public.actors a JOIN public.memberships m ON m.user_id = a.user_id
			WHERE a.id = p_actor AND m.group_id = app.current_group_id() AND m.status = 'active')
$$;
--> statement-breakpoint
-- False when it is not available, one's own, already asked for, or its owner has
-- left the group and would never read it.
CREATE FUNCTION app.request_item(p_item uuid, p_message text) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	PERFORM 1 FROM public.items i
		WHERE i.id = p_item AND i.group_id = app.current_group_id()
			AND app.member_role() IS NOT NULL AND i.status = 'available'
			AND i.owner_actor_id <> app.my_actor() AND app.is_active_actor(i.owner_actor_id)
		FOR SHARE;
	IF NOT FOUND THEN
		RETURN false;
	END IF;
	INSERT INTO public.item_requests (group_id, item_id, requester_actor_id, message)
		VALUES (app.current_group_id(), p_item, app.my_actor(), p_message)
		ON CONFLICT (item_id, requester_actor_id) DO NOTHING;
	RETURN FOUND;
END
$$;
--> statement-breakpoint
CREATE FUNCTION app.withdraw_request(p_item uuid) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	DELETE FROM public.item_requests
		WHERE item_id = p_item AND group_id = app.current_group_id()
			AND app.member_role() IS NOT NULL AND requester_actor_id = app.my_actor();
	RETURN FOUND;
END
$$;
--> statement-breakpoint
CREATE FUNCTION app.delete_item(p_item uuid) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	DELETE FROM public.items i
		WHERE i.id = p_item AND i.group_id = app.current_group_id()
			AND app.member_role() IS NOT NULL
			AND (app.member_role() IN ('owner', 'admin') OR i.owner_actor_id = app.my_actor());
	RETURN FOUND;
END
$$;
--> statement-breakpoint
-- For the download of one's own account: also what was for a floor one has left.
CREATE FUNCTION app.my_activity() RETURNS jsonb
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	WITH me AS (
		SELECT a.id FROM public.actors a
			WHERE a.user_id = app.current_user_id() AND app.member_role() IS NOT NULL
	)
	SELECT jsonb_build_object(
		'events', coalesce((SELECT jsonb_agg(jsonb_build_object('id', e.id, 'title', e.title,
				'description', e.description, 'location', e.location, 'floor', s.name,
				'startsAt', e.starts_at, 'endsAt', e.ends_at, 'canceledAt', e.canceled_at,
				'createdAt', e.created_at) ORDER BY e.created_at, e.id)
			FROM public.events e JOIN me ON me.id = e.author_actor_id
				LEFT JOIN public.subgroups s ON s.id = e.subgroup_id
			WHERE e.group_id = app.current_group_id()), '[]'),
		'attendance', coalesce((SELECT jsonb_agg(jsonb_build_object('eventId', e.id, 'title', e.title,
				'startsAt', e.starts_at, 'status', ea.status, 'createdAt', ea.created_at)
				ORDER BY ea.created_at, e.id)
			FROM public.event_attendees ea JOIN me ON me.id = ea.actor_id
				JOIN public.events e ON e.id = ea.event_id
			WHERE ea.group_id = app.current_group_id()), '[]'),
		'polls', coalesce((SELECT jsonb_agg(jsonb_build_object('id', p.id, 'question', p.question,
				'options', (SELECT jsonb_agg(o.label ORDER BY o.position)
					FROM public.poll_options o WHERE o.poll_id = p.id),
				'multiple', p.multiple, 'floor', s.name, 'closesAt', p.closes_at,
				'closedAt', p.closed_at, 'createdAt', p.created_at) ORDER BY p.created_at, p.id)
			FROM public.polls p JOIN me ON me.id = p.author_actor_id
				LEFT JOIN public.subgroups s ON s.id = p.subgroup_id
			WHERE p.group_id = app.current_group_id()), '[]'),
		'votes', coalesce((SELECT jsonb_agg(jsonb_build_object('pollId', p.id,
				'question', p.question, 'answer', o.label) ORDER BY p.created_at, p.id, o.position)
			FROM public.poll_votes v JOIN me ON me.id = v.actor_id
				JOIN public.poll_options o ON o.id = v.option_id
				JOIN public.polls p ON p.id = v.poll_id
			WHERE v.group_id = app.current_group_id()), '[]'),
		'items', coalesce((SELECT jsonb_agg(jsonb_build_object('id', i.id, 'kind', i.kind,
				'title', i.title, 'description', i.description, 'status', i.status,
				'createdAt', i.created_at, 'updatedAt', i.updated_at) ORDER BY i.created_at, i.id)
			FROM public.items i JOIN me ON me.id = i.owner_actor_id
			WHERE i.group_id = app.current_group_id()), '[]'),
		'itemRequests', coalesce((SELECT jsonb_agg(jsonb_build_object('itemId', i.id,
				'title', i.title, 'message', r.message, 'createdAt', r.created_at)
				ORDER BY r.created_at, r.id)
			FROM public.item_requests r JOIN me ON me.id = r.requester_actor_id
				JOIN public.items i ON i.id = r.item_id
			WHERE r.group_id = app.current_group_id()), '[]'))
$$;
--> statement-breakpoint
-- Names also for who is in the calendar, made a poll, or is in the lending corner.
-- Not for who voted. Same answer as in 0009 otherwise.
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
				OR EXISTS (SELECT 1 FROM public.events e
					WHERE e.group_id = app.current_group_id() AND e.author_actor_id = a.id)
				OR EXISTS (SELECT 1 FROM public.event_attendees ea
					WHERE ea.group_id = app.current_group_id() AND ea.actor_id = a.id)
				OR EXISTS (SELECT 1 FROM public.polls pl
					WHERE pl.group_id = app.current_group_id() AND pl.author_actor_id = a.id)
				OR EXISTS (SELECT 1 FROM public.items i
					WHERE i.group_id = app.current_group_id() AND i.owner_actor_id = a.id)
				OR EXISTS (SELECT 1 FROM public.item_requests r
					WHERE r.group_id = app.current_group_id() AND r.requester_actor_id = a.id)
			)
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.create_event(uuid, text, text, text, timestamptz, timestamptz) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.create_event(uuid, text, text, text, timestamptz, timestamptz) TO closeknit_app;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.cancel_event(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.cancel_event(uuid) TO closeknit_app;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.delete_event(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.delete_event(uuid) TO closeknit_app;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.set_attendance(uuid, text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.set_attendance(uuid, text) TO closeknit_app;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.clear_attendance(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.clear_attendance(uuid) TO closeknit_app;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.create_poll(uuid, text, text[], boolean, timestamptz) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.create_poll(uuid, text, text[], boolean, timestamptz) TO closeknit_app;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.vote(uuid, uuid[]) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.vote(uuid, uuid[]) TO closeknit_app;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.poll_results(uuid[]) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.poll_results(uuid[]) TO closeknit_app;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.close_poll(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.close_poll(uuid) TO closeknit_app;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.delete_poll(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.delete_poll(uuid) TO closeknit_app;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.create_item(text, text, text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.create_item(text, text, text) TO closeknit_app;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.set_item_status(uuid, text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.set_item_status(uuid, text) TO closeknit_app;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.is_active_actor(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.is_active_actor(uuid) TO closeknit_app;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.request_item(uuid, text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.request_item(uuid, text) TO closeknit_app;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.withdraw_request(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.withdraw_request(uuid) TO closeknit_app;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.delete_item(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.delete_item(uuid) TO closeknit_app;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.my_activity() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.my_activity() TO closeknit_app;
