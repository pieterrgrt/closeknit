// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	addPasskey,
	consumeLoginToken,
	createComment,
	createDb,
	createGroup,
	createInvite,
	createLoginToken,
	createItem,
	createPost,
	createReport,
	decideReport,
	exportAccount,
	exportGroup,
	listSubgroups,
	redeemInvite,
	sendMessage,
	schema,
	setDisplayName,
	setMyFloor,
	setMyUrgentMail,
	updateComment,
	updateItem,
	updateMessage,
	updatePost,
	withContext,
	type Database,
	type GroupScope
} from '../src/index.ts';
import { setupTestDatabase, type TestDatabase } from './setup.ts';

const { actors, memberships, users } = schema;

describe.skipIf(!process.env.TEST_DATABASE_URL)('account and group exports', () => {
	let testDb: TestDatabase;
	let owner: Database;
	let app: Database;
	let count = 0;

	beforeAll(async () => {
		testDb = await setupTestDatabase();
		owner = createDb(testDb.ownerUrl, { max: 1 });
		app = createDb(testDb.appUrl, { max: 4 });
	});

	afterAll(async () => {
		await app?.close();
		await owner?.close();
		await testDb?.drop();
	});

	async function newUser(who: string): Promise<{ id: string; email: string }> {
		const email = `${who}-${++count}@example.eu`;
		const { token } = await createLoginToken(app.db, email);
		return { id: (await consumeLoginToken(app.db, token))!, email };
	}

	async function newGroup(
		userId: string,
		label: string,
		options: { requireApproval?: boolean; type?: 'building' | 'association' } = {}
	): Promise<GroupScope & { slug: string }> {
		const slug = `${label}-${++count}`;
		const groupId = await createGroup(app.db, userId, {
			slug,
			name: `Groep ${slug}`,
			type: options.type ?? 'building',
			requireApproval: options.requireApproval ?? false,
			floors: ['Begane grond', 'Eerste verdieping']
		});
		return { groupId, userId, slug };
	}

	async function join(scope: GroupScope, name: string): Promise<string> {
		const { token } = await createInvite(app.db, scope, { days: 7, maxUses: null });
		const user = await newUser(name.toLowerCase());
		await redeemInvite(app.db, user.id, token, {
			displayName: name,
			unit: '12b',
			subgroupId: null
		});
		return user.id;
	}

	it('exports only the account, own posts and own replies', async () => {
		const me = await newUser('ik');
		const outsider = await newUser('buitenstaander');
		await withContext(app.db, { userId: me.id }, (tx) =>
			tx
				.update(users)
				.set({
					displayName: 'Olga',
					realName: 'Olga Voorbeeld',
					locale: 'en',
					timeZone: 'Europe/Berlin'
				})
				.where(eq(users.id, me.id))
		);
		await addPasskey(app.db, me.id, {
			credentialId: 'no-credential-id-in-export',
			publicKey: 'no-public-key-in-export',
			counter: 0,
			transports: ['internal'],
			name: 'Mijn telefoon'
		});
		const scope = await newGroup(me.id, 'eigen');
		await owner.db
			.update(memberships)
			.set({ unit: '10a' })
			.where(and(eq(memberships.groupId, scope.groupId), eq(memberships.userId, me.id)));
		const [floor] = await listSubgroups(app.db, scope);
		await setMyFloor(app.db, scope, floor!.id);
		const ownPost = await createPost(app.db, scope, {
			title: 'Oud',
			body: 'Oud',
			subgroupId: floor!.id
		});
		await updatePost(app.db, scope, ownPost, {
			title: 'Mijn bericht',
			body: 'Mijn eigen tekst'
		});
		const member = await join(scope, 'Noor');
		const asMember = { groupId: scope.groupId, userId: member };
		const otherPost = await createPost(app.db, asMember, {
			title: 'Bericht van Noor',
			body: 'Tekst van iemand anders',
			subgroupId: null
		});
		const ownReply = await createComment(app.db, scope, otherPost, 'Oud');
		await updateComment(app.db, scope, ownReply, 'Mijn eigen reactie');
		await createComment(app.db, asMember, ownPost, 'Reactie van iemand anders');

		const otherGroup = await newGroup(outsider.id, 'andere');
		await createPost(app.db, otherGroup, {
			title: 'Bericht uit een andere groep',
			body: 'Hoort niet in mijn export',
			subgroupId: null
		});

		const exported = await exportAccount(app.db, me.id);
		expect(exported.profile).toMatchObject({
			email: me.email,
			displayName: 'Olga',
			realName: 'Olga Voorbeeld',
			locale: 'en',
			timeZone: 'Europe/Berlin'
		});
		expect(exported.passkeys).toEqual([
			{ name: 'Mijn telefoon', createdAt: expect.any(Date), lastUsedAt: null }
		]);
		expect(exported.groups).toHaveLength(1);
		expect(exported.groups[0]).toMatchObject({
			name: `Groep ${scope.slug}`,
			slug: scope.slug,
			role: 'owner',
			status: 'active',
			unit: '10a',
			urgentMail: true,
			floor: 'Begane grond',
			posts: [
				{
					id: ownPost,
					title: 'Mijn bericht',
					body: 'Mijn eigen tekst',
					floor: 'Begane grond'
				}
			],
			comments: [{ postId: otherPost, body: 'Mijn eigen reactie' }]
		});
		expect(exported.groups[0]!.posts![0]).not.toHaveProperty('editedAt');
		expect(exported.groups[0]!.comments![0]).not.toHaveProperty('editedAt');
		const json = JSON.stringify(exported);
		for (const absent of [
			outsider.email,
			'Noor',
			'Bericht van Noor',
			'Tekst van iemand anders',
			'Reactie van iemand anders',
			`Groep ${otherGroup.slug}`,
			'Bericht uit een andere groep',
			'no-credential-id-in-export',
			'no-public-key-in-export'
		]) {
			expect(json).not.toContain(absent);
		}

		await setMyUrgentMail(app.db, scope, false);
		expect((await exportAccount(app.db, me.id)).groups[0]).toMatchObject({ urgentMail: false });
	});

	it('exports group and status for pending members without group content', async () => {
		const groupOwner = await newUser('goedkeurder');
		const scope = await newGroup(groupOwner.id, 'wachten', { requireApproval: true });
		const waiting = await join(scope, 'Wachtend');

		const exported = await exportAccount(app.db, waiting);
		expect(exported.groups).toEqual([
			{
				name: `Groep ${scope.slug}`,
				slug: scope.slug,
				role: 'member',
				status: 'pending',
				urgentMail: true
			}
		]);
	});

	it('gives owners and admins the group export, but members and outsiders nothing', async () => {
		const groupOwner = await newUser('exporteigenaar');
		await setDisplayName(app.db, groupOwner.id, 'Olga');
		const scope = await newGroup(groupOwner.id, 'groepsexport', { type: 'association' });
		const ownPost = await createPost(app.db, scope, {
			title: 'Van de eigenaar',
			body: 'Eigen tekst',
			subgroupId: null
		});
		const member = await join(scope, 'Noor');
		const asMember = { groupId: scope.groupId, userId: member };
		const memberPost = await createPost(app.db, asMember, {
			title: 'Van Noor',
			body: 'Noors tekst',
			subgroupId: null
		});
		await createComment(app.db, asMember, ownPost, 'Noor reageert');
		await createComment(app.db, scope, memberPost, 'Olga reageert');
		const thing = await createItem(app.db, asMember, {
			kind: 'lend',
			title: 'Oud',
			description: ''
		});
		await updateItem(app.db, asMember, thing, { title: 'Stoel', description: '' });
		const admin = await join(scope, 'Beheerder');
		await owner.db
			.update(memberships)
			.set({ role: 'admin' })
			.where(and(eq(memberships.groupId, scope.groupId), eq(memberships.userId, admin)));
		const outsider = await newUser('nietindelgroep');

		expect(await exportGroup(app.db, asMember)).toBeNull();
		expect(await exportGroup(app.db, { groupId: scope.groupId, userId: outsider.id })).toBeNull();
		const exported = await exportGroup(app.db, scope);
		expect(exported).not.toBeNull();
		expect(await exportGroup(app.db, { groupId: scope.groupId, userId: admin })).toEqual(exported);
		expect(exported!.group).toEqual({
			name: `Groep ${scope.slug}`,
			slug: scope.slug,
			type: 'association',
			requireApproval: false
		});
		expect(exported!.floors.map((floor) => floor.name)).toEqual([
			'Begane grond',
			'Eerste verdieping'
		]);
		expect(exported!.members).toHaveLength(3);
		expect(exported!.members.map((row) => row.displayName)).toEqual(
			expect.arrayContaining(['Olga', 'Noor', 'Beheerder'])
		);
		expect(exported!.posts).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ id: ownPost, authorName: 'Olga' }),
				expect.objectContaining({ id: memberPost, authorName: 'Noor' })
			])
		);
		expect(exported!.comments).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ body: 'Noor reageert', authorName: 'Noor' }),
				expect.objectContaining({ body: 'Olga reageert', authorName: 'Olga' })
			])
		);
		expect(exported!.items[0]).not.toHaveProperty('editedAt');
		const json = JSON.stringify(exported);
		expect(json).not.toContain('@example.eu');
		expect(json).not.toContain('token');
	});

	it('has the own chat and reports in the account download, and never who reported in that of the group', async () => {
		const groupOwner = await newUser('chateigenaar');
		await setDisplayName(app.db, groupOwner.id, 'Olga');
		const scope = await newGroup(groupOwner.id, 'chatexport');
		const [ground, first] = await listSubgroups(app.db, scope);
		const member = await join(scope, 'Noor');
		const asMember = { groupId: scope.groupId, userId: member };
		await sendMessage(app.db, scope, null, 'Olga aan iedereen');
		const edited = await sendMessage(app.db, asMember, null, 'Noor aan iedereen');
		await updateMessage(app.db, asMember, edited, 'Noor aan iedereen, aangepast');
		await setMyFloor(app.db, asMember, first!.id);
		await sendMessage(app.db, asMember, first!.id, 'Noor aan de eerste');
		await setMyFloor(app.db, asMember, ground!.id);
		const post = await createPost(app.db, scope, {
			title: 'Van de eigenaar',
			body: 'De gemelde tekst',
			subgroupId: null
		});
		const report = await createReport(
			app.db,
			asMember,
			{ postId: post, commentId: null },
			'privacy',
			'Er staat een nummer in'
		);
		await decideReport(app.db, scope, report, 'removed', 'Het nummer hoort hier niet');

		const mine = (await exportAccount(app.db, member)).groups[0]!;
		// Also what was written on a floor they have left since.
		expect(mine.messages!.map((m) => [m.floor, m.body])).toEqual([
			[null, 'Noor aan iedereen, aangepast'],
			['Eerste verdieping', 'Noor aan de eerste']
		]);
		expect(mine.messages![0]!.editedAt).toBeInstanceOf(Date);
		expect(mine.messages![1]!.editedAt).toBeNull();
		expect(mine.reports).toEqual([
			{
				id: report,
				kind: 'post',
				reason: 'privacy',
				explanation: 'Er staat een nummer in',
				status: 'removed',
				decisionReason: 'Het nummer hoort hier niet',
				createdAt: expect.any(Date),
				decidedAt: expect.any(Date)
			}
		]);
		const olga = (await exportAccount(app.db, groupOwner.id)).groups[0]!;
		expect(olga.messages!.map((m) => m.body)).toEqual(['Olga aan iedereen']);
		expect(olga.reports).toEqual([]);

		const exported = (await exportGroup(app.db, scope))!;
		// Not the chat of a floor the owner is not on.
		expect(exported.messages.map((m) => [m.authorName, m.body])).toEqual([
			['Olga', 'Olga aan iedereen'],
			['Noor', 'Noor aan iedereen, aangepast']
		]);
		expect(exported.messages.find((m) => m.id === edited)!.editedAt).toBeInstanceOf(Date);
		expect(exported.reports).toEqual([
			expect.objectContaining({ id: report, status: 'removed', postId: null })
		]);
		const [reporter] = await owner.db
			.select({ id: actors.id })
			.from(actors)
			.where(eq(actors.userId, member));
		expect(JSON.stringify(exported)).not.toContain(reporter!.id);
		expect(Object.keys(exported.reports[0]!).join()).not.toMatch(/reporter/i);
		await setMyFloor(app.db, scope, first!.id);
		expect((await exportGroup(app.db, scope))!.messages.map((m) => m.body)).toContain(
			'Noor aan de eerste'
		);
	});
});
