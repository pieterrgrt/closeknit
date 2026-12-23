-- SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

-- Deletes what is past its retention period, for good, in every group: sessions
-- that expired, and reports six months after they were decided. An open report
-- stays until someone decides. Takes no arguments, so the app role cannot use it
-- to delete anything else.
CREATE FUNCTION app.purge_expired() RETURNS TABLE (sessions integer, reports integer)
	LANGUAGE plpgsql VOLATILE SECURITY DEFINER
	SET search_path = pg_catalog, pg_temp
	AS $$
BEGIN
	DELETE FROM public.sessions s WHERE s.expires_at <= now();
	GET DIAGNOSTICS sessions = ROW_COUNT;
	DELETE FROM public.reports r WHERE r.status <> 'open' AND r.decided_at <= now() - interval '6 months';
	GET DIAGNOSTICS reports = ROW_COUNT;
	RETURN NEXT;
END
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION app.purge_expired() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION app.purge_expired() TO closeknit_app;
