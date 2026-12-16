-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

CREATE TABLE "passkeys" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"credential_id" text NOT NULL,
	"public_key" text NOT NULL,
	"counter" bigint DEFAULT 0 NOT NULL,
	"transports" text[] DEFAULT '{}'::text[] NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_used_at" timestamp with time zone,
	CONSTRAINT "passkeys_credential_id_unique" UNIQUE("credential_id")
);
--> statement-breakpoint
ALTER TABLE "passkeys" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "passkeys" ADD CONSTRAINT "passkeys_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "passkeys_user_id_idx" ON "passkeys" USING btree ("user_id");--> statement-breakpoint
CREATE POLICY "passkeys_own" ON "passkeys" AS PERMISSIVE FOR ALL TO public USING ("passkeys"."user_id" = app.current_user_id()) WITH CHECK ("passkeys"."user_id" = app.current_user_id());--> statement-breakpoint
-- Signing in with a passkey runs before any user context exists. Like the
-- functions in 0004, these run as the owner and touch only the row named by a
-- credential id.

-- The stored public key of a credential, to check a signature with. A public
-- key is not a secret, but the e-mail address and other passkeys stay hidden.
CREATE FUNCTION app.passkey_for_login(p_credential_id text)
	RETURNS TABLE (user_id uuid, public_key text, counter bigint, transports text[])
	LANGUAGE sql STABLE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
	SELECT user_id, public_key, counter, transports FROM public.passkeys
		WHERE credential_id = p_credential_id
$$;
--> statement-breakpoint
-- Records a successful signature and returns the user id. The signature counter
-- must go up, unless the authenticator does not count at all (always 0); a
-- counter that stays put or goes down points to a copied key or a replay, and
-- then this returns NULL.
CREATE FUNCTION app.passkey_used(p_credential_id text, p_counter bigint) RETURNS uuid
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
DECLARE
	v_user_id uuid;
BEGIN
	UPDATE public.passkeys SET counter = p_counter, last_used_at = now()
		WHERE credential_id = p_credential_id
			AND ((p_counter = 0 AND counter = 0) OR p_counter > counter)
		RETURNING user_id INTO v_user_id;
	RETURN v_user_id;
END
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.passkey_for_login(text) FROM PUBLIC;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.passkey_used(text, bigint) FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.passkey_for_login(text) TO closeknit_app;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.passkey_used(text, bigint) TO closeknit_app;
--> statement-breakpoint
-- The app adds, lists and removes passkeys; the counter moves only through
-- app.passkey_used(), so the app cannot reset it.
REVOKE UPDATE ON public.passkeys FROM closeknit_app;
