-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

-- Login steps that run before any user context exists. SECURITY DEFINER runs
-- them as the owner, which is not subject to RLS; each one touches only the row
-- named by a token hash and returns no more than a user id.

-- Stores a new magic-link token for an e-mail address, valid for 15 minutes.
-- Removes tokens that expired more than a day ago while it is at it.
CREATE FUNCTION app.create_login_token(p_token_hash text, p_email text) RETURNS timestamptz
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_expires_at timestamptz := now() + interval '15 minutes';
BEGIN
	IF p_email IS NULL OR p_email <> lower(btrim(p_email)) OR position('@' in p_email) < 2 THEN
		RAISE EXCEPTION 'e-mail address must be trimmed, lower case and contain @';
	END IF;
	DELETE FROM public.login_tokens WHERE expires_at < now() - interval '1 day';
	INSERT INTO public.login_tokens (token_hash, email, expires_at)
		VALUES (p_token_hash, p_email, v_expires_at);
	RETURN v_expires_at;
END
$$;
--> statement-breakpoint
-- Uses a magic-link token once. Returns the user id, creating the user on first
-- login, or NULL when the token is unknown, used or expired.
CREATE FUNCTION app.consume_login_token(p_token_hash text) RETURNS uuid
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_email text;
	v_user_id uuid;
BEGIN
	UPDATE public.login_tokens SET used_at = now()
		WHERE token_hash = p_token_hash AND used_at IS NULL AND expires_at > now()
		RETURNING email INTO v_email;
	IF v_email IS NULL THEN
		RETURN NULL;
	END IF;
	INSERT INTO public.users (email) VALUES (v_email) ON CONFLICT (email) DO NOTHING;
	SELECT id INTO v_user_id FROM public.users WHERE email = v_email;
	RETURN v_user_id;
END
$$;
--> statement-breakpoint
-- Returns the user of a live session, or NULL. Updates last_seen_at at most once
-- every five minutes, so a busy page does not write on every request.
CREATE FUNCTION app.session_user(p_session_id text) RETURNS uuid
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_user_id uuid;
BEGIN
	SELECT user_id INTO v_user_id FROM public.sessions
		WHERE id = p_session_id AND expires_at > now();
	IF v_user_id IS NOT NULL THEN
		UPDATE public.sessions SET last_seen_at = now()
			WHERE id = p_session_id AND last_seen_at < now() - interval '5 minutes';
	END IF;
	RETURN v_user_id;
END
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.create_login_token(text, text) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.consume_login_token(text) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.session_user(text) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.create_login_token(text, text) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.consume_login_token(text) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.session_user(text) TO closeknit_app;
--> statement-breakpoint
-- The app may change a user's profile, never the id or e-mail address: changing
-- the address to someone else's would hand that person's next login to this
-- account. Changing the address needs its own confirmed flow.
REVOKE UPDATE ON public.users FROM closeknit_app;
--> statement-breakpoint
GRANT UPDATE (display_name, real_name, locale, time_zone) ON public.users TO closeknit_app;
--> statement-breakpoint
-- Sessions are created, listed and ended by the app, never extended.
REVOKE UPDATE ON public.sessions FROM closeknit_app;
