// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * The page about the building: house rules, the waste schedule, contacts and emergency
 * numbers, as plain text. Every active member reads it; only an owner or admin writes it.
 * Row Level Security decides both.
 */

import { eq, sql } from 'drizzle-orm';
import type { Db, Tx } from './client.ts';
import { withContext } from './context.ts';
import type { GroupScope } from './groups.ts';
import { buildingInfo } from './schema.ts';

/** In the order of the page: what you need in a hurry comes first. */
export const BUILDING_FIELDS = ['emergency', 'contacts', 'houseRules', 'wasteSchedule'] as const;
export type BuildingField = (typeof BUILDING_FIELDS)[number];

/** An empty text means that nothing has been filled in. */
export type BuildingTexts = Record<BuildingField, string>;

export interface BuildingInfo extends BuildingTexts {
	updatedAt: Date;
}

/** For a transaction that already has the context of the group. */
export async function selectBuildingInfo(tx: Tx, groupId: string): Promise<BuildingInfo | null> {
	const [row] = await tx
		.select({
			emergency: buildingInfo.emergency,
			contacts: buildingInfo.contacts,
			houseRules: buildingInfo.houseRules,
			wasteSchedule: buildingInfo.wasteSchedule,
			updatedAt: buildingInfo.updatedAt
		})
		.from(buildingInfo)
		.where(eq(buildingInfo.groupId, groupId));
	return row ?? null;
}

/** Null when nobody has saved anything yet, and for whoever is not an active member. */
export function getBuildingInfo(db: Db, scope: GroupScope): Promise<BuildingInfo | null> {
	return withContext(db, scope, (tx) => selectBuildingInfo(tx, scope.groupId));
}

/** Replaces all four texts. Raises 42501 for anyone but an active owner or admin. */
export async function saveBuildingInfo(
	db: Db,
	scope: GroupScope,
	{ emergency, contacts, houseRules, wasteSchedule }: BuildingTexts
): Promise<void> {
	const values = {
		emergency,
		contacts,
		houseRules,
		wasteSchedule,
		updatedAt: sql`now()`,
		updatedBy: scope.userId
	};
	await withContext(db, scope, (tx) =>
		tx
			.insert(buildingInfo)
			.values({ groupId: scope.groupId, ...values })
			.onConflictDoUpdate({ target: buildingInfo.groupId, set: values })
	);
}
