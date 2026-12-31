-- SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

ALTER TABLE "items" ADD COLUMN "return_by" date;--> statement-breakpoint
-- The owner of the thing sets its status and, while it is lent, the day it should
-- come back (null for no agreed day). Raises 22023 for a return day in the past or
-- more than a year ahead. When it is no longer lent the day is cleared.
CREATE FUNCTION app.set_item_status(p_item uuid, p_status text, p_return_by date) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_day date := CASE WHEN p_status = 'lent' THEN p_return_by ELSE NULL END;
BEGIN
	IF v_day IS NOT NULL AND (v_day < (now() AT TIME ZONE 'Europe/Amsterdam')::date
			OR v_day > ((now() AT TIME ZONE 'Europe/Amsterdam') + interval '1 year')::date) THEN
		RAISE EXCEPTION 'return day out of range' USING ERRCODE = '22023';
	END IF;
	UPDATE public.items i SET status = p_status, return_by = v_day,
			updated_at = CASE WHEN (i.status, i.return_by) IS DISTINCT FROM (p_status, v_day)
				THEN now() ELSE i.updated_at END
		WHERE i.id = p_item AND i.group_id = app.current_group_id()
			AND app.member_role() IS NOT NULL AND i.owner_actor_id = app.my_actor();
	RETURN FOUND;
END
$$;
--> statement-breakpoint
-- The previous form without a day keeps working and delegates without one.
CREATE OR REPLACE FUNCTION app.set_item_status(p_item uuid, p_status text) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	RETURN app.set_item_status(p_item, p_status, NULL::date);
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
				'returnBy', i.return_by, 'createdAt', i.created_at, 'updatedAt', i.updated_at)
				ORDER BY i.created_at, i.id)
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
REVOKE ALL ON FUNCTION app.set_item_status(uuid, text, date) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.set_item_status(uuid, text) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.my_activity() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.set_item_status(uuid, text, date) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.set_item_status(uuid, text) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.my_activity() TO closeknit_app;
