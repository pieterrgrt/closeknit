// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	claimOverdueReports,
	consumeLoginToken,
	createDb,
	createEvent,
	createGroup,
	createInvite,
	createItem,
	createLoginToken,
	createPost,
	createReport,
	decideNotice,
	decideOverdueReport,
	decideReport,
	deletePost,
	getPost,
	isOperator,
	listMyRemovals,
	listOpenNotices,
	listOverdueReports,
	purgeExpired,
	redeemInvite,
	schema,
	submitNotice,
	type Database,
	type GroupScope,
	type NewNotice
} from '../src/index.ts';
import { setupTestDatabase, type TestDatabase } from './setup.ts';

const { events, items, notices, operators, reports } = schema;

describe.skipIf(!process.env.TEST_DATABASE_URL)('notices', () => {
	let testDb: TestDatabase;
	let owner: Database;
	let app: Database;
	let operator: string;
	let count = 0;

	beforeAll(async () => {
		testDb = await setupTestDatabase();
		owner = createDb(testDb.ownerUrl, { max: 1 });
		app = createDb(testDb.appUrl, { max: 4 });
		operator = await newUser();
		await owner.db.insert(operators).values({ userId: operator });
	});

	afterAll(async () => {
		await app?.close();
		await owner?.close();
		await testDb?.drop();
	});

	async function newUser(): Promise<string> {
		const { token } = await createLoginToken(app.db, `notice-${++count}@example.eu`);
		return (await consumeLoginToken(app.db, token))!;
	}

	/** A group with an owner and Noor, a member. */
	async function newGroup(): Promise<{ slug: string; olga: GroupScope; noor: GroupScope }> {
		const slug = `hof-${++count}`;
		const userId = await newUser();
		const groupId = await createGroup(app.db, userId, {
			slug,
			name: slug,
			type: 'building',
			requireApproval: false,
			floors: []
		});
		const olga = { groupId, userId };
		const { token } = await createInvite(app.db, olga, { days: 7, maxUses: null });
		const noor = { groupId, userId: await newUser() };
		await redeemInvite(app.db, noor.userId, token, {
			displayName: 'Noor',
			unit: '3',
			subgroupId: null
		});
		return { slug, olga, noor };
	}

	const notice = (subject: NewNotice['subject'], extra: Partial<NewNotice> = {}): NewNotice => ({
		location: 'https://hof.pantoffel.app/',
		reason: 'illegal',
		explanation: 'Dit mag niet',
		name: 'Ada',
		email: 'ada@example.org',
		lang: 'nl',
		subject,
		...extra
	});
	const post = { title: 'Te koop', body: 'Tekst', subgroupId: null };
	const age = (id: string, days: number) =>
		owner.db
			.update(reports)
			.set({ createdAt: sql`now() - make_interval(days => ${days})` })
			.where(eq(reports.id, id));

	it('takes a notice from anyone; only an operator reads and decides', async () => {
		const { slug, olga, noor } = await newGroup();
		const id = await createPost(app.db, noor, post);
		const sent = await submitNotice(app.db, notice({ slug, kind: 'post', id }));

		expect(await isOperator(app.db, operator)).toBe(true);
		expect((await listOpenNotices(app.db, operator)).find((n) => n.id === sent)).toMatchObject({
			name: 'Ada',
			email: 'ada@example.org',
			groupName: slug,
			kind: 'post',
			text: 'Te koop\n\nTekst'
		});

		for (const { userId } of [olga, noor]) {
			expect(await isOperator(app.db, userId)).toBe(false);
			expect(await listOpenNotices(app.db, userId)).toEqual([]);
			expect(await decideNotice(app.db, userId, sent, 'removed', 'Nee')).toBeNull();
		}
		expect(await getPost(app.db, olga, id)).not.toBeNull();
		// Not past the functions either.
		for (const query of [
			sql`select * from notices`,
			sql`select * from operators`,
			sql`insert into operators (user_id) values (${noor.userId})`,
			sql`select app.settle_report(${id}::uuid, 'removed', 'x', true)`
		])
			await expect(app.db.execute(query)).rejects.toMatchObject({ cause: { code: '42501' } });
	});

	it('removes what the notice is about, closes its reports and tells the writer once', async () => {
		const { slug, olga, noor } = await newGroup();
		const id = await createPost(app.db, noor, post);
		await createReport(app.db, olga, { postId: id, commentId: null }, 'illegal', '');
		const sent = await submitNotice(app.db, notice({ slug, kind: 'post', id }, { lang: 'en' }));

		expect(await decideNotice(app.db, operator, sent, 'removed', 'Oplichting')).toEqual({
			email: 'ada@example.org',
			lang: 'en',
			deleted: true
		});
		expect(await decideNotice(app.db, operator, sent, 'kept', 'Toch niet')).toBeNull();
		expect(await getPost(app.db, olga, id)).toBeNull();
		const removals = await listMyRemovals(app.db, noor);
		expect(removals).toMatchObject([
			{ kind: 'post', decisionReason: 'Oplichting', byOperator: true }
		]);
		expect(await listMyRemovals(app.db, olga)).toEqual([]);
	});

	it('does not say that Pantoffel deleted what was gone already', async () => {
		const { slug, noor } = await newGroup();
		const id = await createPost(app.db, noor, post);
		const sent = await submitNotice(app.db, notice({ slug, kind: 'post', id }));
		await deletePost(app.db, noor, id);
		expect(await decideNotice(app.db, operator, sent, 'removed', 'Weg')).toMatchObject({
			deleted: false
		});
		expect(await listMyRemovals(app.db, noor)).toEqual([]);
	});

	it('removes activities and things, and leaves them when the notice is turned down', async () => {
		const { slug, noor } = await newGroup();
		const event = await createEvent(app.db, noor, {
			title: 'Borrel',
			description: '',
			location: 'Tuin',
			startsAt: new Date(Date.now() + 86_400_000),
			endsAt: null,
			subgroupId: null,
			capacity: null
		});
		const item = await createItem(app.db, noor, { kind: 'give', title: 'Stoel', description: '' });
		const about = (kind: 'event' | 'item', id: string) =>
			submitNotice(app.db, notice({ slug, kind, id }));

		await decideNotice(app.db, operator, await about('item', item), 'kept', 'Mag');
		expect(await owner.db.select().from(items).where(eq(items.id, item))).toHaveLength(1);
		await decideNotice(app.db, operator, await about('item', item), 'removed', 'Mag niet');
		await decideNotice(app.db, operator, await about('event', event), 'removed', 'Mag niet');
		expect(await owner.db.select().from(items).where(eq(items.id, item))).toHaveLength(0);
		expect(await owner.db.select().from(events).where(eq(events.id, event))).toHaveLength(0);
		expect((await listMyRemovals(app.db, noor)).map((r) => r.kind).sort()).toEqual([
			'event',
			'item'
		]);
	});

	it('does not take the id of one group with the address of another', async () => {
		const [here, there] = [await newGroup(), await newGroup()];
		const id = await createPost(app.db, there.noor, post);
		const sent = await submitNotice(app.db, notice({ slug: here.slug, kind: 'post', id }));
		const seen = (await listOpenNotices(app.db, operator)).find((n) => n.id === sent);
		expect(seen).toMatchObject({ groupName: here.slug, kind: null, text: null });
		await decideNotice(app.db, operator, sent, 'removed', 'Weg');
		expect(await getPost(app.db, there.olga, id)).not.toBeNull();
	});

	it('keeps the language of the notice for the decision, and only the ones we have', async () => {
		for (const lang of ['de', 'fr', 'es', 'it'] as const) {
			const sent = await submitNotice(app.db, notice(null, { lang }));
			expect(await decideNotice(app.db, operator, sent, 'kept', 'Reden')).toMatchObject({ lang });
		}
		const unknown = notice(null, { lang: 'ja' as NewNotice['lang'] });
		await expect(submitNotice(app.db, unknown)).rejects.toMatchObject({ cause: { code: '23514' } });
	});

	it('needs a name and address, except for sexual abuse of children', async () => {
		const nobody = { name: null, email: null };
		await expect(submitNotice(app.db, notice(null, nobody))).rejects.toMatchObject({
			cause: { code: '23514' }
		});
		const sent = await submitNotice(app.db, notice(null, { ...nobody, reason: 'child_abuse' }));
		expect(await decideNotice(app.db, operator, sent, 'kept', 'Niets gevonden')).toEqual({
			email: null,
			lang: 'nl',
			deleted: false
		});
	});

	it('passes a report on to an operator after seven days, not before', async () => {
		const { olga, noor } = await newGroup();
		const report = async () => {
			const postId = await createPost(app.db, noor, post);
			const id = await createReport(app.db, olga, { postId, commentId: null }, 'spam', '');
			return { postId, id };
		};
		const [late, fresh] = [await report(), await report()];
		await age(late.id, 7);
		await age(fresh.id, 6);

		expect((await listOverdueReports(app.db, operator)).map((r) => r.id)).toEqual([late.id]);
		expect(await listOverdueReports(app.db, olga.userId)).toEqual([]);
		expect(await claimOverdueReports(app.db)).toBe(1);
		expect(await claimOverdueReports(app.db)).toBe(0);

		const decide = (user: string, id: string) =>
			decideOverdueReport(app.db, user, id, 'removed', 'Reclame');
		expect(await decide(olga.userId, late.id)).toBe(false);
		expect(await decide(operator, fresh.id)).toBe(false);
		expect(await decide(operator, late.id)).toBe(true);
		expect(await decide(operator, late.id)).toBe(false);
		expect(await getPost(app.db, olga, late.postId)).toBeNull();
		expect(await listMyRemovals(app.db, noor)).toMatchObject([{ byOperator: true }]);

		// The group still decides on its own; an operator has no say through that way.
		const asOperator = { groupId: olga.groupId, userId: operator };
		expect(await decideReport(app.db, asOperator, fresh.id, 'kept', 'x')).toBe(false);
		expect(await decideReport(app.db, olga, fresh.id, 'kept', 'Mag')).toBe(true);
	});

	it('deletes notices six months after the decision, never open ones', async () => {
		await owner.db.delete(notices);
		const [old, open] = [
			await submitNotice(app.db, notice(null)),
			await submitNotice(app.db, notice(null))
		];
		await decideNotice(app.db, operator, old, 'kept', 'Mag');
		await owner.db
			.update(notices)
			.set({ decidedAt: sql`now() - interval '6 months'` })
			.where(eq(notices.id, old));
		expect((await purgeExpired(app.db)).reports).toBe(1);
		expect((await owner.db.select({ id: notices.id }).from(notices)).map((n) => n.id)).toEqual([
			open
		]);
	});
});
