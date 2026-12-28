-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

ALTER TABLE "events" ADD COLUMN "capacity" integer;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_capacity_range" CHECK ("events"."capacity" is null or "events"."capacity" between 1 and 500);--> statement-breakpoint
DROP FUNCTION app.create_event(uuid, text, text, text, timestamptz, timestamptz);--> statement-breakpoint
DROP FUNCTION app.create_event_series(uuid, text, text, text, timestamptz, timestamptz, integer, date);--> statement-breakpoint
DROP FUNCTION app.update_event(uuid, text, text, timestamptz, timestamptz, text);--> statement-breakpoint
-- Calendar. Raises 42501 without the right to, 22023 for a start in the past or more
-- than a year ahead. p_capacity is the most people who can come, or null for no
-- maximum; there at most 500, as the check on the column says.
CREATE FUNCTION app.create_event(p_subgroup uuid, p_title text, p_description text,
		p_location text, p_starts timestamptz, p_ends timestamptz, p_capacity integer) RETURNS uuid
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
			(group_id, subgroup_id, author_actor_id, title, description, location, starts_at,
				ends_at, capacity)
		VALUES (app.current_group_id(), p_subgroup, app.my_actor(), p_title, p_description,
			p_location, p_starts, p_ends, p_capacity)
		RETURNING id INTO v_id;
	RETURN v_id;
END
$$;
--> statement-breakpoint
-- Creates one activity per week or two weeks from p_starts through p_until, each a
-- normal row in events with the same series_id and the same capacity. At most 26
-- activities, all within a year of the first. Raises 42501 without the right to,
-- 22023 for an interval other than one or two weeks, a start out of range, an end
-- date before the first, or more than 26 times or more than a year after the first.
CREATE FUNCTION app.create_event_series(p_subgroup uuid, p_title text, p_description text,
		p_location text, p_starts timestamptz, p_ends timestamptz, p_every_weeks integer,
		p_until date, p_capacity integer) RETURNS uuid[]
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_series uuid := gen_random_uuid();
	v_starts timestamptz := p_starts;
	v_ends timestamptz;
	v_horizon timestamptz := p_starts + interval '1 year';
	v_id uuid;
	v_ids uuid[] := ARRAY[]::uuid[];
BEGIN
	IF NOT app.sees_floor(p_subgroup) THEN
		RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501';
	END IF;
	IF p_every_weeks IS NULL OR p_every_weeks NOT IN (1, 2)
			OR p_starts IS NULL
			OR p_starts < now() OR p_starts > now() + interval '1 year'
			OR p_until IS NULL
			OR p_until < (p_starts AT TIME ZONE 'Europe/Amsterdam')::date THEN
		RAISE EXCEPTION 'invalid series' USING ERRCODE = '22023';
	END IF;
	WHILE (v_starts AT TIME ZONE 'Europe/Amsterdam')::date <= p_until LOOP
		IF cardinality(v_ids) >= 26 OR v_starts > v_horizon THEN
			RAISE EXCEPTION 'series too long' USING ERRCODE = '22023';
		END IF;
		v_ends := CASE WHEN p_ends IS NULL THEN NULL ELSE v_starts + (p_ends - p_starts) END;
		INSERT INTO public.events
				(group_id, subgroup_id, author_actor_id, title, description, location,
					starts_at, ends_at, series_id, capacity)
			VALUES (app.current_group_id(), p_subgroup, app.my_actor(), p_title, p_description,
				p_location, v_starts, v_ends, v_series, p_capacity)
			RETURNING id INTO v_id;
		v_ids := array_append(v_ids, v_id);
		-- In the time of Europe/Amsterdam, so the clock time stays the same when
		-- summer time starts or ends.
		v_starts := ((v_starts AT TIME ZONE 'Europe/Amsterdam')
			+ make_interval(weeks => p_every_weeks)) AT TIME ZONE 'Europe/Amsterdam';
	END LOOP;
	RETURN v_ids;
END
$$;
--> statement-breakpoint
-- The author can change an activity that has not been called off; admins cannot.
-- The floor it is for stays as it is, and existing answers stay. False without the right to.
-- Raises 22023, as app.create_event() does, for a new start in the past or more than a year
-- ahead; the start it already had is always fine. Also 22023 for a maximum below the number
-- of people already coming.
CREATE FUNCTION app.update_event(p_event uuid, p_title text, p_description text,
		p_starts timestamptz, p_ends timestamptz, p_place text, p_capacity integer) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_id uuid;
	v_going integer;
