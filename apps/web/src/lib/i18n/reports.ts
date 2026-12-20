// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for reporting and deciding on reports, in Dutch and English; see login.ts. */

import type { ReportReason, ReportStatus } from '@closeknit/db';
import type { Lang } from './login.js';

const nl = {
	report: 'Melden',
	reportPost: 'Bericht melden',
	reportComment: (name: string) => `Reactie van ${name} melden`,
	reportLead:
		'Een eigenaar of beheerder van de groep kijkt ernaar. Wie meldt, zien zij niet; de schrijver ook niet.',
	why: 'Waarom?',
	reasons: {
		illegal: 'Het is strafbaar of onrechtmatig',
		harassment: 'Het beledigt, bedreigt of pest iemand',
		privacy: 'Het deelt gegevens of foto’s van iemand zonder toestemming',
		spam: 'Het is reclame of spam',
		other: 'Iets anders'
	} satisfies Record<ReportReason, string>,
	explanation: 'Toelichting',
	explanationHint: 'Mag leeg blijven. Bij iets strafbaars: zeg zo precies mogelijk wat en waarom.',
	send: 'Melding versturen',
	sent: 'Gemeld. Onder Meldingen zie je wat ermee gebeurt.',

	title: 'Meldingen',
	openTitle: 'Te beoordelen',
	openLead:
		'Kijk of het weg moet. Je motivering zien de melder en, als het weg gaat, de schrijver. Wie meldde, zie je niet.',
	noOpen: 'Er is niets te beoordelen.',
	kindPost: 'Bericht',
	kindComment: 'Reactie',
	reportedAt: (when: string) => `gemeld ${when}`,
	writtenAt: (when: string) => `geschreven ${when}`,
	gone: 'Al verwijderd.',
	open: 'Openen',
	decision: 'Besluit',
	remove: 'Verwijderen',
	keep: 'Laten staan',
	decisionReason: 'Motivering',
	decisionHint: 'Kort en zakelijk: wat er staat en waarom het wel of niet mag.',
	decide: 'Besluit opslaan',
	removeWarning: 'Verwijderen is voor altijd, met de reacties erbij.',

	mineTitle: 'Jouw meldingen',
	noMine: 'Je hebt niets gemeld.',
	status: {
		open: 'Wordt bekeken',
		removed: 'Verwijderd',
		kept: 'Blijft staan'
	} satisfies Record<ReportStatus, string>,

	removalsTitle: 'Van jou verwijderd',
	removalsLead:
		'Dit is na een melding weggehaald door een eigenaar of beheerder van de groep. Ben je het er niet mee eens, praat dan met hen.',
	removalLine: (kind: string, written: string, decided: string) =>
		`${kind} van ${written}, verwijderd ${decided}`,
	groundLabel: 'Gemeld als',

	errors: {
		explanation: 'De toelichting mag hooguit 2000 tekens zijn.',
		reason: 'Kies waarom je het meldt.',
		decisionReason: 'Schrijf een motivering van hooguit 2000 tekens.',
		decision: 'Kies verwijderen of laten staan.',
		own: 'Je eigen bericht kun je zelf verwijderen.',
		tooFast: 'Je hebt veel gemeld in korte tijd. Probeer het over een kwartier opnieuw.',
		notAllowed: 'Dat kan niet (meer).'
	}
};

const en: typeof nl = {
	report: 'Report',
	reportPost: 'Report message',
	reportComment: (name) => `Report the reply by ${name}`,
	reportLead:
		'An owner or admin of the group will look at it. They do not see who reported it; nor does the writer.',
	why: 'Why?',
	reasons: {
		illegal: 'It is a crime or otherwise unlawful',
		harassment: 'It insults, threatens or bullies someone',
		privacy: 'It shares someone’s details or photos without consent',
		spam: 'It is advertising or spam',
		other: 'Something else'
	},
	explanation: 'Explanation',
	explanationHint:
		'May be left empty. For something unlawful: say as precisely as you can what and why.',
	send: 'Send report',
	sent: 'Reported. Under Reports you can see what happens with it.',

	title: 'Reports',
	openTitle: 'To review',
	openLead:
		'Decide whether it should go. The reporter sees your reasons, and so does the writer if it goes. You do not see who reported it.',
	noOpen: 'There is nothing to review.',
	kindPost: 'Message',
	kindComment: 'Reply',
	reportedAt: (when) => `reported ${when}`,
	writtenAt: (when) => `written ${when}`,
	gone: 'Already deleted.',
	open: 'Open',
	decision: 'Decision',
	remove: 'Delete',
	keep: 'Keep',
	decisionReason: 'Reasons',
	decisionHint: 'Short and factual: what it says and why it is or is not allowed.',
	decide: 'Save decision',
	removeWarning: 'Deleting is for good, replies included.',

	mineTitle: 'Your reports',
	noMine: 'You have not reported anything.',
	status: {
		open: 'Being reviewed',
		removed: 'Deleted',
		kept: 'Stays up'
	},

	removalsTitle: 'Deleted of yours',
	removalsLead:
		'An owner or admin of the group took this down after a report. If you disagree, talk to them.',
	removalLine: (kind, written, decided) => `${kind} of ${written}, deleted ${decided}`,
	groundLabel: 'Reported as',

	errors: {
		explanation: 'The explanation can be at most 2000 characters.',
		reason: 'Choose why you report it.',
		decisionReason: 'Write reasons of at most 2000 characters.',
		decision: 'Choose delete or keep.',
		own: 'You can delete your own message yourself.',
		tooFast: 'You reported a lot in a short time. Try again in a quarter of an hour.',
		notAllowed: 'That is not possible (any more).'
	}
};

export const reportText: Record<Lang, typeof nl> = { nl, en };
