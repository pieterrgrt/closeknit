// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	CHAT_PAGE,
	consumeLoginToken,
	createDb,
	createGroup,
	createInvite,
	createLoginToken,
	deleteMessage,
	deleteSubgroup,
	listMessages,
	listSubgroups,
	redeemInvite,
	schema,
	searchMessages,
	sendMessage,
	setMyFloor,
	updateMessage,
	withContext,
	type Database,
	type GroupScope
} from '../src/index.ts';
import { setupTestDatabase, type TestDatabase } from './setup.ts';

const { memberships, messages } = schema;

describe.skipIf(!process.env.TEST_DATABASE_URL)('chat', () => {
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
		const { token } = await createLoginToken(app.db, `chat-${++count}@example.eu`);
		return (await consumeLoginToken(app.db, token))!;
	}

	async function newGroup(requireApproval = false): Promise<GroupScope> {
		const userId = await newUser();
		const groupId = await createGroup(app.db, userId, {
			slug: `chat-${++count}`,
			name: `Chat ${count}`,
			type: 'building',
			requireApproval,
			floors: ['Begane grond', '1e verdieping']
		});
		return { groupId, userId };
	}

	async function join(
		{ groupId, userId }: GroupScope,
		displayName: string,
		subgroupId: string | null = null
	): Promise<GroupScope> {
		const { token } = await createInvite(app.db, { groupId, userId }, { days: 7, maxUses: null });
		const member = await newUser();
		await redeemInvite(app.db, member, token, { displayName, unit: '4a', subgroupId });
		return { groupId, userId: member };
	}

	async function floors(scope: GroupScope): Promise<[string, string]> {
		const [ground, first] = await listSubgroups(app.db, scope);
		return [ground!.id, first!.id];
	}

	it('shows the group chat to every member, oldest first, with names', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		await sendMessage(app.db, scope, null, 'Wie heeft er een ladder?');
		await sendMessage(app.db, noor, null, 'Ik, nr. 4a');
		const seen = await listMessages(app.db, scope, null);
		expect(seen.messages.map((m) => m.body)).toEqual(['Wie heeft er een ladder?', 'Ik, nr. 4a']);
		expect(seen.messages[1]!.author).toEqual({ name: 'Noor', unit: '4a' });
		expect(seen.messages.map((m) => m.mine)).toEqual([true, false]);
		expect(seen.next).toBeNull();
		expect((await listMessages(app.db, noor, null)).messages).toHaveLength(2);
	});

	it('keeps a floor chat to who is on that floor', async () => {
		const scope = await newGroup();
		const [ground, first] = await floors(scope);
		const noor = await join(scope, 'Noor', ground);
		const sem = await join(scope, 'Sem', first);
		await sendMessage(app.db, noor, ground, 'Fietsen in de gang?');
		expect((await listMessages(app.db, noor, ground)).messages).toHaveLength(1);
		// Not on that floor, also not as owner.
		for (const other of [sem, scope]) {
			expect((await listMessages(app.db, other, ground)).messages).toEqual([]);
			await expect(sendMessage(app.db, other, ground, 'Mag ik ook?')).rejects.toThrow();
		}
		// The group chat does not show what was said on a floor.
		expect((await listMessages(app.db, noor, null)).messages).toEqual([]);
		// Moving floors moves the chat you see.
		await setMyFloor(app.db, sem, ground);
		expect((await listMessages(app.db, sem, ground)).messages).toHaveLength(1);
		expect((await listMessages(app.db, sem, first)).messages).toEqual([]);
	});

	it('searches the chats you may read, newest first, and leaves other floors out', async () => {
		const scope = await newGroup();
		const [ground, first] = await floors(scope);
		const noor = await join(scope, 'Noor', ground);
		const sem = await join(scope, 'Sem', first);
		const groupLadder = await sendMessage(app.db, scope, null, 'Wie heeft er een ladder?');
		const groundLadder = await sendMessage(app.db, noor, ground, 'Ladder op de gang, nummer 4');
		const firstLadder = await sendMessage(app.db, sem, first, 'Ladder bij het raam');
		// Fixed times, so the newest-first order does not depend on the clock.
		await owner.db.execute(
			sql`update messages set created_at = now() - interval '3 hours' where id = ${groupLadder}`
		);
		await owner.db.execute(
			sql`update messages set created_at = now() - interval '2 hours' where id = ${groundLadder}`
		);
		await owner.db.execute(
			sql`update messages set created_at = now() - interval '1 hour' where id = ${firstLadder}`
		);
		await sendMessage(app.db, scope, null, 'Korting 50% op de stoep');
		await sendMessage(app.db, scope, null, 'Korting 500');
		await sendMessage(app.db, scope, null, 'Pad C:\\tmp');
		const bodies = async (who: GroupScope, q: string) =>
			(await searchMessages(app.db, who, q)).messages.map((m) => m.body);

		expect(await bodies(scope, 'ladder')).toEqual(['Wie heeft er een ladder?']);
		expect(await bodies(noor, 'ladder')).toEqual([
			'Ladder op de gang, nummer 4',
			'Wie heeft er een ladder?'
		]);
		expect((await searchMessages(app.db, noor, 'ladder')).messages[0]).toMatchObject({
			author: { name: 'Noor', unit: '4a' },
			subgroupId: ground
		});
		expect(await bodies(sem, 'ladder')).toEqual([
			'Ladder bij het raam',
			'Wie heeft er een ladder?'
		]);
		// Nothing from the chat of a floor you are not on, also not as owner.
		expect(await bodies(scope, 'raam')).toEqual([]);
		expect(await bodies(noor, 'raam')).toEqual([]);
		// Percent, underscore and backslash are what was typed, not wildcards.
		expect(await bodies(scope, '50%')).toEqual(['Korting 50% op de stoep']);
		expect(await bodies(scope, 'Korting 5_0')).toEqual([]);
		expect(await bodies(scope, 'Korting 5%0')).toEqual([]);
		expect(await bodies(scope, 'C:\\tmp')).toEqual(['Pad C:\\tmp']);
		// Another group sees nothing.
		expect(await bodies(await newGroup(), 'ladder')).toEqual([]);
	});

	it('pages through search results without doubles or gaps', async () => {
		const scope = await newGroup();
		await sendMessage(app.db, scope, null, 'eerst');
		await owner.db.execute(sql`insert into messages (group_id, author_actor_id, body, created_at)
			select ${scope.groupId}, a.id, 'Zoek ' || n, now() - (n || ' minutes')::interval
			from actors a, generate_series(1, ${CHAT_PAGE + 1}::int) n where a.user_id = ${scope.userId}`);
		const page = await searchMessages(app.db, scope, 'zoek');
		expect(page.messages).toHaveLength(CHAT_PAGE);
		expect(page.messages[0]!.body).toBe('Zoek 1');
		expect(page.next).not.toBeNull();
		const next = await searchMessages(app.db, scope, 'zoek', page.next);
		expect(next.messages.map((m) => m.body)).toEqual(['Zoek 51']);
		expect(next.next).toBeNull();
	});

	it('pages back through the chat without doubles or gaps', async () => {
		const scope = await newGroup();
		const sent: string[] = [];
		for (let i = 0; i < CHAT_PAGE + 3; i++) {
			sent.push(`Bericht ${i}`);
			await sendMessage(app.db, scope, null, `Bericht ${i}`);
		}
		const newest = await listMessages(app.db, scope, null);
		expect(newest.messages).toHaveLength(CHAT_PAGE);
		expect(newest.messages.at(-1)!.body).toBe(`Bericht ${CHAT_PAGE + 2}`);
		const older = await listMessages(app.db, scope, null, newest.next);
		expect(older.next).toBeNull();
		expect([...older.messages, ...newest.messages].map((m) => m.body)).toEqual(sent);
	});

	it('lets authors delete their own, and nobody that of someone else without reasons', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		const sem = await join(scope, 'Sem');
		const fromNoor = await sendMessage(app.db, noor, null, 'Van Noor');
		const fromSem = await sendMessage(app.db, sem, null, 'Van Sem');
		expect(await deleteMessage(app.db, sem, null, fromNoor)).toBe(false);
		expect(await deleteMessage(app.db, noor, null, fromNoor)).toBe(true);
		expect(await deleteMessage(app.db, scope, null, fromSem)).toBe(false);
		expect(await deleteMessage(app.db, sem, null, fromSem)).toBe(true);
		const left = await owner.db.select().from(messages).where(eq(messages.groupId, scope.groupId));
		expect(left).toEqual([]);
	});

	it('is closed to people outside the group and people who wait', async () => {
		const scope = await newGroup(true);
		const id = await sendMessage(app.db, scope, null, 'Binnen');
		const waiting = await join(scope, 'Wacht');
		const outsider = { groupId: scope.groupId, userId: await newUser() };
		for (const other of [waiting, outsider]) {
			expect((await listMessages(app.db, other, null)).messages).toEqual([]);
			await expect(sendMessage(app.db, other, null, 'Buiten')).rejects.toThrow();
			expect(await deleteMessage(app.db, other, null, id)).toBe(false);
		}
	});

	it('keeps groups apart', async () => {
		const one = await newGroup();
		const two = await newGroup();
		const [ground] = await floors(one);
		const id = await sendMessage(app.db, one, null, 'Van één');
		expect((await listMessages(app.db, two, null)).messages).toEqual([]);
		await expect(sendMessage(app.db, two, ground, 'Verkeerd')).rejects.toThrow();
		expect(await deleteMessage(app.db, two, null, id)).toBe(false);
	});

	it('does not let anyone send as somebody else or rewrite a message', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		const id = await sendMessage(app.db, scope, null, 'Origineel');
		const [mine] = await withContext(app.db, scope, (tx) =>
			tx.select({ actor: messages.authorActorId }).from(messages).where(eq(messages.id, id))
		);
		await expect(
			withContext(app.db, noor, (tx) =>
				tx
					.insert(messages)
					.values({ groupId: scope.groupId, authorActorId: mine!.actor, body: 'Nep' })
			)
		).rejects.toThrow();
		await expect(
			withContext(app.db, scope, (tx) =>
				tx.update(messages).set({ body: 'Anders' }).where(eq(messages.id, id))
			)
		).rejects.toThrow();
	});

	it('lets only the author edit a message they can still read, and marks it edited', async () => {
		const scope = await newGroup();
		const [ground, first] = await floors(scope);
		const noor = await join(scope, 'Noor', ground);
		const sem = await join(scope, 'Sem', ground);
		await owner.db
			.update(memberships)
			.set({ role: 'admin' })
			.where(eq(memberships.userId, sem.userId));
		const inGroup = await sendMessage(app.db, noor, null, 'Fout in de groep');
		const onFloor = await sendMessage(app.db, noor, ground, 'Fout op de vloer');

		expect((await listMessages(app.db, noor, ground)).messages[0]!.editedAt).toBeNull();
		// Another member, an admin, the owner and another group cannot.
		expect(await updateMessage(app.db, sem, onFloor, 'Aangepast')).toBe(false);
		expect(await updateMessage(app.db, scope, onFloor, 'Aangepast')).toBe(false);
		expect(await updateMessage(app.db, await newGroup(), onFloor, 'Aangepast')).toBe(false);
		// The author can, in the group chat as well as on their floor.
		expect(await updateMessage(app.db, noor, inGroup, 'Aangepast in de groep')).toBe(true);
		expect(await updateMessage(app.db, noor, onFloor, 'Aangepast op de vloer')).toBe(true);
		const seen = (await listMessages(app.db, noor, ground)).messages[0]!;
		expect(seen.body).toBe('Aangepast op de vloer');
		expect(seen.editedAt).toBeInstanceOf(Date);

		// Saving the same text again does not move the moment of the last change.
		const when = seen.editedAt!.getTime();
		expect(await updateMessage(app.db, noor, onFloor, 'Aangepast op de vloer')).toBe(true);
		expect((await listMessages(app.db, noor, ground)).messages[0]!.editedAt!.getTime()).toBe(when);

		// A deleted message cannot be edited, and neither can one on a floor left behind.
		const gone = await sendMessage(app.db, noor, ground, 'Weg');
		expect(await deleteMessage(app.db, noor, ground, gone)).toBe(true);
		expect(await updateMessage(app.db, noor, gone, 'Terug')).toBe(false);
		await setMyFloor(app.db, noor, first);
		expect(await updateMessage(app.db, noor, onFloor, 'Nog eens')).toBe(false);

		// The length limit: 1 to 2000 characters.
		expect(await updateMessage(app.db, noor, inGroup, 'x'.repeat(2000))).toBe(true);
		await expect(updateMessage(app.db, noor, inGroup, 'x'.repeat(2001))).rejects.toThrow();
		await expect(updateMessage(app.db, noor, inGroup, '')).rejects.toThrow();
	});

	it('removes a floor chat with the floor', async () => {
		const scope = await newGroup();
		const [ground] = await floors(scope);
		await setMyFloor(app.db, scope, ground);
		await sendMessage(app.db, scope, ground, 'Op de begane grond');
		expect(await deleteSubgroup(app.db, scope, ground)).toBe(true);
		const left = await owner.db.select().from(messages).where(eq(messages.groupId, scope.groupId));
		expect(left).toEqual([]);
	});
});
