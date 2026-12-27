// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for the calendar, in Dutch and English; see login.ts. */

import type { Lang } from './login.js';

const nl = {
	title: 'Agenda',
	write: 'Activiteit toevoegen',
	eventTitle: 'Titel',
	starts: 'Begin',
	ends: 'Einde',
	timeHint: 'Tijden in Nederland en Duitsland.',
	location: 'Plek',
	description: 'Beschrijving',
	optional: 'mag leeg blijven',
	repeat: 'Herhaalt',
	repeatNone: 'Niet',
	repeatWeekly: 'Elke week',
	repeatEveryTwoWeeks: 'Elke twee weken',
	until: 'Tot en met',
	untilHint: 'De laatste datum waarop de activiteit terugkomt.',
	audience: 'Voor',
	everyone: 'Hele groep',
	audienceHint: 'Een activiteit voor je verdieping zien alleen de leden van die verdieping.',
	edit: 'Bewerken',
	save: 'Opslaan',
	edited: (when: string) => `bewerkt ${when}`,
	publish: 'Plaatsen',
	filter: 'Laat zien',
	all: 'Alles',
	upcoming: 'Komend',
	past: 'Verleden',
	empty: 'Er staat niets in de agenda.',
	older: 'Eerdere activiteiten',
	newest: 'Terug naar wat komt',
	back: 'Terug naar de agenda',
	canceled: 'Gaat niet door',
	seriesOf: (n: number) => `Onderdeel van een reeks van ${n}`,
	cancelSeries: 'Hele reeks afgelasten',
	cancelSeriesWarning:
		'Alle komende activiteiten van deze reeks gaan op afgelast. Wat al voorbij is, blijft staan. Terugdraaien kan niet.',
	addToCalendar: 'Zet in mijn agenda',
	by: 'Geplaatst door',
	counts: (going: number, maybe: number) =>
		[
			going === 0 ? 'Nog niemand aangemeld' : going === 1 ? '1 komt' : `${going} komen`,
			maybe ? `${maybe} misschien` : ''
		]
			.filter(Boolean)
			.join(', '),
	yourAnswer: { going: 'Je komt.', maybe: 'Je komt misschien.' },
	attendance: 'Kom je?',
	going: 'Ik kom',
	maybe: 'Misschien',
	withdraw: 'Afmelden',
	who: 'Wie er komt',
	maybeWho: 'Misschien',
	you: 'jij',
	cancel: 'Afgelasten',
	cancelWarning: 'De activiteit blijft in de agenda staan als afgelast. Terugdraaien kan niet.',
	remove: 'Verwijderen',
	removeEvent: 'Activiteit verwijderen',
	removeWarning: 'De activiteit en de aanmeldingen zijn dan weg. Terughalen kan niet.',
	subscribe: 'Abonneren',
	subscribeLead: 'Wie deze link heeft, kan de agenda van de groep zien, ook zonder in te loggen.',
	makeFeed: 'Link maken',
	newFeed: 'Nieuwe link maken',
	feedOnce:
		'Deze link zie je alleen nu. Met een nieuwe link werkt de oude niet meer. Verlaat je de groep, dan stopt de link.',
	feedLink: 'Link naar de agenda',
	copy: 'Link kopiëren',
	copied: 'Gekopieerd.',
	copyFailed: 'Kopiëren lukte niet. Selecteer de link en kopieer hem zelf.',
	errors: {
		title: 'Vul een titel in van hooguit 120 tekens.',
		starts: 'Kies een begin dat nog moet komen en hooguit een jaar vooruit ligt.',
		ends: 'Het einde moet na het begin liggen.',
		location: 'De plek mag hooguit 120 tekens zijn.',
		description: 'De beschrijving mag hooguit 2000 tekens zijn.',
		repeat: 'Kies hoe vaak de activiteit terugkomt.',
		until: 'Kies een einddatum vanaf het begin, binnen een jaar en voor hooguit 26 keer.',
		tooFast: 'Dat waren er veel in korte tijd. Probeer het over een kwartier opnieuw.',
		notAllowed: 'Dat kan niet (meer).'
	}
};