BEGIN
	SELECT e.id INTO v_id FROM public.events e
		WHERE e.id = p_event AND e.group_id = app.current_group_id()
			AND e.canceled_at IS NULL
			AND app.sees_floor(e.subgroup_id)
			AND e.author_actor_id = app.my_actor()
		FOR UPDATE;
	IF NOT FOUND THEN
		RETURN false;
	END IF;
	IF (p_starts < now() OR p_starts > now() + interval '1 year') AND EXISTS (
		SELECT 1 FROM public.events e
			WHERE e.id = p_event AND e.starts_at IS DISTINCT FROM p_starts
	) THEN
		RAISE EXCEPTION 'start out of range' USING ERRCODE = '22023';
	END IF;
	IF p_capacity IS NOT NULL THEN
		SELECT count(*) INTO v_going FROM public.event_attendees ea
			WHERE ea.event_id = p_event AND ea.group_id = app.current_group_id()
				AND ea.status = 'going';
		IF v_going > p_capacity THEN
			RAISE EXCEPTION 'capacity below answers' USING ERRCODE = '22023';
		END IF;
	END IF;
	UPDATE public.events e
		SET title = p_title, description = p_description, location = p_place,
			starts_at = p_starts, ends_at = p_ends, capacity = p_capacity,
			edited_at = CASE
				WHEN (e.title, e.description, e.location, e.starts_at, e.ends_at, e.capacity)
					IS DISTINCT FROM (p_title, p_description, p_place, p_starts, p_ends, p_capacity)
				THEN now()
				ELSE e.edited_at
			END
		WHERE e.id = p_event AND e.group_id = app.current_group_id();
	RETURN FOUND;
END
$$;
--> statement-breakpoint
-- Only for an activity that is still to come and goes ahead. When it has a maximum
-- and is already full, 'going' is refused for someone who was not coming yet; 'maybe'
-- always stays possible, and who already comes can keep that answer.
CREATE OR REPLACE FUNCTION app.set_attendance(p_event uuid, p_status text) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_capacity integer;
	v_actor uuid;
BEGIN
	-- Locked, so two sign-ups at once cannot both take the last place.
	SELECT e.capacity INTO v_capacity FROM public.events e
		WHERE e.id = p_event AND e.group_id = app.current_group_id() AND app.sees_floor(e.subgroup_id)
			AND e.canceled_at IS NULL AND coalesce(e.ends_at, e.starts_at) > now()
		FOR UPDATE;
	IF NOT FOUND THEN
		RETURN false;
	END IF;
	v_actor := app.my_actor();
	IF p_status = 'going' AND v_capacity IS NOT NULL
			AND NOT EXISTS (SELECT 1 FROM public.event_attendees ea
				WHERE ea.event_id = p_event AND ea.actor_id = v_actor AND ea.status = 'going')
			AND (SELECT count(*) FROM public.event_attendees ea
				WHERE ea.event_id = p_event AND ea.status = 'going'
					AND ea.actor_id <> v_actor) >= v_capacity THEN
		RETURN false;
	END IF;
	INSERT INTO public.event_attendees (event_id, group_id, actor_id, status)
		VALUES (p_event, app.current_group_id(), v_actor, p_status)
		ON CONFLICT (event_id, actor_id) DO UPDATE SET status = excluded.status;
	RETURN true;
END
$$;
--> statement-breakpoint
-- For the download of one's own account: also what was for a floor one has left.
CREATE OR REPLACE FUNCTION app.my_activity() RETURNS jsonb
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
				'createdAt', e.created_at, 'capacity', e.capacity) ORDER BY e.created_at, e.id)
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
REVOKE ALL ON FUNCTION app.create_event(uuid, text, text, text, timestamptz, timestamptz, integer) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.create_event_series(uuid, text, text, text, timestamptz, timestamptz, integer, date, integer) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.update_event(uuid, text, text, timestamptz, timestamptz, text, integer) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.set_attendance(uuid, text) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.my_activity() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.create_event(uuid, text, text, text, timestamptz, timestamptz, integer) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.create_event_series(uuid, text, text, text, timestamptz, timestamptz, integer, date, integer) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.update_event(uuid, text, text, timestamptz, timestamptz, text, integer) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.set_attendance(uuid, text) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.my_activity() TO closeknit_app;
