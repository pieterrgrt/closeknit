// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	BOARD_PAGE,
	claimUrgentMail,
	consumeLoginToken,
	createComment,
	createDb,
	createGroup,
	createInvite,
	createLoginToken,
	createPost,
	deleteComment,
	deletePost,
	deleteSubgroup,
	getMyUrgentMail,
	getPost,
	listPosts,
	listSubgroups,
	redeemInvite,
	removeMember,
	schema,
	setMyFloor,
	setMyUrgentMail,
	setPinned,
	updatePost,
	updateComment,
	withContext,
	type Database,
	type GroupScope
} from '../src/index.ts';
import { setupTestDatabase, type TestDatabase } from './setup.ts';

const { actors, comments, memberships, posts, users } = schema;

describe.skipIf(!process.env.TEST_DATABASE_URL)('notice board', () => {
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
		const { token } = await createLoginToken(app.db, `board-${++count}@example.eu`);
		return (await consumeLoginToken(app.db, token))!;
	}

	async function newGroup(requireApproval = false): Promise<GroupScope> {
		const userId = await newUser();
		const groupId = await createGroup(app.db, userId, {
			slug: `bord-${++count}`,
			name: `Bord ${count}`,
			type: 'building',
			requireApproval,
			floors: ['Begane grond', '1e verdieping']
		});
		return { groupId, userId };
	}

	/** Someone who used an invitation of this group. */
	async function join({ groupId, userId }: GroupScope, displayName: string): Promise<GroupScope> {
		const { token } = await createInvite(app.db, { groupId, userId }, { days: 7, maxUses: null });
		const member = await newUser();
		await redeemInvite(app.db, member, token, { displayName, unit: '12b', subgroupId: null });
		return { groupId, userId: member };
	}

	const note = (title: string, subgroupId: string | null = null) => ({
		title,
		body: 'Regel 1\nRegel 2',
		subgroupId
	});
	const titles = (list: { title: string }[]) => list.map((p) => p.title);

	it('shows what members write, newest first, with name and house number', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		await createPost(app.db, scope, note('Eerste'));
		const id = await createPost(app.db, noor, note('Tweede'));
		await createComment(app.db, scope, id, 'Dank je');

		const board = await listPosts(app.db, noor);
		expect(titles(board.posts)).toEqual(['Tweede', 'Eerste']);
		expect(board.next).toBeNull();
		expect(board.posts[0]).toMatchObject({
			author: { name: 'Noor', unit: '12b' },
			mine: true,
			body: 'Regel 1\nRegel 2',
			commentCount: 1
		});
		expect(board.posts[1]).toMatchObject({ mine: false, commentCount: 0 });

		const open = await getPost(app.db, scope, id);
		expect(open!.post.mine).toBe(false);
		expect(open!.comments).toMatchObject([{ body: 'Dank je', mine: true }]);
	});

	it('gives a user one actor, also when two messages come in at once', async () => {
		const scope = await newGroup();
		await Promise.all([1, 2, 3].map((n) => createPost(app.db, scope, note(`Tegelijk ${n}`))));
		const rows = await owner.db.select().from(actors).where(eq(actors.userId, scope.userId));
		expect(rows).toHaveLength(1);
	});

	it('filters by floor and keeps pinned messages on top', async () => {
		const scope = await newGroup();
		const [ground, first] = await listSubgroups(app.db, scope);
		await createPost(app.db, scope, note('Beneden', ground!.id));
		await createPost(app.db, scope, note('Boven', first!.id));
		const pinned = await createPost(app.db, scope, note('Huisregels'));
		expect(await setPinned(app.db, scope, pinned, true)).toBe(true);

		const board = await listPosts(app.db, scope, { subgroupId: ground!.id });
		expect(titles(board.pinned)).toEqual(['Huisregels']);
		expect(titles(board.posts)).toEqual(['Beneden']);
		expect(board.posts[0]!.subgroup).toBe('Begane grond');

		// Removing a floor keeps the message, for the whole group.
		await deleteSubgroup(app.db, scope, ground!.id);
		const all = await listPosts(app.db, scope);
		expect(all.posts.map((p) => [p.title, p.subgroup])).toEqual([
			['Boven', '1e verdieping'],
			['Beneden', null]
		]);
	});

	it('searches titles and text, keeps wildcards literal, and respects the floor', async () => {
		const scope = await newGroup();
		const [ground, first] = await listSubgroups(app.db, scope);
		const noor = await join(scope, 'Noor');
		await setMyFloor(app.db, noor, first!.id);
		await createPost(app.db, scope, note('Huisregels voor iedereen'));
		await createPost(app.db, noor, note('Ladder op de gang', first!.id));
		await createPost(app.db, scope, note('Kelderklus', ground!.id));
		await createPost(app.db, scope, {
			title: 'Korting',
			body: '50% op de stoep',
			subgroupId: null
		});
		await createPost(app.db, scope, { title: 'Korting 500', body: '', subgroupId: null });
		await createPost(app.db, scope, { title: 'Pad C:\\tmp', body: '', subgroupId: null });
		const search = async (who: GroupScope, q: string, options = {}) =>
			titles((await listPosts(app.db, who, { q, ...options })).posts);

		expect(await search(scope, 'huisregels')).toEqual(['Huisregels voor iedereen']);
		expect(await search(scope, 'ladder')).toEqual([]);
		expect(await search(scope, 'kelder')).toEqual([]);
		expect(await search(noor, 'ladder')).toEqual(['Ladder op de gang']);
		expect(await search(noor, 'op de gang')).toEqual(['Ladder op de gang']);
		expect(await search(noor, 'kelder')).toEqual([]);
		expect(await search(noor, 'ladder', { subgroupId: first!.id })).toEqual(['Ladder op de gang']);
		expect(await search(noor, 'ladder', { subgroupId: ground!.id })).toEqual([]);
		// Percent, underscore and backslash are what was typed, not wildcards.
		expect(await search(scope, '50%')).toEqual(['Korting']);
		expect(await search(scope, 'Korting 5_0')).toEqual([]);
		expect(await search(scope, 'Korting 5%0')).toEqual([]);
		expect(await search(scope, 'C:\\tmp')).toEqual(['Pad C:\\tmp']);

		// Another group sees nothing.
		expect(await listPosts(app.db, await newGroup(), { q: 'ladder' })).toEqual({
			pinned: [],
			posts: [],
			next: null
		});
	});

	it('pages through search results without doubles or gaps', async () => {
		const scope = await newGroup();
		// The author gets an actor when writing; without a post there is none to insert for.
		await createPost(app.db, scope, note('eerst'));
		await owner.db.execute(sql`insert into posts (group_id, author_actor_id, title, created_at)
			select ${scope.groupId}, a.id, 'Zoek ' || n, now() - interval '1 day'
			from actors a, generate_series(1, ${BOARD_PAGE + 1}::int) n where a.user_id = ${scope.userId}`);
		const page = await listPosts(app.db, scope, { q: 'zoek' });
		expect(page.posts).toHaveLength(BOARD_PAGE);
		expect(page.next).not.toBeNull();
		const next = await listPosts(app.db, scope, { q: 'zoek', before: page.next });
		expect(next.posts).toHaveLength(1);
		expect(next.next).toBeNull();
	});

	it('pages through the board without doubles or gaps', async () => {
		const scope = await newGroup();
		await createPost(app.db, scope, note('eerst'));
		// All at the same moment: the id breaks the tie.
		await owner.db.execute(sql`insert into posts (group_id, author_actor_id, title, created_at)
			select ${scope.groupId}, a.id, 'p' || n, now() - interval '1 day'
			from actors a, generate_series(1, ${BOARD_PAGE * 2}::int) n where a.user_id = ${scope.userId}`);
		const seen: string[] = [];
		let before: string | null = null;
		let pages = 0;
		do {
			const page = await listPosts(app.db, scope, { before });
			seen.push(...titles(page.posts));
			before = page.next;
			pages++;
		} while (before);
		expect(pages).toBe(3);
		expect(seen).toHaveLength(BOARD_PAGE * 2 + 1);
		expect(new Set(seen).size).toBe(seen.length);
	});

	it('lets authors delete their own, and nobody that of someone else without reasons', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		const sam = await join(scope, 'Sam');
		const post = await createPost(app.db, noor, note('Van Noor'));
		const reply = await createComment(app.db, noor, post, 'Nog iets');

		expect(await deletePost(app.db, sam, post)).toBe(false);
		expect(await deleteComment(app.db, sam, post, reply)).toBe(false);
		expect(await setPinned(app.db, noor, post, true)).toBe(false);
		expect(await deleteComment(app.db, noor, post, reply)).toBe(true);

		await createComment(app.db, sam, post, 'Reactie');
		expect(await deletePost(app.db, scope, post)).toBe(false);
		expect(await deletePost(app.db, noor, post)).toBe(true);
		const left = await owner.db.select().from(comments).where(eq(comments.postId, post));
		expect(left).toHaveLength(0);
	});

	it('lets only the author edit a message, keeps its floor, and marks it edited', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		const sam = await join(scope, 'Sam');
		const [ground] = await listSubgroups(app.db, scope);
		const id = await createPost(app.db, noor, note('Tikfout', ground!.id));
		await createComment(app.db, sam, id, 'Blijft staan');
		const change = { title: 'Tikfout hersteld', body: 'Nieuwe tekst' };

		expect((await getPost(app.db, noor, id))!.post.editedAt).toBeNull();
		expect(await updatePost(app.db, sam, id, change)).toBe(false);
		expect(await updatePost(app.db, scope, id, change)).toBe(false);
		expect(await updatePost(app.db, await newGroup(), id, change)).toBe(false);
		expect(await updatePost(app.db, noor, id, change)).toBe(true);
		const seen = (await getPost(app.db, sam, id))!;
		expect(seen.post).toMatchObject({
			title: 'Tikfout hersteld',
			body: 'Nieuwe tekst',
			subgroup: 'Begane grond',
			author: { name: 'Noor', unit: '12b' }
		});
		expect(seen.post.editedAt).toBeInstanceOf(Date);
		expect(seen.comments.map((c) => c.body)).toEqual(['Blijft staan']);

		// Saving the same text again does not move the moment of the last change.
		const when = seen.post.editedAt!.getTime();
		expect(await updatePost(app.db, noor, id, change)).toBe(true);
		expect((await getPost(app.db, noor, id))!.post.editedAt!.getTime()).toBe(when);

		await expect(
			updatePost(app.db, noor, id, { title: 'x'.repeat(121), body: '' })
		).rejects.toThrow();
	});

	it('lets only the author edit a reply, and marks it edited', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		const sam = await join(scope, 'Sam');
		const id = await createPost(app.db, scope, note('Bericht'));
		const reply = await createComment(app.db, noor, id, 'Tikfout');
		await owner.db
			.update(memberships)
			.set({ role: 'admin' })
			.where(eq(memberships.userId, sam.userId));

		expect((await getPost(app.db, noor, id))!.comments[0]!.editedAt).toBeNull();
		expect(await updateComment(app.db, sam, reply, 'Aangepast')).toBe(false);
		expect(await updateComment(app.db, scope, reply, 'Aangepast')).toBe(false);
		expect(await updateComment(app.db, await newGroup(), reply, 'Aangepast')).toBe(false);
		expect(await updateComment(app.db, noor, reply, 'Aangepast')).toBe(true);
		const seen = (await getPost(app.db, sam, id))!;
		expect(seen.comments).toMatchObject([{ body: 'Aangepast', mine: false }]);
		expect(seen.comments[0]!.editedAt).toBeInstanceOf(Date);

		// Saving the same text again does not move the moment of the last change.
		const when = seen.comments[0]!.editedAt!.getTime();
		expect(await updateComment(app.db, noor, reply, 'Aangepast')).toBe(true);
		expect((await getPost(app.db, noor, id))!.comments[0]!.editedAt!.getTime()).toBe(when);

		await expect(updateComment(app.db, noor, reply, 'x'.repeat(2001))).rejects.toThrow();
	});

	it('is closed to people outside the group and people who wait', async () => {
		const scope = await newGroup(true);
		const post = await createPost(app.db, scope, note('Binnen'));
		const waiting = await join(scope, 'Wacht');
		const outsider = { groupId: scope.groupId, userId: await newUser() };
		for (const other of [waiting, outsider]) {
			expect((await listPosts(app.db, other)).posts).toEqual([]);
			expect(await getPost(app.db, other, post)).toBeNull();
			await expect(createPost(app.db, other, note('Buiten'))).rejects.toThrow();
			await expect(createComment(app.db, other, post, 'Buiten')).rejects.toThrow();
			expect(await deletePost(app.db, other, post)).toBe(false);
		}
	});

	it('keeps groups apart', async () => {
		const one = await newGroup();
		const two = await newGroup();
		const post = await createPost(app.db, one, note('Van één'));
		const [floor] = await listSubgroups(app.db, one);
		expect(await getPost(app.db, two, post)).toBeNull();
		expect((await listPosts(app.db, two)).posts).toEqual([]);
		await expect(createComment(app.db, two, post, 'Van twee')).rejects.toThrow();
		await expect(createPost(app.db, two, note('Verkeerd', floor!.id))).rejects.toThrow();
		expect(await deletePost(app.db, two, post)).toBe(false);
	});

	it('does not let anyone write as somebody else, pin while posting, or rewrite', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		const post = await createPost(app.db, scope, note('Van de eigenaar'));
		const [row] = await owner.db.select().from(posts).where(eq(posts.id, post));
		const values = { groupId: scope.groupId, authorActorId: row!.authorActorId, title: 'Vals' };
		await expect(
			withContext(app.db, noor, (tx) => tx.insert(posts).values(values))
		).rejects.toThrow();
		await expect(
			withContext(app.db, scope, (tx) => tx.insert(posts).values({ ...values, pinned: true }))
		).rejects.toThrow();
		await expect(
			withContext(app.db, scope, (tx) => tx.update(posts).set({ title: 'Anders' }))
		).rejects.toThrow();
		await expect(
			withContext(app.db, noor, (tx) => tx.insert(actors).values({ userId: scope.userId }))
		).rejects.toThrow();
	});

	it('hands out the addresses for an urgent message once, to its author, without their own', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		const sam = await join(scope, 'Sam');
		const email = async ({ userId }: GroupScope) =>
			(await owner.db.select().from(users).where(eq(users.id, userId)))[0]!.email;
		const id = await createPost(app.db, noor, { ...note('Lekkage'), urgent: true });
		expect((await getPost(app.db, sam, id))!.post.urgent).toBe(true);

		// Nobody but the author, not even the owner of the group.
		expect(await claimUrgentMail(app.db, scope, id)).toEqual([]);
		expect(await claimUrgentMail(app.db, sam, id)).toEqual([]);
		expect(await claimUrgentMail(app.db, noor, id)).toEqual(
			[await email(scope), await email(sam)].sort()
		);
		expect(await claimUrgentMail(app.db, noor, id)).toEqual([]);

		// Not for a message that is not urgent, and it cannot become so.
		const plain = await createPost(app.db, noor, note('Gewoon'));
		expect(await claimUrgentMail(app.db, noor, plain)).toEqual([]);
		for (const values of [{ urgent: true }, { urgentMailedAt: null }]) {
			await expect(
				withContext(app.db, scope, (tx) => tx.update(posts).set(values))
			).rejects.toThrow();
		}
	});

	it('mails an urgent message for a floor only to that floor', async () => {
		const scope = await newGroup();
		const [ground, first] = await listSubgroups(app.db, scope);
		const noor = await join(scope, 'Noor');
		const sam = await join(scope, 'Sam');
		await setMyFloor(app.db, noor, ground!.id);
		await setMyFloor(app.db, sam, first!.id);
		const id = await createPost(app.db, scope, { ...note('Stroom', ground!.id), urgent: true });
		const [row] = await owner.db.select().from(users).where(eq(users.id, noor.userId));
		expect(await claimUrgentMail(app.db, scope, id)).toEqual([row!.email]);
	});

	it('leaves out members who turned urgent mail off, and only they change it', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		const sam = await join(scope, 'Sam');
		const email = async ({ userId }: GroupScope) =>
			(await owner.db.select().from(users).where(eq(users.id, userId)))[0]!.email;
		expect(await getMyUrgentMail(app.db, noor)).toBe(true);
		expect(await getMyUrgentMail(app.db, sam)).toBe(true);

		expect(await setMyUrgentMail(app.db, noor, false)).toBe(true);
		expect(await getMyUrgentMail(app.db, noor)).toBe(false);
		expect(await getMyUrgentMail(app.db, sam)).toBe(true);

		// The app role cannot change the column directly, and nobody waiting can.
		await expect(
			withContext(app.db, scope, (tx) =>
				tx.update(memberships).set({ urgentMail: false }).where(eq(memberships.userId, sam.userId))
			)
		).rejects.toThrow();
		const waitingGroup = await newGroup(true);
		const waiting = await join(waitingGroup, 'Wacht');
		expect(await setMyUrgentMail(app.db, waiting, false)).toBe(false);
		expect(await getMyUrgentMail(app.db, waiting)).toBe(true);

		const first = await createPost(app.db, scope, { ...note('Lekkage'), urgent: true });
		expect(await claimUrgentMail(app.db, scope, first)).toEqual([await email(sam)]);

		await setMyUrgentMail(app.db, noor, true);
		await setMyUrgentMail(app.db, sam, false);
		const second = await createPost(app.db, scope, { ...note('Gaslucht'), urgent: true });
		expect(await claimUrgentMail(app.db, scope, second)).toEqual([await email(noor)]);
	});

	it('gives no addresses to or of people who wait, left, or are in another group', async () => {
		const scope = await newGroup(true);
		await join(scope, 'Wacht');
		const id = await createPost(app.db, scope, { ...note('Dringend'), urgent: true });
		// The same person, asking from another group of theirs.
		const elsewhere = await createGroup(app.db, scope.userId, {
			slug: `elders-${++count}`,
			name: 'Elders',
			type: 'building',
			requireApproval: false,
			floors: []
		});
		const there = { groupId: elsewhere, userId: scope.userId };
		await join(there, 'Kim');
		expect(await claimUrgentMail(app.db, there, id)).toEqual([]);
		// Someone waiting is not a member yet.
		expect(await claimUrgentMail(app.db, scope, id)).toEqual([]);

		const open = await newGroup();
		const noor = await join(open, 'Noor');
		const left = await createPost(app.db, noor, { ...note('Weg'), urgent: true });
		await removeMember(app.db, noor, noor.userId);
		expect(await claimUrgentMail(app.db, noor, left)).toEqual([]);
	});

	it('gives names only of people who wrote in this group', async () => {
		const scope = await newGroup();
		const other = await newGroup();
		const noor = await join(scope, 'Noor');
		await createPost(app.db, noor, note('Van Noor'));
		const [actor] = await owner.db.select().from(actors).where(eq(actors.userId, noor.userId));
		const names = (who: GroupScope) =>
			withContext(app.db, who, (tx) =>
				tx.execute(sql`select * from app.author_names(array[${actor!.id}]::uuid[])`)
			);
		expect(await names(scope)).toHaveLength(1);
		expect(await names(other)).toHaveLength(0);

		// After leaving, the name stays with the message and the house number goes.
		await removeMember(app.db, noor, noor.userId);
		expect(await names(noor)).toHaveLength(0);
		expect((await listPosts(app.db, scope)).posts[0]!.author).toEqual({ name: 'Noor', unit: null });
	});
});
