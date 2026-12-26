// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	claimReportMail,
	consumeLoginToken,
	createComment,
	createDb,
	createGroup,
	createInvite,
	createLoginToken,
	createMessageReport,
	createPost,
	createReport,
	decideReport,
	deletePost,
	getPost,
	listMessages,
	listMyRemovals,
	listMyReports,
	listOpenReports,
	listSubgroups,
	redeemInvite,
	removeWithReason,
	schema,
	sendMessage,
	setMyFloor,
	withContext,
	type Database,
	type GroupScope
} from '../src/index.ts';
import { setupTestDatabase, type TestDatabase } from './setup.ts';

const { reports, users } = schema;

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
			floors: ['Begane grond', '1e verdieping']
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

	it('takes a report about a floor chat only from that floor, and shows admins that message alone', async () => {
		const scope = await newGroup();
		const [ground, first] = await listSubgroups(app.db, scope);
		const noor = await join(scope, 'Noor');
		const sam = await join(scope, 'Sam');
		const kim = await join(scope, 'Kim');
		await setMyFloor(app.db, noor, ground!.id);
		await setMyFloor(app.db, sam, ground!.id);
		await setMyFloor(app.db, kim, first!.id);
		const said = await sendMessage(app.db, noor, ground!.id, 'Rot op');
		await sendMessage(app.db, noor, ground!.id, 'Iets anders');

		// Another floor, the owner included, and another group: as if it is not there.
		const elsewhere = await newGroup();
		for (const other of [kim, scope, elsewhere]) {
			await expect(createMessageReport(app.db, other, said, 'spam', '')).rejects.toMatchObject({
				cause: { code: 'P0002' }
			});
		}
		await expect(createMessageReport(app.db, noor, said, 'spam', '')).rejects.toMatchObject({
			cause: { code: '22023' }
		});

		const id = await createMessageReport(app.db, sam, said, 'harassment', 'Scheldt');
		expect(await createMessageReport(app.db, sam, said, 'other', '')).toBe(id);
		expect(await listOpenReports(app.db, scope)).toMatchObject([
			{ id, kind: 'message', reason: 'harassment', text: 'Rot op', postId: null }
		]);
		// The rest of that chat stays closed to the owner, and the text to members.
		expect((await listMessages(app.db, scope, ground!.id)).messages).toEqual([]);
		for (const other of [noor, sam, kim, elsewhere]) {
			const seen = await withContext(app.db, other, (tx) =>
				tx.execute(sql`select * from app.reported_messages()`)
			);
			expect(seen).toHaveLength(0);
		}

		expect(await decideReport(app.db, kim, id, 'removed', 'Weg')).toBe(false);
		expect(await decideReport(app.db, scope, id, 'removed', 'Beledigend.')).toBe(true);
		const left = await listMessages(app.db, noor, ground!.id);
		expect(left.messages.map((m) => m.body)).toEqual(['Iets anders']);
		expect(await listMyReports(app.db, sam)).toMatchObject([
			{ kind: 'message', status: 'removed', decisionReason: 'Beledigend.' }
		]);
		expect(await listMyRemovals(app.db, noor)).toMatchObject([
			{ kind: 'message', decisionReason: 'Beledigend.' }
		]);
	});

	it('gives one decision to every open report about the same chat message, and to no other', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		const sam = await join(scope, 'Sam');
		const said = await sendMessage(app.db, noor, null, 'Een');
		const other = await sendMessage(app.db, noor, null, 'Twee');
		const id = await createMessageReport(app.db, sam, said, 'spam', '');
		await createMessageReport(app.db, scope, said, 'other', '');
		const open = await createMessageReport(app.db, sam, other, 'spam', '');
		expect(await decideReport(app.db, scope, id, 'kept', 'Mag.')).toBe(true);
		expect((await listOpenReports(app.db, scope)).map((r) => r.id)).toEqual([open]);
		expect((await listMessages(app.db, noor, null)).messages).toHaveLength(2);
	});

	it('hands out the addresses of owners and admins once, to who reported', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		const sam = await join(scope, 'Sam');
		await join(scope, 'Kim');
		await makeAdmin(sam);
		const post = await createPost(app.db, noor, note('Te koop'));
		const email = async ({ userId }: GroupScope) =>
			(await owner.db.select().from(users).where(eq(users.id, userId)))[0]!.email;

		// An admin reports: only the owner is told.
		const mine = await createReport(app.db, sam, { postId: post, commentId: null }, 'spam', '');
		const elsewhere = await newGroup();
		for (const other of [noor, scope, elsewhere, { ...elsewhere, userId: sam.userId }]) {
			expect(await claimReportMail(app.db, other, mine)).toEqual([]);
		}
		expect(await claimReportMail(app.db, sam, mine)).toEqual([await email(scope)]);
		expect(await claimReportMail(app.db, sam, mine)).toEqual([]);
	});

	it('lets an owner or admin delete without a report, with reasons the writer sees', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		const sam = await join(scope, 'Sam');
		const kim = await join(scope, 'Kim');
		await makeAdmin(sam);
		const post = await createPost(app.db, noor, note('Te koop'));
		const reply = await createComment(app.db, noor, post, 'Bel me');
		const message = await sendMessage(app.db, noor, null, 'Koop dan');

		// Not without reasons, not by a member, and not one's own.
		for (const reason of ['', 'x'.repeat(2001)]) {
			await expect(removeWithReason(app.db, scope, 'post', post, reason)).rejects.toThrow();
		}
		expect(await removeWithReason(app.db, kim, 'post', post, 'Weg')).toBe(false);
		expect(await removeWithReason(app.db, noor, 'post', post, 'Weg')).toBe(false);
		const own = await createPost(app.db, scope, note('Van de eigenaar'));
		expect(await removeWithReason(app.db, scope, 'post', own, 'Weg')).toBe(false);
		// Nor from another group.
		expect(await removeWithReason(app.db, await newGroup(), 'post', post, 'Weg')).toBe(false);
		expect(await listMyRemovals(app.db, noor)).toEqual([]);

		expect(await removeWithReason(app.db, sam, 'comment', reply, 'Geen nummers')).toBe(true);
		expect(await removeWithReason(app.db, scope, 'message', message, 'Geen reclame')).toBe(true);
		expect(await removeWithReason(app.db, scope, 'post', post, 'Reclame')).toBe(true);
		expect(await removeWithReason(app.db, scope, 'post', post, 'Reclame')).toBe(false);
		expect(await getPost(app.db, noor, post)).toBeNull();
		expect((await listMessages(app.db, noor, null)).messages).toEqual([]);

		expect(await listMyRemovals(app.db, noor)).toMatchObject([
			{ kind: 'post', reason: null, decisionReason: 'Reclame', byOperator: false },
			{ kind: 'message', reason: null, decisionReason: 'Geen reclame' },
			{ kind: 'comment', reason: null, decisionReason: 'Geen nummers' }
		]);
		for (const other of [scope, sam, kim, { ...(await newGroup()), userId: noor.userId }]) {
			expect(await listMyRemovals(app.db, other)).toEqual([]);
		}
	});

	it('closes the open reports about it, and tells the writer once', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		const sam = await join(scope, 'Sam');
		const post = await createPost(app.db, noor, note('Te koop'));
		const reply = await createComment(app.db, sam, post, 'Oplichter');
		await createReport(app.db, sam, { postId: post, commentId: null }, 'spam', '');
		await createReport(app.db, noor, { postId: post, commentId: reply }, 'harassment', '');

		expect(await removeWithReason(app.db, scope, 'post', post, 'Reclame')).toBe(true);
		expect(await listOpenReports(app.db, scope)).toEqual([]);
		for (const reporter of [sam, noor]) {
			expect(await listMyReports(app.db, reporter)).toMatchObject([
				{ status: 'removed', decisionReason: 'Reclame' }
			]);
		}
		expect(await listMyRemovals(app.db, noor)).toMatchObject([{ kind: 'post', reason: 'spam' }]);
		expect(await listMyRemovals(app.db, sam)).toMatchObject([
			{ kind: 'comment', reason: 'harassment' }
		]);

		// Only a reply was reported: then the writer of the message still gets reasons.
		const second = await createPost(app.db, noor, note('Nog eens'));
		const under = await createComment(app.db, sam, second, 'Weer jij');
		await createReport(app.db, noor, { postId: second, commentId: under }, 'harassment', '');
		expect(await removeWithReason(app.db, scope, 'post', second, 'Weer reclame')).toBe(true);
		expect((await listMyRemovals(app.db, noor))[0]).toMatchObject({
			kind: 'post',
			reason: null,
			decisionReason: 'Weer reclame'
		});
	});

	it('does not let an admin delete in the chat of a floor they are not on', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		const floor = (await listSubgroups(app.db, scope))[0]!.id;
		await setMyFloor(app.db, noor, floor);
		const message = await sendMessage(app.db, noor, floor, 'Op de gang');
		expect(await removeWithReason(app.db, scope, 'message', message, 'Weg')).toBe(false);
		await setMyFloor(app.db, scope, floor);
		expect(await removeWithReason(app.db, scope, 'message', message, 'Weg')).toBe(true);
	});

	it('gives the app role no way to read or write removals itself', async () => {
		const scope = await newGroup();
		const { removals } = schema;
		await expect(withContext(app.db, scope, (tx) => tx.select().from(removals))).rejects.toThrow();
		await expect(withContext(app.db, scope, (tx) => tx.delete(removals))).rejects.toThrow();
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