const en: typeof nl = {
	title: 'Calendar',
	write: 'Add an activity',
	eventTitle: 'Title',
	starts: 'Start',
	ends: 'End',
	timeHint: 'Times in the Netherlands and Germany.',
	location: 'Place',
	description: 'Description',
	optional: 'may be left empty',
	repeat: 'Repeats',
	repeatNone: 'Not',
	repeatWeekly: 'Every week',
	repeatEveryTwoWeeks: 'Every two weeks',
	until: 'Until',
	untilHint: 'The last date the activity comes back.',
	audience: 'For',
	everyone: 'Whole group',
	audienceHint: 'An activity for your floor is seen only by the members of that floor.',
	edit: 'Edit',
	save: 'Save',
	edited: (when) => `edited ${when}`,
	publish: 'Post',
	filter: 'Show',
	all: 'Everything',
	upcoming: 'Upcoming',
	past: 'Past',
	empty: 'There is nothing in the calendar.',
	older: 'Earlier activities',
	newest: 'Back to what is coming',
	back: 'Back to the calendar',
	canceled: 'Cancelled',
	seriesOf: (n) => `Part of a series of ${n}`,
	cancelSeries: 'Cancel whole series',
	cancelSeriesWarning:
		'All upcoming activities in this series are cancelled. What has passed stays as it is. This cannot be undone.',
	addToCalendar: 'Add to my calendar',
	by: 'Posted by',
	counts: (going, maybe) =>
		[
			going === 0
				? 'Nobody has signed up yet'
				: going === 1
					? '1 is coming'
					: `${going} are coming`,
			maybe ? `${maybe} maybe` : ''
		]
			.filter(Boolean)
			.join(', '),
	yourAnswer: { going: 'You are coming.', maybe: 'You may come.' },
	attendance: 'Are you coming?',
	going: 'I’m coming',
	maybe: 'Maybe',
	withdraw: 'Withdraw',
	who: 'Who is coming',
	maybeWho: 'Maybe',
	you: 'you',
	cancel: 'Cancel it',
	cancelWarning: 'The activity stays in the calendar as cancelled. This cannot be undone.',
	remove: 'Delete',
	removeEvent: 'Delete activity',
	removeWarning: 'The activity and the answers will be gone. This cannot be undone.',
	subscribe: 'Subscribe',
	subscribeLead: 'Anyone with this link can see the group’s calendar, also without signing in.',
	makeFeed: 'Make a link',
	newFeed: 'Make a new link',
	feedOnce:
		'You only see this link now. A new link stops the old one from working. If you leave the group, the link stops too.',
	feedLink: 'Link to the calendar',
	copy: 'Copy link',
	copied: 'Copied.',
	copyFailed: 'Copying did not work. Select the link and copy it yourself.',
	errors: {
		title: 'Enter a title of at most 120 characters.',
		starts: 'Choose a start that is still to come and at most a year ahead.',
		ends: 'The end must be after the start.',
		location: 'The place can be at most 120 characters.',
		description: 'The description can be at most 2000 characters.',
		repeat: 'Choose how often the activity comes back.',
		until: 'Choose an end date from the start, within a year and at most 26 times.',
		tooFast: 'That was a lot in a short time. Try again in a quarter of an hour.',
		notAllowed: 'That is not possible (any more).'
	}
};

export const eventText: Record<Lang, typeof nl> = { nl, en };

const format = (lang: Lang, options: Intl.DateTimeFormatOptions) =>
	new Intl.DateTimeFormat(lang === 'nl' ? 'nl-NL' : 'en-GB', {
		...options,
		timeZone: 'Europe/Amsterdam'
	});

/** From when to when, such as vr 15 jan 2027, 19:00 – 21:00. */
export function formatPeriod(startsAt: Date, endsAt: Date | null, lang: Lang): string {
	const full = format(lang, {
		weekday: 'short',
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit'
	});
	return endsAt ? full.formatRange(startsAt, endsAt) : full.format(startsAt);
}

/** The three lines of a leaf of the calendar. */
export function dayParts(date: Date, lang: Lang): { weekday: string; day: string; month: string } {
	return {
		weekday: format(lang, { weekday: 'short' }).format(date),
		day: format(lang, { day: 'numeric' }).format(date),
		month: format(lang, { month: 'short' }).format(date)
	};
}
