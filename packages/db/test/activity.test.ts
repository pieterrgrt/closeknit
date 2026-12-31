// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** The calendar, polls and the lending corner. */

import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	cancelEvent,
	cancelEventSeries,
	closePoll,
	consumeLoginToken,
	createDb,
	createEvent,
	createEventSeries,
	createGroup,
	createInvite,
	createItem,
	createLoginToken,
	createPoll,
	deleteEvent,
	deleteItem,
	deletePoll,
	deleteSubgroup,
	exportAccount,
	exportGroup,
	getEvent,
	getItem,
	hasSqlState,
	listEvents,
	listItems,
	listMyLoans,
	listPolls,
	listSubgroups,
	redeemInvite,
	listMyRemovals,
	removeMember,
	removeWithReason,
	requestItem,
	schema,
	setAttendance,
	setItemStatus,
	setMyFloor,
	updateEvent,
	updateItem,
	vote,
	withContext,
	withdrawRequest,
	type Database,
	type EditedEvent,
	type GroupScope,
	type NewEvent,
	type NewPoll
} from '../src/index.ts';
import { setupTestDatabase, type TestDatabase } from './setup.ts';

const { events, eventAttendees, itemRequests, items, memberships, polls, pollVotes } = schema;

const HOUR = 60 * 60 * 1000;
const inHours = (n: number) => new Date(Date.now() + n * HOUR);

