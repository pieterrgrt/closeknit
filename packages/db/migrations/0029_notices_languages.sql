-- SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

ALTER TABLE "notices" DROP CONSTRAINT "notices_locale";--> statement-breakpoint
ALTER TABLE "notices" ADD CONSTRAINT "notices_locale" CHECK ("notices"."locale" in ('nl', 'en', 'de', 'fr', 'es', 'it'));