-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

CREATE TABLE "calendar_feeds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"group_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "calendar_feeds_token_hash_unique" UNIQUE("token_hash"),
	CONSTRAINT "calendar_feeds_member_unique" UNIQUE("group_id","user_id")
);
--> statement-breakpoint
ALTER TABLE "calendar_feeds" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "calendar_feeds" ADD CONSTRAINT "calendar_feeds_member_fk" FOREIGN KEY ("group_id","user_id") REFERENCES "public"."memberships"("group_id","user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "calendar_feeds_group_idx" ON "calendar_feeds" USING btree ("group_id");--> statement-breakpoint
CREATE POLICY "calendar_feeds_select_own" ON "calendar_feeds" AS PERMISSIVE FOR SELECT TO public USING ("calendar_feeds"."group_id" = app.current_group_id() and "calendar_feeds"."user_id" = app.current_user_id());
--> statement-breakpoint
-- The app role reads its own feed; every change goes through the functions below.
REVOKE INSERT, UPDATE, DELETE ON public.calendar_feeds FROM closeknit_app;
--> statement-breakpoint
-- Makes or replaces the signed-in member's subscription link for the group. There is
-- one per member per group; a new link replaces the old one. False without an active
-- membership.
CREATE FUNCTION app.create_calendar_feed(p_token_hash text) RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	IF p_token_hash IS NULL OR p_token_hash = '' THEN
		RAISE EXCEPTION 'invalid token' USING ERRCODE = '22023';
	END IF;
	IF app.member_role() IS NULL THEN
		RETURN false;
	END IF;
	INSERT INTO public.calendar_feeds (group_id, user_id, token_hash)
		VALUES (app.current_group_id(), app.current_user_id(), p_token_hash)
		ON CONFLICT (group_id, user_id) DO UPDATE
			SET token_hash = excluded.token_hash, created_at = now();
	RETURN true;
END
$$;
--> statement-breakpoint
-- Withdraws the signed-in member's link for the group. False if there was none.
CREATE FUNCTION app.revoke_calendar_feed() RETURNS boolean
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	DELETE FROM public.calendar_feeds
		WHERE group_id = app.current_group_id() AND user_id = app.current_user_id()
			AND app.member_role() IS NOT NULL;
	RETURN FOUND;
END
$$;
--> statement-breakpoint
-- The group and member behind a subscription link, before any context exists. Only
-- while that member is active in the group.
CREATE FUNCTION app.feed_context(p_token_hash text)
	RETURNS TABLE (group_id uuid, user_id uuid)
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT f.group_id, f.user_id
		FROM public.calendar_feeds f
			JOIN public.memberships m ON m.group_id = f.group_id AND m.user_id = f.user_id
		WHERE f.token_hash = p_token_hash AND m.status = 'active'
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.create_calendar_feed(text), app.revoke_calendar_feed(),
	app.feed_context(text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.create_calendar_feed(text), app.revoke_calendar_feed(),
	app.feed_context(text) TO closeknit_app;