// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	consumeLoginToken,
	createDb,
	createGroup,
	createInvite,
	createLoginToken,
	deleteAccount,
	deleteGroup,
	exportGroup,
	getBuildingInfo,
	hasSqlState,
	redeemInvite,
	saveBuildingInfo,
	withContext,
	type BuildingTexts,
	type Database,
	type GroupScope
} from '../src/index.ts';
import { buildingInfo, memberships } from '../src/schema.ts';
import { setupTestDatabase, type TestDatabase } from './setup.ts';

const texts: BuildingTexts = {
	emergency: 'Lift: 020 123 45 67',
	contacts: '',
	houseRules: 'Stil na tien uur.\nGeen fietsen in de hal.',
	wasteSchedule: 'Papier: eerste dinsdag'
};

describe.skipIf(!process.env.TEST_DATABASE_URL)('the page about the building', () => {
	let testDb: TestDatabase;
	let app: Database;
	let owner: Database;
	let count = 0;

	beforeAll(async () => {
		testDb = await setupTestDatabase();
		app = createDb(testDb.appUrl, { max: 4 });
		owner = createDb(testDb.ownerUrl, { max: 1 });
	});

	afterAll(async () => {
		await app?.close();
		await owner?.close();
		await testDb?.drop();
	});

	async function newUser(): Promise<string> {
		const { token } = await createLoginToken(app.db, `gebouw-${++count}@example.eu`);
		return (await consumeLoginToken(app.db, token))!;
	}

	async function newGroup(requireApproval = false): Promise<GroupScope> {
		const userId = await newUser();
		const groupId = await createGroup(app.db, userId, {
			slug: `gebouw-${++count}`,
			name: `Gebouw ${count}`,
			type: 'building',
			requireApproval,
			floors: []
		});
		return { groupId, userId };
	}

	async function join(scope: GroupScope, role: 'member' | 'admin' = 'member'): Promise<GroupScope> {
		const { token } = await createInvite(app.db, scope, { days: 7, maxUses: null });
		const userId = await newUser();
		await redeemInvite(app.db, userId, token, { displayName: 'Buur', unit: '', subgroupId: null });
		if (role === 'admin')
			await owner.db
				.update(memberships)
				.set({ role })
				.where(and(eq(memberships.groupId, scope.groupId), eq(memberships.userId, userId)));
		return { groupId: scope.groupId, userId };
	}

	const refused = (run: Promise<unknown>) =>
		expect(run).rejects.toSatisfy((cause) => hasSqlState(cause, '42501'));

	it('is read by every member and written by the owner and admins only', async () => {
		const scope = await newGroup();
		const member = await join(scope);
		const admin = await join(scope, 'admin');
		expect(await getBuildingInfo(app.db, member)).toBeNull();

		await saveBuildingInfo(app.db, scope, texts);
		expect(await getBuildingInfo(app.db, member)).toMatchObject(texts);

		await refused(saveBuildingInfo(app.db, member, { ...texts, houseRules: 'Van mij' }));
		expect(await getBuildingInfo(app.db, member)).toMatchObject(texts);

		await saveBuildingInfo(app.db, admin, { ...texts, contacts: 'Huismeester: Ali' });
		expect(await getBuildingInfo(app.db, member)).toMatchObject({
			...texts,
			contacts: 'Huismeester: Ali'
		});
	});

	it('refuses the first text from a member too, and a change in the name of someone else', async () => {
		const scope = await newGroup();
		await refused(saveBuildingInfo(app.db, await join(scope), texts));
		const admin = await join(scope, 'admin');
		await refused(
			withContext(app.db, admin, (tx) =>
				tx.insert(buildingInfo).values({ groupId: scope.groupId, updatedBy: scope.userId })
			)
		);
		expect(await getBuildingInfo(app.db, scope)).toBeNull();
	});

	it('shows nothing to another group, an outsider or someone who is waiting', async () => {
		const scope = await newGroup(true);
		await saveBuildingInfo(app.db, scope, texts);
		const other = await newGroup();
		expect(await getBuildingInfo(app.db, other)).toBeNull();
		const outsider = { groupId: scope.groupId, userId: other.userId };
		expect(await getBuildingInfo(app.db, outsider)).toBeNull();
		await refused(saveBuildingInfo(app.db, outsider, texts));
		expect(await getBuildingInfo(app.db, await join(scope))).toBeNull();
		// Also without a filter on the group.
		expect(await withContext(app.db, other, (tx) => tx.select().from(buildingInfo))).toEqual([]);
	});

	it('takes at most 4000 characters per text', async () => {
		const scope = await newGroup();
		await saveBuildingInfo(app.db, scope, { ...texts, contacts: 'é'.repeat(4000) });
		await expect(
			saveBuildingInfo(app.db, scope, { ...texts, contacts: 'é'.repeat(4001) })
		).rejects.toSatisfy((cause) => hasSqlState(cause, '23514'));
	});

	it('is in the group download, without who changed it', async () => {
		const scope = await newGroup();
		expect((await exportGroup(app.db, scope))!.buildingInfo).toBeNull();
		await saveBuildingInfo(app.db, scope, texts);
		expect((await exportGroup(app.db, scope))!.buildingInfo).toEqual({
			...texts,
			updatedAt: expect.any(Date)
		});
	});

	it('stays when the admin who changed it deletes their account, and goes with the group', async () => {
		const scope = await newGroup();
		const admin = await join(scope, 'admin');
		await saveBuildingInfo(app.db, admin, texts);
		await deleteAccount(app.db, admin.userId);
		const rows = () =>
			owner.db.select().from(buildingInfo).where(eq(buildingInfo.groupId, scope.groupId));
		expect(await rows()).toMatchObject([{ ...texts, updatedBy: null }]);
		await deleteGroup(app.db, scope);
		expect(await rows()).toEqual([]);
	});
});
