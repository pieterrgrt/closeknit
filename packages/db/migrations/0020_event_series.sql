-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

ALTER TABLE "events" ADD COLUMN "series_id" uuid;
--> statement-breakpoint
-- Creates one activity per week or two weeks from p_starts through p_until, each a
-- normal row in events with the same series_id. At most 26 activities, all within a
-- year of the first. Raises 42501 without the right to, 22023 for an interval other
-- than one or two weeks, a start out of range, an end date before the first, or more
-- than 26 times or more than a year after the first.
CREATE FUNCTION app.create_event_series(p_subgroup uuid, p_title text, p_description text,
		p_location text, p_starts timestamptz, p_ends timestamptz, p_every_weeks integer,
		p_until date) RETURNS uuid[]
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
					starts_at, ends_at, series_id)
			VALUES (app.current_group_id(), p_subgroup, app.my_actor(), p_title, p_description,
				p_location, v_starts, v_ends, v_series)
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
-- The maker calls off the coming activities of a series, also those already
-- canceled stay, and what is past stays as it is. False for anybody else or a
-- one-off activity.
CREATE FUNCTION app.cancel_event_series(p_event uuid) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_series uuid;
BEGIN
	SELECT e.series_id INTO v_series
		FROM public.events e
		WHERE e.id = p_event AND e.group_id = app.current_group_id()
			AND app.sees_floor(e.subgroup_id)
			AND e.series_id IS NOT NULL
			AND e.author_actor_id = app.my_actor()
		FOR UPDATE;
	IF NOT FOUND THEN
		RETURN false;
	END IF;
	UPDATE public.events e SET canceled_at = now()
		WHERE e.group_id = app.current_group_id() AND e.series_id = v_series
			AND e.canceled_at IS NULL
			AND coalesce(e.ends_at, e.starts_at) > now();
	RETURN true;
END
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.create_event_series(uuid, text, text, text, timestamptz, timestamptz, integer, date) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.create_event_series(uuid, text, text, text, timestamptz, timestamptz, integer, date) TO closeknit_app;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.cancel_event_series(uuid) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.cancel_event_series(uuid) TO closeknit_app;