describe.skipIf(!process.env.TEST_DATABASE_URL)('calendar, polls and lending corner', () => {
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
		const { token } = await createLoginToken(app.db, `samen-${++count}@example.eu`);
		return (await consumeLoginToken(app.db, token))!;
	}

	async function newGroup(): Promise<GroupScope> {
		const userId = await newUser();
		const groupId = await createGroup(app.db, userId, {
			slug: `samen-${++count}`,
			name: `Samen ${count}`,
			type: 'building',
			requireApproval: false,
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

	/** The Postgres error code `call` fails with. */
	async function refused(call: Promise<unknown>, state: string): Promise<void> {
		const cause: unknown = await call.then(
			() => null,
			(error: unknown) => error
		);
		expect(hasSqlState(cause, state)).toBe(true);
	}

	const event = (changes: Partial<NewEvent> = {}): NewEvent => ({
		title: 'Borrel',
		description: '',
		location: 'Binnentuin',
		startsAt: inHours(24),
		endsAt: null,
		subgroupId: null,
		capacity: null,
		...changes
	});

	const dayForm = new Intl.DateTimeFormat('en-GB', {
		timeZone: 'Europe/Amsterdam',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit'
	});
	const clockForm = new Intl.DateTimeFormat('en-GB', {
		timeZone: 'Europe/Amsterdam',
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23'
	});
	const dayParts = (date: Date) =>
		Object.fromEntries(dayForm.formatToParts(date).map(({ type, value }) => [type, value]));
	const clockParts = (date: Date) =>
		Object.fromEntries(clockForm.formatToParts(date).map(({ type, value }) => [type, value]));
	const localDay = (date: Date) => {
		const p = dayParts(date);
		return `${p.year}-${p.month}-${p.day}`;
	};
	const localClock = (date: Date) => {
		const p = clockParts(date);
		return `${p.hour}:${p.minute}`;
	};
	const addDays = (day: string, days: number) => {
		const [y, m, d] = day.split('-').map(Number);
		return new Date(Date.UTC(y!, m! - 1, d! + days)).toISOString().slice(0, 10);
	};
	const offsetOf = (date: Date) => {
		const name = new Intl.DateTimeFormat('en-GB', {
			timeZone: 'Europe/Amsterdam',
			timeZoneName: 'longOffset'
		})
			.formatToParts(date)
			.find((p) => p.type === 'timeZoneName')!.value;
		const m = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(name)!;
		return (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0));
	};
	const localMoment = (day: string, time: string) => {
		const [y, m, d] = day.split('-').map(Number);
		const [hour, minute] = time.split(':').map(Number);
		for (const offset of [60, 120]) {
			const date = new Date(Date.UTC(y!, m! - 1, d!, hour!, minute!) - offset * 60 * 1000);
			if (localDay(date) === day && localClock(date) === time) return date;
		}
		throw new Error(`no local moment for ${day} ${time}`);
	};
	/** The next day the clock in Europe/Amsterdam changes. */
	const nextClockChange = (from: Date) => {
		let day = addDays(localDay(from), 1);
		let offset = offsetOf(localMoment(day, '12:00'));
		for (let i = 0; i < 370; i++) {
			const next = addDays(day, 1);
			const nextOffset = offsetOf(localMoment(next, '12:00'));
			if (nextOffset !== offset) return next;
			day = next;
			offset = nextOffset;
		}
		throw new Error('no clock change in a year');
	};

	const poll = (changes: Partial<NewPoll> = {}): NewPoll => ({
		question: 'Welke dag?',
		options: ['Vrijdag', 'Zaterdag', 'Zondag'],
		multiple: false,
		closesAt: null,
		subgroupId: null,
		...changes
	});

	/** The first open poll as someone sees it. */
	const seenPoll = async (scope: GroupScope) => (await listPolls(app.db, scope)).open[0]!;
	const votesOf = async (scope: GroupScope) =>
		(await listPolls(app.db, scope)).open[0]!.options.map((o) => o.votes);

	describe('calendar', () => {
		it('lists what is to come, soonest first, and apart what is past', async () => {
			const scope = await newGroup();
			const noor = await join(scope, 'Noor');
			await createEvent(app.db, noor, event({ title: 'Later', startsAt: inHours(48) }));
			await createEvent(app.db, scope, event({ title: 'Eerst' }));
			const old = await createEvent(app.db, scope, event({ title: 'Voorbij' }));
			await owner.db
				.update(events)
				.set({ startsAt: inHours(-3) })
				.where(eq(events.id, old));
			const seen = await listEvents(app.db, scope);
			expect(seen.upcoming.map((e) => [e.title, e.author.name, e.mine])).toEqual([
				['Eerst', null, true],
				['Later', 'Noor', false]
			]);
			expect(seen.past.map((e) => e.title)).toEqual(['Voorbij']);
			expect(await setAttendance(app.db, noor, old, 'going')).toBe(false);
		});

		it('refuses wrong times, long texts and anybody outside the group', async () => {
			const scope = await newGroup();
			const outsider = { groupId: scope.groupId, userId: await newUser() };
			await refused(createEvent(app.db, scope, event({ startsAt: inHours(-1) })), '22023');
			await refused(createEvent(app.db, scope, event({ startsAt: inHours(24 * 370) })), '22023');
			await refused(createEvent(app.db, scope, event({ endsAt: inHours(23) })), '23514');
			await refused(createEvent(app.db, scope, event({ title: 'x'.repeat(121) })), '23514');
			await refused(createEvent(app.db, outsider, event()), '42501');
			const id = await createEvent(app.db, scope, event());
			expect(await getEvent(app.db, outsider, id)).toBeNull();
			expect(await setAttendance(app.db, outsider, id, 'going')).toBe(false);
			const other = await newGroup();
			expect(await getEvent(app.db, other, id)).toBeNull();
			expect((await listEvents(app.db, other)).upcoming).toEqual([]);
			expect(await deleteEvent(app.db, other, id)).toBe(false);
		});

		it('keeps an activity for a floor to who is on that floor', async () => {
			const scope = await newGroup();
			const [ground, first] = await floors(scope);
			const noor = await join(scope, 'Noor', ground);
			const sem = await join(scope, 'Sem', first);
			const id = await createEvent(app.db, noor, event({ subgroupId: ground }));
			await setAttendance(app.db, noor, id, 'going');
			expect((await listEvents(app.db, noor, { subgroupId: ground })).upcoming).toHaveLength(1);
			// Also not for the owner of the group.
			for (const other of [sem, scope]) {
				expect((await listEvents(app.db, other)).upcoming).toEqual([]);
				expect(await setAttendance(app.db, other, id, 'going')).toBe(false);
				expect(await cancelEvent(app.db, other, id)).toBe(false);
				expect(await deleteEvent(app.db, other, id)).toBe(false);
				await refused(createEvent(app.db, other, event({ subgroupId: ground })), '42501');
				const rows = await withContext(app.db, other, (tx) => tx.select().from(eventAttendees));
				expect(rows).toEqual([]);
			}
			await setMyFloor(app.db, sem, ground);
			expect((await listEvents(app.db, sem)).upcoming).toHaveLength(1);
			// It goes with the floor, and never becomes one for everybody.
			await deleteSubgroup(app.db, scope, ground);
			expect(await owner.db.select().from(events).where(eq(events.id, id))).toEqual([]);
		});

		it('keeps one answer per person, that can change and be taken back', async () => {
			const scope = await newGroup();
			const noor = await join(scope, 'Noor');
			const id = await createEvent(app.db, scope, event());
			expect(await setAttendance(app.db, noor, id, 'maybe')).toBe(true);
			expect(await setAttendance(app.db, noor, id, 'going')).toBe(true);
			await setAttendance(app.db, scope, id, 'maybe');
			const seen = (await getEvent(app.db, noor, id))!;
			expect(seen.event).toMatchObject({ going: 1, maybe: 1, attendance: 'going' });
			expect(seen.attendees.map((a) => [a.author.name, a.status, a.mine])).toEqual([
				['Noor', 'going', true],
				[null, 'maybe', false]
			]);
			await refused(setAttendance(app.db, noor, id, 'nooit' as 'going'), '23514');
			expect(await setAttendance(app.db, noor, id, null)).toBe(true);
			expect((await getEvent(app.db, noor, id))!.event).toMatchObject({
				going: 0,
				attendance: null
			});
		});

		it('lets only the maker edit an activity, keeps its floor and answers, and not once cancelled', async () => {
			const scope = await newGroup();
			const [ground] = await floors(scope);
			const noor = await join(scope, 'Noor', ground);
			const sam = await join(scope, 'Sam', ground);
			const id = await createEvent(app.db, noor, event({ subgroupId: ground }));
			expect(await setAttendance(app.db, sam, id, 'going')).toBe(true);
			const changed = (changes: Partial<EditedEvent> = {}): EditedEvent => ({
				title: 'Borrel op het dak',
				description: 'Neem iets mee',
				location: 'Dak',
				startsAt: inHours(48),
				endsAt: inHours(50),
				capacity: null,
				...changes
			});

			expect((await getEvent(app.db, noor, id))!.event.editedAt).toBeNull();
			expect(await updateEvent(app.db, sam, id, changed())).toBe(false);
			expect(await updateEvent(app.db, scope, id, changed())).toBe(false);
			expect(await updateEvent(app.db, await newGroup(), id, changed())).toBe(false);
			const values = changed();
			expect(await updateEvent(app.db, noor, id, values)).toBe(true);
			const seen = (await getEvent(app.db, noor, id))!;
			expect(seen.event).toMatchObject({
				title: 'Borrel op het dak',
				description: 'Neem iets mee',
				location: 'Dak',
				subgroup: 'Begane grond',
				going: 1,
				canceled: false
			});
			expect(seen.event.startsAt.getTime()).toBe(values.startsAt.getTime());
			expect(seen.event.endsAt!.getTime()).toBe(values.endsAt!.getTime());
			expect(seen.event.editedAt).toBeInstanceOf(Date);
			expect(seen.attendees.map((a) => [a.author.name, a.status])).toEqual([['Sam', 'going']]);

			// Saving the same values again keeps the moment of the last change.
			const when = seen.event.editedAt!.getTime();
			expect(await updateEvent(app.db, noor, id, values)).toBe(true);
			expect((await getEvent(app.db, noor, id))!.event.editedAt!.getTime()).toBe(when);

			await refused(updateEvent(app.db, noor, id, changed({ endsAt: inHours(47) })), '23514');
			const past = changed({ startsAt: inHours(-1) });
			await refused(updateEvent(app.db, noor, id, past), '22023');
			await refused(
				updateEvent(app.db, noor, id, changed({ startsAt: inHours(24 * 367), endsAt: null })),
				'22023'
			);
			// Somebody else hears nothing about why.
			expect(await updateEvent(app.db, sam, id, past)).toBe(false);
			// What has already begun can still get a better description.
			await owner.db.update(events).set({ startsAt: past.startsAt }).where(eq(events.id, id));
			expect(await updateEvent(app.db, noor, id, past)).toBe(true);
			await refused(updateEvent(app.db, noor, id, changed({ title: 'x'.repeat(121) })), '23514');

			expect(await cancelEvent(app.db, noor, id)).toBe(true);
			expect(await updateEvent(app.db, noor, id, changed())).toBe(false);
		});

		it('lets the maker, owners and admins cancel and delete, and others not', async () => {
			const scope = await newGroup();
			const noor = await join(scope, 'Noor');
			const sem = await join(scope, 'Sem');
			const id = await createEvent(app.db, noor, event());
			expect(await cancelEvent(app.db, sem, id)).toBe(false);
			expect(await deleteEvent(app.db, sem, id)).toBe(false);
			expect(await cancelEvent(app.db, noor, id)).toBe(true);
			expect((await getEvent(app.db, sem, id))!.event.canceled).toBe(true);
			expect(await setAttendance(app.db, sem, id, 'going')).toBe(false);
			// An owner deletes that of someone else only with reasons.
			expect(await deleteEvent(app.db, scope, id)).toBe(false);
			expect(await removeWithReason(app.db, scope, 'event', id, 'Dubbel')).toBe(true);
			expect(await getEvent(app.db, noor, id)).toBeNull();
		});
	});

	describe('recurring activities', () => {
		it('creates one activity every week or every two weeks, as one series', async () => {
			const scope = await newGroup();
			const noor = await join(scope, 'Noor');
			const first = inHours(24);
			const startDay = localDay(first);
			const weekly = await createEventSeries(app.db, noor, {
				...event({ title: 'Buurtlunch', location: 'Binnentuin', startsAt: first }),
				everyWeeks: 1,
				until: addDays(startDay, 21)
			});
			expect(weekly).toHaveLength(4);
			const listed = (await listEvents(app.db, noor)).upcoming;
			expect(listed.map((e) => [e.title, e.location, localDay(e.startsAt)])).toEqual(
				[0, 7, 14, 21].map((days) => ['Buurtlunch', 'Binnentuin', addDays(startDay, days)])
			);
			expect(listed.every((e) => e.seriesId !== null && e.seriesId === listed[0]!.seriesId)).toBe(
				true
			);
			const seen = (await getEvent(app.db, noor, weekly[1]!))!;
			expect(seen.event).toMatchObject({
				title: 'Buurtlunch',
				location: 'Binnentuin',
				seriesId: listed[0]!.seriesId,
				seriesCount: 4
			});

			const other = await newGroup();
			const zweewekelijks = await createEventSeries(app.db, other, {
				...event({ title: 'Afvalronde', startsAt: first }),
				everyWeeks: 2,
				until: addDays(startDay, 28)
			});
			expect(zweewekelijks).toHaveLength(3);
			const biweekly = (await listEvents(app.db, other)).upcoming;
			expect(biweekly.map((e) => localDay(e.startsAt))).toEqual(
				[0, 14, 28].map((days) => addDays(startDay, days))
			);
			// A one-off is not part of a series.
			const oneOff = await createEvent(app.db, scope, event({ title: 'Eenmalig' }));
			const oneSeen = (await getEvent(app.db, noor, oneOff))!;
			expect(oneSeen.event).toMatchObject({ seriesId: null, seriesCount: null });
		});

		it('keeps the clock time across summer and winter time', async () => {
			const firstChange = nextClockChange(new Date());
			const secondChange = nextClockChange(localMoment(firstChange, '12:00'));
			for (const change of [firstChange, secondChange]) {
				const scope = await newGroup();
				const noor = await join(scope, 'Noor');
				const startDay = addDays(change, -7);
				const ids = await createEventSeries(app.db, noor, {
					...event({
						title: 'Avondwandeling',
						startsAt: localMoment(startDay, '19:00'),
						endsAt: localMoment(startDay, '21:00')
					}),
					everyWeeks: 1,
					until: addDays(startDay, 14)
				});
				expect(ids).toHaveLength(3);
				const times = (await listEvents(app.db, noor)).upcoming;
				expect(
					times.map((e) => [localDay(e.startsAt), localClock(e.startsAt), localClock(e.endsAt!)])
				).toEqual([
					[startDay, '19:00', '21:00'],
					[change, '19:00', '21:00'],
					[addDays(change, 7), '19:00', '21:00']
				]);
				// The week before the change is on the other side of it in UTC.
				expect(times[0]!.startsAt.getUTCHours()).not.toBe(times[1]!.startsAt.getUTCHours());
			}
		});

		it('stops at 26 activities and checks the dates and the interval', async () => {
			const scope = await newGroup();
			const noor = await join(scope, 'Noor');
			const first = inHours(24);
			const startDay = localDay(first);
			const base = {
				...event({ startsAt: first }),
				everyWeeks: 1 as const
			};
			const ids = await createEventSeries(app.db, noor, {
				...base,
				until: addDays(startDay, 25 * 7)
			});
			expect(ids).toHaveLength(26);
			await refused(
				createEventSeries(app.db, noor, {
					...base,
					title: 'Een te lange reeks',
					until: addDays(startDay, 26 * 7)
				}),
				'22023'
			);
			await refused(
				createEventSeries(app.db, noor, { ...base, until: addDays(startDay, -1) }),
				'22023'
			);
			await refused(
				createEventSeries(app.db, noor, { ...base, everyWeeks: 3 as 1, until: startDay }),
				'22023'
			);
			await refused(
				createEventSeries(app.db, noor, {
					...base,
					startsAt: inHours(-1),
					until: localDay(inHours(-1))
				}),
				'22023'
			);
			await refused(
				createEventSeries(app.db, noor, {
					...base,
					startsAt: inHours(24 * 370),
					until: addDays(localDay(inHours(24 * 370)), 7)
				}),
				'22023'
			);
			await refused(
				createEventSeries(app.db, noor, {
					...base,
					endsAt: inHours(23),
					until: addDays(startDay, 7)
				}),
				'23514'
			);
			// The failed attempts left nothing behind.
			expect((await listEvents(app.db, noor)).upcoming).toHaveLength(26);

			// The first date counts as now for the year ahead.
			const far = inHours(24 * 360);
			const farIds = await createEventSeries(app.db, noor, {
				...event({ title: 'Ver vooruit', startsAt: far }),
				everyWeeks: 2,
				until: addDays(localDay(far), 14)
			});
			expect(farIds).toHaveLength(2);
		});

		it('keeps a series on its floor, edits and deletes per activity, and only its maker calls it off', async () => {
			const scope = await newGroup();
			const [ground, firstFloor] = await floors(scope);
			const noor = await join(scope, 'Noor', ground);
			const sem = await join(scope, 'Sem', ground);
			const upstairs = await join(scope, 'Boven', firstFloor);
			const first = inHours(24);
			const ids = await createEventSeries(app.db, noor, {
				...event({ title: 'Afvalronde', location: 'Gang', startsAt: first, subgroupId: ground }),
				everyWeeks: 1,
				until: addDays(localDay(first), 14)
			});
			expect(ids).toHaveLength(3);
			const seriesId = (await getEvent(app.db, noor, ids[0]!))!.event.seriesId!;
			expect((await getEvent(app.db, noor, ids[0]!))!.event).toMatchObject({
				subgroup: 'Begane grond',
				seriesCount: 3
			});
			expect((await listEvents(app.db, sem)).upcoming).toHaveLength(3);
			expect((await listEvents(app.db, upstairs)).upcoming).toEqual([]);
			expect(await getEvent(app.db, upstairs, ids[0]!)).toBeNull();
			await refused(
				createEventSeries(app.db, upstairs, {
					...event({ startsAt: first, subgroupId: ground }),
					everyWeeks: 1,
					until: addDays(localDay(first), 7)
				}),
				'42501'
			);
			expect(await cancelEventSeries(app.db, sem, ids[1]!)).toBe(false);
			expect(await cancelEventSeries(app.db, scope, ids[1]!)).toBe(false);
			expect(await deleteEvent(app.db, sem, ids[1]!)).toBe(false);

			// Editing and deleting stay with one activity.
			expect(
				await updateEvent(app.db, noor, ids[0]!, {
					title: 'Afvalronde oud',
					description: '',
					location: 'Gang',
					startsAt: first,
					endsAt: null,
					capacity: null
				})
			).toBe(true);
			expect((await getEvent(app.db, noor, ids[1]!))!.event.title).toBe('Afvalronde');

			// What is past stays when the maker calls off the whole series.
			await owner.db
				.update(events)
				.set({ startsAt: inHours(-24), endsAt: null })
				.where(eq(events.id, ids[0]!));
			expect(await cancelEventSeries(app.db, noor, ids[0]!)).toBe(true);
			const rows = await owner.db
				.select({ id: events.id, canceled: events.canceledAt })
				.from(events)
				.where(eq(events.seriesId, seriesId));
			const canceled = new Map(rows.map((r) => [r.id, r.canceled]));
			expect(canceled.get(ids[0]!)).toBeNull();
			expect(canceled.get(ids[1]!)).toBeInstanceOf(Date);
			expect(canceled.get(ids[2]!)).toBeInstanceOf(Date);

			expect(await deleteEvent(app.db, noor, ids[1]!)).toBe(true);
			expect(await getEvent(app.db, noor, ids[1]!)).toBeNull();
			expect((await getEvent(app.db, noor, ids[0]!))!.event.seriesCount).toBe(2);

			const oneOff = await createEvent(app.db, scope, event());
			expect(await cancelEventSeries(app.db, scope, oneOff)).toBe(false);
		});
	});

	describe('maximum number of people', () => {
		it('lets people sign up until the maximum, then refuses going but still allows maybe', async () => {
			const scope = await newGroup();
			const noor = await join(scope, 'Noor');
			const sem = await join(scope, 'Sem');
			const lou = await join(scope, 'Lou');
			const id = await createEvent(app.db, scope, event({ capacity: 2 }));
			expect((await getEvent(app.db, noor, id))!.event.capacity).toBe(2);
			expect((await listEvents(app.db, noor)).upcoming[0]!.capacity).toBe(2);
			expect(await setAttendance(app.db, noor, id, 'going')).toBe(true);
			expect(await setAttendance(app.db, sem, id, 'going')).toBe(true);
			// Full: the next may say maybe, not going.
			expect(await setAttendance(app.db, lou, id, 'going')).toBe(false);
			expect(await setAttendance(app.db, lou, id, 'maybe')).toBe(true);
			expect((await getEvent(app.db, lou, id))!.event).toMatchObject({
				going: 2,
				maybe: 1,
				capacity: 2
			});
			// Who already comes keeps the answer, or may change to maybe.
			expect(await setAttendance(app.db, noor, id, 'going')).toBe(true);
			expect(await setAttendance(app.db, noor, id, 'maybe')).toBe(true);
			// A place opens up and is taken by who said maybe.
			expect(await setAttendance(app.db, lou, id, 'going')).toBe(true);
			expect(await setAttendance(app.db, noor, id, 'going')).toBe(false);
			// Somebody leaving makes room again.
			expect(await setAttendance(app.db, sem, id, null)).toBe(true);
			expect(await setAttendance(app.db, noor, id, 'going')).toBe(true);
			expect((await getEvent(app.db, noor, id))!.event).toMatchObject({ going: 2, maybe: 0 });
		});

		it('keeps simultaneous sign-ups within the maximum', async () => {
			const scope = await newGroup();
			const noor = await join(scope, 'Noor');
			const sem = await join(scope, 'Sem');
			const id = await createEvent(app.db, scope, event({ capacity: 1 }));
			const answers = await Promise.all([
				setAttendance(app.db, noor, id, 'going'),
				setAttendance(app.db, sem, id, 'going')
			]);
			expect(answers.filter(Boolean)).toHaveLength(1);
			expect((await getEvent(app.db, scope, id))!.event.going).toBe(1);
		});

		it('checks the maximum when making or changing an activity', async () => {
			const scope = await newGroup();
			const noor = await join(scope, 'Noor');
			const sem = await join(scope, 'Sem');
			await refused(createEvent(app.db, scope, event({ capacity: 0 })), '23514');
			await refused(createEvent(app.db, scope, event({ capacity: 501 })), '23514');
			// Without a maximum anyone can come, as before.
			const open = await createEvent(app.db, scope, event());
			expect((await getEvent(app.db, noor, open))!.event.capacity).toBeNull();
			expect(await setAttendance(app.db, noor, open, 'going')).toBe(true);
			expect(await setAttendance(app.db, sem, open, 'going')).toBe(true);
			expect(await setAttendance(app.db, scope, open, 'going')).toBe(true);
			expect((await getEvent(app.db, scope, open))!.event.going).toBe(3);

			const id = await createEvent(app.db, noor, event({ capacity: 2 }));
			expect(await setAttendance(app.db, noor, id, 'going')).toBe(true);
			expect(await setAttendance(app.db, sem, id, 'going')).toBe(true);
			const edited = (capacity: number | null): EditedEvent => ({
				title: 'Borrel',
				description: '',
				location: 'Binnentuin',
				startsAt: inHours(24),
				endsAt: null,
				capacity
			});
			// Lower than the people already coming is refused, and changes nothing.
			await refused(updateEvent(app.db, noor, id, edited(1)), '22023');
			expect((await getEvent(app.db, noor, id))!.event).toMatchObject({
				capacity: 2,
				going: 2
			});
			// Somebody else hears nothing about why.
			expect(await updateEvent(app.db, sem, id, edited(1))).toBe(false);
			// After one leaves it may go down; clearing the maximum lifts it.
			expect(await setAttendance(app.db, sem, id, null)).toBe(true);
			expect(await updateEvent(app.db, noor, id, edited(1))).toBe(true);
			expect((await getEvent(app.db, noor, id))!.event.capacity).toBe(1);
			expect(await updateEvent(app.db, noor, id, edited(null))).toBe(true);
			expect((await getEvent(app.db, noor, id))!.event.capacity).toBeNull();
			expect(await setAttendance(app.db, sem, id, 'going')).toBe(true);
		});

		it('gives every activity of a series the same maximum', async () => {
			const scope = await newGroup();
			const noor = await join(scope, 'Noor');
			const first = inHours(24);
			const ids = await createEventSeries(app.db, noor, {
				...event({ title: 'Klusdag', startsAt: first, capacity: 4 }),
				everyWeeks: 1,
				until: addDays(localDay(first), 14)
			});
			expect(ids).toHaveLength(3);
			for (const id of ids) {
				expect((await getEvent(app.db, noor, id))!.event.capacity).toBe(4);
			}
			expect((await listEvents(app.db, noor)).upcoming.every((e) => e.capacity === 4)).toBe(true);
		});
	});

	describe('polls', () => {
		it('checks the question, the answers and the closing time', async () => {
			const scope = await newGroup();
			await refused(createPoll(app.db, scope, poll({ options: ['Ja'] })), '22023');
			await refused(createPoll(app.db, scope, poll({ options: ['Ja', 'Ja'] })), '22023');
			await refused(createPoll(app.db, scope, poll({ options: [...'abcdefghi'] })), '22023');
			await refused(createPoll(app.db, scope, poll({ closesAt: inHours(-1) })), '22023');
			await refused(createPoll(app.db, scope, poll({ closesAt: inHours(24 * 370) })), '22023');
			await refused(createPoll(app.db, scope, poll({ question: '' })), '23514');
			await refused(createPoll(app.db, scope, poll({ options: ['x'.repeat(81), 'b'] })), '23514');
			// A refused poll leaves nothing behind.
			expect(await owner.db.select().from(polls).where(eq(polls.groupId, scope.groupId))).toEqual(
				[]
			);
			await createPoll(app.db, scope, poll());
			expect((await seenPoll(scope)).options.map((o) => o.label)).toEqual([
				'Vrijdag',
				'Zaterdag',
				'Zondag'
			]);
		});

		it('replaces a vote, and shows counts only after voting', async () => {
			const scope = await newGroup();
			const noor = await join(scope, 'Noor');
			const id = await createPoll(app.db, scope, poll());
			const [friday, saturday] = (await seenPoll(noor)).options.map((o) => o.id);
			expect(await vote(app.db, noor, id, [friday!])).toBe(true);
			expect(await votesOf(scope)).toEqual([null, null, null]);
			expect((await seenPoll(scope)).voters).toBeNull();
			expect(await vote(app.db, noor, id, [saturday!])).toBe(true);
			expect(await vote(app.db, scope, id, [saturday!])).toBe(true);
			expect(await votesOf(noor)).toEqual([0, 2, 0]);
			expect((await seenPoll(noor)).options.map((o) => o.mine)).toEqual([false, true, false]);
			// One answer only, at least one, and only answers of this poll.
			const other = await createPoll(app.db, scope, poll({ question: 'Anders?' }));
			expect(await vote(app.db, noor, id, [friday!, saturday!])).toBe(false);
			expect(await vote(app.db, noor, id, [])).toBe(false);
			expect(await vote(app.db, noor, other, [friday!])).toBe(false);
			expect((await listPolls(app.db, noor)).open.at(-1)!.voters).toBe(2);
		});

		it('counts people, not answers, when more answers are allowed', async () => {
			const scope = await newGroup();
			const id = await createPoll(app.db, scope, poll({ multiple: true }));
			const [friday, saturday] = (await seenPoll(scope)).options.map((o) => o.id);
			expect(await vote(app.db, scope, id, [friday!, saturday!, friday!])).toBe(true);
			expect(await votesOf(scope)).toEqual([1, 1, 0]);
			expect((await seenPoll(scope)).voters).toBe(1);
		});

		it('keeps two votes at once of one person to one', async () => {
			const scope = await newGroup();
			const id = await createPoll(app.db, scope, poll());
			const options = (await seenPoll(scope)).options.map((o) => o.id);
			await Promise.all(options.map((option) => vote(app.db, scope, id, [option])));
			const rows = await owner.db.select().from(pollVotes).where(eq(pollVotes.pollId, id));
			expect(rows).toHaveLength(1);
		});

		it('never shows who voted what, not to the owner either', async () => {
			const scope = await newGroup();
			const noor = await join(scope, 'Noor');
			const id = await createPoll(app.db, noor, poll());
			const [friday] = (await seenPoll(noor)).options.map((o) => o.id);
			await vote(app.db, noor, id, [friday!]);
			const read = (who: GroupScope) =>
				withContext(app.db, who, (tx) => tx.select().from(pollVotes));
			expect(await read(scope)).toEqual([]);
			expect(await read(noor)).toHaveLength(1);
			await refused(
				withContext(app.db, scope, (tx) => tx.execute(sql`delete from poll_votes`)),
				'42501'
			);
		});

		it('stops at closing, by hand or by the clock, and then shows the result', async () => {
			const scope = await newGroup();
			const noor = await join(scope, 'Noor');
			const sem = await join(scope, 'Sem');
			const id = await createPoll(app.db, noor, poll({ closesAt: inHours(1) }));
			const [friday] = (await seenPoll(noor)).options.map((o) => o.id);
			await vote(app.db, noor, id, [friday!]);
			expect(await closePoll(app.db, sem, id)).toBe(false);
			await owner.db
				.update(polls)
				.set({ closesAt: inHours(-1) })
				.where(eq(polls.id, id));
			expect(await vote(app.db, sem, id, [friday!])).toBe(false);
			expect(await closePoll(app.db, noor, id)).toBe(false);
			const second = await createPoll(app.db, noor, poll({ question: 'Nog een' }));
			expect(await closePoll(app.db, scope, second)).toBe(true);
			const seen = await listPolls(app.db, sem);
			expect(seen.open).toEqual([]);
			expect(seen.closed.map((p) => [p.question, p.voters, p.options[0]!.votes])).toEqual([
				['Nog een', 0, 0],
				['Welke dag?', 1, 1]
			]);
			expect(await deletePoll(app.db, sem, id)).toBe(false);
			expect(await deletePoll(app.db, noor, id)).toBe(true);
			expect(await owner.db.select().from(pollVotes).where(eq(pollVotes.pollId, id))).toEqual([]);
		});

		it('keeps a poll for a floor, and a group, to itself', async () => {
			const scope = await newGroup();
			const [ground] = await floors(scope);
			const noor = await join(scope, 'Noor', ground);
			const id = await createPoll(app.db, noor, poll({ subgroupId: ground }));
			const [friday] = (await seenPoll(noor)).options.map((o) => o.id);
			for (const other of [scope, await newGroup()]) {
				expect(await listPolls(app.db, other)).toEqual({ open: [], closed: [], next: null });
				expect(await vote(app.db, other, id, [friday!])).toBe(false);
				expect(await closePoll(app.db, other, id)).toBe(false);
				const results = await withContext(app.db, other, (tx) =>
					tx.execute(sql`select * from app.poll_results(array[${id}::uuid])`)
				);
				expect([...results]).toEqual([]);
			}
		});
	});

	it('pages through past activities and closed polls without doubles or gaps', async () => {
		const scope = await newGroup();
		const { groupId } = scope;
		for (let i = 0; i < 23; i++) {
			await createEvent(app.db, scope, event({ title: `A${i}`, startsAt: inHours(i + 1) }));
			await createPoll(app.db, scope, poll({ question: `P${i}` }));
		}
		await owner.db
			.update(events)
			.set({ startsAt: sql`starts_at - interval '2 days'` })
			.where(eq(events.groupId, groupId));
		await owner.db.update(polls).set({ closedAt: new Date() }).where(eq(polls.groupId, groupId));
		const past = await listEvents(app.db, scope);
		const earlier = await listEvents(app.db, scope, { before: past.next });
		const titles = [...past.past, ...earlier.past].map((e) => e.title);
		expect(titles).toEqual(Array.from({ length: 23 }, (_, i) => `A${22 - i}`));
		expect([past.past.length, earlier.next]).toEqual([20, null]);
		const closed = await listPolls(app.db, scope);
		const older = await listPolls(app.db, scope, { before: closed.next });
		const questions = [...closed.closed, ...older.closed].map((p) => p.question);
		expect(questions).toEqual(Array.from({ length: 23 }, (_, i) => `P${22 - i}`));
		expect([closed.closed.length, older.next]).toEqual([20, null]);
	});

	describe('lending corner', () => {
		const drill = { kind: 'lend', title: 'Boormachine', description: '' } as const;

		it('lists what is available first, by kind, and what is gone only for its owner', async () => {
			const scope = await newGroup();
			const noor = await join(scope, 'Noor');
			const id = await createItem(app.db, noor, drill);
			await createItem(app.db, scope, { kind: 'give', title: 'Stoel', description: 'Eiken' });
			expect(await setItemStatus(app.db, scope, id, 'gone')).toBe(false);
			expect(await setItemStatus(app.db, noor, id, 'lent')).toBe(true);
			const seen = await listItems(app.db, scope);
			expect(seen.map((i) => [i.title, i.status, i.author.name])).toEqual([
				['Stoel', 'available', null],
				['Boormachine', 'lent', 'Noor']
			]);
			expect((await listItems(app.db, scope, { kind: 'give' })).map((i) => i.title)).toEqual([
				'Stoel'
			]);
			await setItemStatus(app.db, noor, id, 'gone');
			expect(await getItem(app.db, scope, id)).toBeNull();
			expect((await getItem(app.db, noor, id))!.item.status).toBe('gone');
			await owner.db
				.update(items)
				.set({ updatedAt: inHours(-31 * 24) })
				.where(eq(items.id, id));
			expect(await listItems(app.db, noor)).toHaveLength(1);
			// Off the list, but its owner still finds it and can delete it.
			expect(await listItems(app.db, noor, { mine: true })).toHaveLength(1);
			expect(await getItem(app.db, noor, id)).not.toBeNull();
			await refused(createItem(app.db, noor, { ...drill, title: 'x'.repeat(101) }), '23514');
			await refused(createItem(app.db, { ...scope, userId: await newUser() }, drill), '42501');
			expect(await listItems(app.db, await newGroup())).toEqual([]);
		});

		it('agrees a return day for what is lent, within a year and not in the past', async () => {
			const scope = await newGroup();
			const noor = await join(scope, 'Noor');
			const sem = await join(scope, 'Sem');
			const id = await createItem(app.db, noor, drill);
			expect(await requestItem(app.db, sem, id, 'Zaterdag?')).toBe(true);
			const day = (offset: number) => {
				const today = new Intl.DateTimeFormat('en-CA', {
					timeZone: 'Europe/Amsterdam',
					year: 'numeric',
					month: '2-digit',
					day: '2-digit'
				}).format(new Date());
				const date = new Date(`${today}T12:00:00Z`);
				date.setUTCDate(date.getUTCDate() + offset);
				return date.toISOString().slice(0, 10);
			};
			const agreed = day(3);
			expect(await setItemStatus(app.db, noor, id, 'lent', agreed)).toBe(true);
			expect((await getItem(app.db, noor, id))!.item.returnBy).toBe(agreed);
			expect((await getItem(app.db, sem, id))!.item.returnBy).toBe(agreed);
			await refused(setItemStatus(app.db, noor, id, 'lent', day(-1)), '22023');
			await refused(setItemStatus(app.db, noor, id, 'lent', day(400)), '22023');
			expect(await setItemStatus(app.db, sem, id, 'lent', day(5))).toBe(false);
			const later = day(5);
			expect(await setItemStatus(app.db, noor, id, 'lent', later)).toBe(true);
			expect((await getItem(app.db, noor, id))!.item.returnBy).toBe(later);
			expect(await listMyLoans(app.db, sem)).toEqual({
				borrowed: [{ id, title: drill.title, returnBy: later }],
				lent: []
			});
			expect(await listMyLoans(app.db, noor)).toEqual({
				borrowed: [],
				lent: [{ id, title: drill.title, returnBy: later }]
			});
			expect(await listMyLoans(app.db, await newGroup())).toEqual({ borrowed: [], lent: [] });
			// No longer lent clears the day.
			expect(await setItemStatus(app.db, noor, id, 'available')).toBe(true);
			expect((await getItem(app.db, noor, id))!.item.returnBy).toBeNull();
			expect((await listMyLoans(app.db, noor)).lent).toEqual([]);
		});

		it('lets only the maker edit an item, keeps its kind and status, and marks it edited', async () => {
			const scope = await newGroup();
			const noor = await join(scope, 'Noor');
			const sam = await join(scope, 'Sam');
			const id = await createItem(app.db, noor, drill);
			expect(await setItemStatus(app.db, noor, id, 'reserved')).toBe(true);
			await owner.db
				.update(memberships)
				.set({ role: 'admin' })
				.where(eq(memberships.userId, sam.userId));
			const change = { title: 'Boormachine met koffer', description: 'Met twee accu’s' };

			expect((await getItem(app.db, noor, id))!.item.editedAt).toBeNull();
			expect(await updateItem(app.db, sam, id, change)).toBe(false);
			expect(await updateItem(app.db, scope, id, change)).toBe(false);
			expect(await updateItem(app.db, await newGroup(), id, change)).toBe(false);
			expect(await updateItem(app.db, noor, id, change)).toBe(true);
			const seen = (await getItem(app.db, sam, id))!;
			expect(seen.item).toMatchObject({
				kind: 'lend',
				status: 'reserved',
				title: 'Boormachine met koffer',
				description: 'Met twee accu’s',
				author: { name: 'Noor' }
			});
			expect(seen.item.editedAt).toBeInstanceOf(Date);

			// Saving the same text again does not move the moment of the last change.
			const when = seen.item.editedAt!.getTime();
			expect(await updateItem(app.db, noor, id, change)).toBe(true);
			expect((await getItem(app.db, noor, id))!.item.editedAt!.getTime()).toBe(when);

			await refused(updateItem(app.db, noor, id, { ...change, title: 'x'.repeat(101) }), '23514');
			await refused(
				updateItem(app.db, noor, id, { ...change, description: 'x'.repeat(1001) }),
				'23514'
			);
		});

		it('searches things by name and description, and keeps wildcards literal', async () => {
			const scope = await newGroup();
			const noor = await join(scope, 'Noor');
			await createItem(app.db, noor, {
				kind: 'lend',
				title: 'Boormachine',
				description: 'Met bitjes en een snoer'
			});
			await createItem(app.db, scope, { kind: 'give', title: 'Stoel', description: '50% korting' });
			const search = async (who: GroupScope, q: string) =>
				(await listItems(app.db, who, { q })).map((i) => i.title);

			expect(await search(noor, 'boorm')).toEqual(['Boormachine']);
			expect(await search(noor, 'BITJES')).toEqual(['Boormachine']);
			expect(await search(noor, '50%')).toEqual(['Stoel']);
			expect(await search(noor, 'sto_l')).toEqual([]);
			expect(await search(noor, 'stoel')).toEqual(['Stoel']);
			expect(await listItems(app.db, await newGroup(), { q: 'stoel' })).toEqual([]);
		});

		it('shows a request to the owner of the thing and who asked, not to admins', async () => {
			const scope = await newGroup();
			const noor = await join(scope, 'Noor');
			const sem = await join(scope, 'Sem');
			const lou = await join(scope, 'Lou');
			const id = await createItem(app.db, noor, drill);
			expect(await requestItem(app.db, noor, id, '')).toBe(false);
			expect(await requestItem(app.db, sem, id, 'Zaterdag?')).toBe(true);
			expect(await requestItem(app.db, sem, id, 'Nog eens')).toBe(false);
			expect(await requestItem(app.db, lou, id, '')).toBe(true);
			const seen = (await getItem(app.db, noor, id))!;
			expect(seen.requests.map((r) => [r.author.name, r.message])).toEqual([
				['Sem', 'Zaterdag?'],
				['Lou', '']
			]);
			expect(seen.item).toMatchObject({ requestCount: 2, requested: false });
			const asSem = (await getItem(app.db, sem, id))!;
			expect(asSem.requests.map((r) => r.message)).toEqual(['Zaterdag?']);
			expect(asSem.item).toMatchObject({ requestCount: null, requested: true });
			const asOwner = (await getItem(app.db, scope, id))!;
			expect(asOwner.requests).toEqual([]);
			expect(asOwner.item).toMatchObject({ requestCount: null, requested: false });
			expect(await withContext(app.db, scope, (tx) => tx.select().from(itemRequests))).toEqual([]);
			expect(await withdrawRequest(app.db, sem, id)).toBe(true);
			expect(await withdrawRequest(app.db, sem, id)).toBe(false);
			await setItemStatus(app.db, noor, id, 'reserved');
			expect(await requestItem(app.db, sem, id, '')).toBe(false);
			// Once gone, only its owner and who asked can open it.
			await setItemStatus(app.db, noor, id, 'gone');
			expect(await getItem(app.db, sem, id)).toBeNull();
			expect(await getItem(app.db, lou, id)).not.toBeNull();
			await setItemStatus(app.db, noor, id, 'available');
			// Nobody would read a request to someone who left.
			await removeMember(app.db, scope, noor.userId);
			expect((await getItem(app.db, sem, id))!.item.ownerActive).toBe(false);
			expect(await requestItem(app.db, sem, id, '')).toBe(false);
			// The owner of the group may delete it, with reasons, another member may not.
			expect(await deleteItem(app.db, sem, id)).toBe(false);
			expect(await deleteItem(app.db, scope, id)).toBe(false);
			expect(await removeWithReason(app.db, sem, 'item', id, 'Weg')).toBe(false);
			expect(await removeWithReason(app.db, scope, 'item', id, 'Niet van de flat')).toBe(true);
			const left = await owner.db.select().from(itemRequests).where(eq(itemRequests.itemId, id));
			expect(left).toEqual([]);
		});
	});

	it('lets an owner or admin delete an activity, poll or item of someone else only with reasons', async () => {
		const scope = await newGroup();
		const noor = await join(scope, 'Noor');
		const sem = await join(scope, 'Sem');
		const admin = await join(scope, 'Ada');
		await owner.db.execute(
			sql`update memberships set role = 'admin' where group_id = ${scope.groupId} and user_id = ${admin.userId}`
		);
		const kinds = [
			['event', () => createEvent(app.db, noor, event()), deleteEvent],
			['poll', () => createPoll(app.db, noor, poll()), deletePoll],
			[
				'item',
				() => createItem(app.db, noor, { kind: 'lend', title: 'Ladder', description: '' }),
				deleteItem
			]
		] as const;
		for (const [kind, make, own] of kinds) {
			const id = await make();
			for (const reason of ['', 'x'.repeat(2001)]) {
				await expect(removeWithReason(app.db, scope, kind, id, reason)).rejects.toThrow();
			}
			// Not without reasons, not by an admin who deletes it for nothing, not by a member.
			expect(await own(app.db, scope, id)).toBe(false);
			expect(await own(app.db, admin, id)).toBe(false);
			expect(await removeWithReason(app.db, sem, kind, id, 'Weg')).toBe(false);
			expect(await removeWithReason(app.db, await newGroup(), kind, id, 'Weg')).toBe(false);
			expect(await removeWithReason(app.db, admin, kind, id, 'Past niet bij de groep')).toBe(true);
			expect(await removeWithReason(app.db, admin, kind, id, 'Past niet bij de groep')).toBe(false);
			// The maker still deletes their own at once, and is not asked why.
			const mine = await make();
			expect(await removeWithReason(app.db, noor, kind, mine, 'Weg')).toBe(false);
			expect(await own(app.db, noor, mine)).toBe(true);
		}
		expect(await listMyRemovals(app.db, noor)).toMatchObject([
			{ kind: 'item', reason: null, decisionReason: 'Past niet bij de groep', byOperator: false },
			{ kind: 'poll', reason: null, decisionReason: 'Past niet bij de groep' },
			{ kind: 'event', reason: null, decisionReason: 'Past niet bij de groep' }
		]);
		expect(await listMyRemovals(app.db, sem)).toEqual([]);
	});

	it('keeps the activity and the poll of a floor from an admin who is not on it', async () => {
		const scope = await newGroup();
		const [ground] = await floors(scope);
		const noor = await join(scope, 'Noor', ground);
		const admin = await join(scope, 'Ada');
		await owner.db.execute(
			sql`update memberships set role = 'admin' where group_id = ${scope.groupId} and user_id = ${admin.userId}`
		);
		const id = await createEvent(app.db, noor, event({ subgroupId: ground! }));
		const question = await createPoll(app.db, noor, poll({ subgroupId: ground! }));
		expect(await removeWithReason(app.db, admin, 'event', id, 'Weg')).toBe(false);
		expect(await removeWithReason(app.db, admin, 'poll', question, 'Weg')).toBe(false);
		await setMyFloor(app.db, admin, ground!);
		expect(await removeWithReason(app.db, admin, 'event', id, 'Weg')).toBe(true);
		expect(await removeWithReason(app.db, admin, 'poll', question, 'Weg')).toBe(true);
	});

	it('puts all of it in the downloads, without who voted or asked', async () => {
		const scope = await newGroup();
		const [ground, first] = await floors(scope);
		const noor = await join(scope, 'Noor', ground);
		await createEvent(
			app.db,
			noor,
			event({ title: 'Op de gang', subgroupId: ground, capacity: 6 })
		);
		const party = await createEvent(app.db, scope, event({ capacity: 20 }));
		await setAttendance(app.db, noor, party, 'maybe');
		const pollId = await createPoll(app.db, noor, poll());
		const [friday] = (await seenPoll(noor)).options.map((o) => o.id);
		await vote(app.db, noor, pollId, [friday!]);
		const chair = await createItem(app.db, scope, {
			kind: 'give',
			title: 'Stoel',
			description: ''
		});
		await requestItem(app.db, noor, chair, 'Graag');
		const today = new Intl.DateTimeFormat('en-CA', {
			timeZone: 'Europe/Amsterdam',
			year: 'numeric',
			month: '2-digit',
			day: '2-digit'
		}).format(new Date());
		const returnDay = new Date(`${today}T12:00:00Z`);
		returnDay.setUTCDate(returnDay.getUTCDate() + 3);
		const agreed = returnDay.toISOString().slice(0, 10);
		await setItemStatus(app.db, scope, chair, 'lent', agreed);
		// Also what was for a floor she has left.
		await setMyFloor(app.db, noor, first);

		const mine = (await exportAccount(app.db, noor.userId)).groups[0]!;
		expect(mine.events!.map((e) => [e.title, e.floor, e.capacity])).toEqual([
			['Op de gang', 'Begane grond', 6]
		]);
		expect(mine.attendance!.map((a) => [a.title, a.status])).toEqual([['Borrel', 'maybe']]);
		expect(mine.polls![0]!.options).toEqual(['Vrijdag', 'Zaterdag', 'Zondag']);
		expect(mine.votes!.map((v) => v.answer)).toEqual(['Vrijdag']);
		expect(mine.items).toEqual([]);
		expect(mine.itemRequests!.map((r) => [r.title, r.message])).toEqual([['Stoel', 'Graag']]);

		const whole = (await exportGroup(app.db, scope))!;
		expect(whole.events.map((e) => [e.title, e.going, e.maybe, e.capacity])).toEqual([
			['Borrel', 0, 1, 20]
		]);
		expect(whole.polls[0]).toMatchObject({ authorName: 'Noor', voters: null });
		await closePoll(app.db, scope, pollId);
		const closed = (await exportGroup(app.db, scope))!;
		expect(closed.polls[0]!.options[0]).toEqual({ label: 'Vrijdag', votes: 1 });
		expect(closed.items.map((i) => i.title)).toEqual(['Stoel']);
		expect(closed.items[0]!.returnBy).toBe(agreed);
		expect(JSON.stringify(closed)).not.toMatch(/Graag|actorId/);
		const ownerDownload = (await exportAccount(app.db, scope.userId)).groups[0]!;
		expect(ownerDownload.items?.find((i) => i.id === chair)?.returnBy).toBe(agreed);
	});

	it('gives the app role no way around the functions', async () => {
		const scope = await newGroup();
		for (const table of [
			'events',
			'event_attendees',
			'polls',
			'poll_options',
			'poll_votes',
			'items',
			'item_requests'
		]) {
			for (const statement of [`delete from ${table}`, `update ${table} set group_id = group_id`]) {
				await refused(
					withContext(app.db, scope, (tx) => tx.execute(sql.raw(statement))),
					'42501'
				);
			}
		}
	});
});
