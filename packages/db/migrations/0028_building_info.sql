-- SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
-- SPDX-License-Identifier: AGPL-3.0-or-later

CREATE TABLE "building_info" (
	"group_id" uuid PRIMARY KEY NOT NULL,
	"house_rules" text DEFAULT '' NOT NULL,
	"waste_schedule" text DEFAULT '' NOT NULL,
	"contacts" text DEFAULT '' NOT NULL,
	"emergency" text DEFAULT '' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid,
	CONSTRAINT "building_info_house_rules_length" CHECK (char_length("building_info"."house_rules") <= 4000),
	CONSTRAINT "building_info_waste_schedule_length" CHECK (char_length("building_info"."waste_schedule") <= 4000),
	CONSTRAINT "building_info_contacts_length" CHECK (char_length("building_info"."contacts") <= 4000),
	CONSTRAINT "building_info_emergency_length" CHECK (char_length("building_info"."emergency") <= 4000)
);
--> statement-breakpoint
ALTER TABLE "building_info" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "building_info" ADD CONSTRAINT "building_info_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "building_info" ADD CONSTRAINT "building_info_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE POLICY "building_info_select" ON "building_info" AS PERMISSIVE FOR SELECT TO public USING ("building_info"."group_id" = app.current_group_id() and app.member_role() is not null);--> statement-breakpoint
CREATE POLICY "building_info_insert" ON "building_info" AS PERMISSIVE FOR INSERT TO public WITH CHECK ("building_info"."group_id" = app.current_group_id() and "building_info"."updated_by" = app.current_user_id() and app.member_role() in ('owner', 'admin'));--> statement-breakpoint
CREATE POLICY "building_info_update" ON "building_info" AS PERMISSIVE FOR UPDATE TO public USING ("building_info"."group_id" = app.current_group_id() and app.member_role() in ('owner', 'admin')) WITH CHECK ("building_info"."group_id" = app.current_group_id() and "building_info"."updated_by" = app.current_user_id() and app.member_role() in ('owner', 'admin'));