// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	consumeLoginToken,
	createComment,
	createDb,
	createGroup,
	createInvite,
	createLoginToken,
	createPost,
	createReport,
	decideReport,
	deletePost,
	getPost,
	listMyRemovals,
	listMyReports,
	listOpenReports,
	redeemInvite,
	schema,
	withContext,
	type Database,
	type GroupScope
} from '../src/index.ts';
import { setupTestDatabase, type TestDatabase } from './setup.ts';

const { reports } = schema;

describe.skipIf(!process.env.TEST_DATABASE_URL)('reports', () => {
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

	async function newUser(): Promise<string> {
		const { token } = await createLoginToken(app.db, `report-${++count}@example.eu`);
		return (await consumeLoginToken(app.db, token))!;
	}

	async function newGroup(requireApproval = false): Promise<GroupScope> {
		const userId = await newUser();
		const groupId = await createGroup(app.db, userId, {
			slug: `meld-${++count}`,
			name: `Meld ${count}`,
			type: 'building',
			requireApproval,
			floors: []
		});
		return { groupId, userId };
	}

	async function join({ groupId, userId }: GroupScope, displayName: string): Promise<GroupScope> {
		const { token } = await createInvite(app.db, { groupId, userId }, { days: 7, maxUses: null });
		const member = await newUser();
		await redeemInvite(app.db, member, token, { displayName, unit: '3', subgroupId: null });
		return { groupId, userId: member };
	}

	async function makeAdmin({ groupId, userId }: GroupScope) {
		await owner.db.execute(
			sql`update memberships set role = 'admin' where group_id = ${groupId} and user_id = ${userId}`
		);
	}

	const note = (title: string) => ({ title, body: 'Tekst', subgroupId: null });

	it('lets a member report, shows it to admins without who reported it, and to the reporter', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		const sam = await join(scope, 'Sam');
		const post = await createPost(app.db, noor, note('Te koop'));
		const reply = await createComment(app.db, noor, post, 'Bel me');

		const id = await createReport(
			app.db,
			sam,
			{ postId: post, commentId: null },
			'spam',
			'Reclame'
		);
		// Twice while open: the same report.
		expect(await createReport(app.db, sam, { postId: post, commentId: null }, 'other', '')).toBe(
			id
		);
		await createReport(app.db, sam, { postId: post, commentId: reply }, 'harassment', '');

		const open = await listOpenReports(app.db, scope);
		expect(open).toMatchObject([
			{ id, kind: 'post', reason: 'spam', explanation: 'Reclame', text: 'Te koop\n\nTekst' },
			{ kind: 'comment', reason: 'harassment', text: 'Bel me', postId: post }
		]);
		expect(Object.keys(open[0]!)).not.toContain('reporterActorId');

		// A member who is not an admin sees no open reports, and only their own.
		expect(await listOpenReports(app.db, noor)).toEqual([]);
		expect(await listMyReports(app.db, noor)).toEqual([]);
		expect((await listMyReports(app.db, sam)).map((r) => r.status)).toEqual(['open', 'open']);
	});

	it('does not let members report their own, or outsiders and people who wait report at all', async () => {
		const scope = await newGroup(true);
		const post = await createPost(app.db, scope, note('Binnen'));
		const subject = { postId: post, commentId: null };
		await expect(createReport(app.db, scope, subject, 'spam', '')).rejects.toThrow();
		const waiting = await join(scope, 'Wacht');
		const outsider = { groupId: scope.groupId, userId: await newUser() };
		for (const other of [waiting, outsider]) {
			await expect(createReport(app.db, other, subject, 'spam', '')).rejects.toThrow();
		}
		const elsewhere = await newGroup();
		await expect(createReport(app.db, elsewhere, subject, 'spam', '')).rejects.toThrow();
		const written = await owner.db.select().from(reports).where(eq(reports.postId, post));
		expect(written).toEqual([]);
	});

	it('removes for good on a decision, closes the other reports, and tells the author why', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		const sam = await join(scope, 'Sam');
		const kim = await join(scope, 'Kim');
		const post = await createPost(app.db, noor, note('Scheldpartij'));
		const reply = await createComment(app.db, kim, post, 'Eens');
		const first = await createReport(
			app.db,
			sam,
			{ postId: post, commentId: null },
			'harassment',
			''
		);
		await createReport(app.db, kim, { postId: post, commentId: null }, 'illegal', '');
		await createReport(app.db, sam, { postId: post, commentId: reply }, 'other', '');

		// Members cannot decide; nor with an empty reason.
		expect(await decideReport(app.db, sam, first, 'removed', 'Weg')).toBe(false);
		await expect(decideReport(app.db, scope, first, 'removed', '')).rejects.toThrow();

		expect(await decideReport(app.db, scope, first, 'removed', 'Beledigend voor een buur.')).toBe(
			true
		);
		expect(await getPost(app.db, scope, post)).toBeNull();
		expect(await listOpenReports(app.db, scope)).toEqual([]);
		expect(await decideReport(app.db, scope, first, 'kept', 'Toch niet')).toBe(false);

		expect(await listMyReports(app.db, kim)).toMatchObject([
			{ status: 'removed', decisionReason: 'Beledigend voor een buur.', postId: null }
		]);
		expect(await listMyRemovals(app.db, noor)).toMatchObject([
			{ kind: 'post', reason: 'harassment', decisionReason: 'Beledigend voor een buur.' },
			{ kind: 'post', reason: 'illegal', decisionReason: 'Beledigend voor een buur.' }
		]);
		// Kim's reply went with the message.
		expect(await listMyRemovals(app.db, kim)).toMatchObject([{ kind: 'comment' }]);
		expect(await listMyRemovals(app.db, sam)).toEqual([]);

		// No copy of the text stays behind.
		const rows = await owner.db.select().from(reports).where(eq(reports.groupId, scope.groupId));
		expect(rows.every((r) => r.postId === null && r.commentId === null)).toBe(true);
	});

	it('keeps a reply on a decision to keep it, decided by an admin', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		const sam = await join(scope, 'Sam');
		await makeAdmin(sam);
		const post = await createPost(app.db, scope, note('Vergadering'));
		const reply = await createComment(app.db, noor, post, 'Ik kom niet');
		const id = await createReport(
			app.db,
			scope,
			{ postId: post, commentId: reply },
			'other',
			'Onaardig'
		);

		expect(await decideReport(app.db, sam, id, 'kept', 'Gewoon een mening.')).toBe(true);
		expect((await getPost(app.db, scope, post))!.comments).toHaveLength(1);
		expect(await listMyReports(app.db, scope)).toMatchObject([
			{ status: 'kept', decisionReason: 'Gewoon een mening.', postTitle: 'Vergadering' }
		]);
		expect(await listMyRemovals(app.db, noor)).toEqual([]);
	});

	it('keeps groups apart and gives the app role no way to write reports itself', async () => {
		const one = await newGroup();
		const noor = await join(one, 'Noor');
		const post = await createPost(app.db, noor, note('Hier'));
		const id = await createReport(app.db, one, { postId: post, commentId: null }, 'spam', '');
		const two = await newGroup();
		expect(await listOpenReports(app.db, two)).toEqual([]);
		expect(await decideReport(app.db, two, id, 'removed', 'Weg')).toBe(false);

		await expect(
			withContext(app.db, one, (tx) =>
				tx.update(reports).set({ status: 'kept' }).where(eq(reports.id, id))
			)
		).rejects.toThrow();
		await expect(
			withContext(app.db, one, (tx) => tx.delete(reports).where(eq(reports.id, id)))
		).rejects.toThrow();
		// Not even the owner can read who reported.
		await expect(
			withContext(app.db, one, (tx) => tx.select({ who: reports.reporterActorId }).from(reports))
		).rejects.toThrow();

		// A message the author deleted keeps its open report, without text.
		expect(await deletePost(app.db, noor, post)).toBe(true);
		expect(await listOpenReports(app.db, one)).toMatchObject([{ id, text: null, postId: null }]);
	});
});
