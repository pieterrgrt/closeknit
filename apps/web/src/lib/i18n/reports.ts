// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for reporting and deciding on reports, in Dutch, English, German and French; see login.ts. */

import type { ReportReason, ReportStatus } from '@closeknit/db';
import type { Lang } from './login.js';

const nl = {
	report: 'Melden',
	reportPost: 'Bericht melden',
	reportComment: (name: string) => `Reactie van ${name} melden`,
	reportLead:
		'Een eigenaar of beheerder van de groep kijkt ernaar. Wie meldt, zien zij niet; de schrijver ook niet. Besluiten zij na zeven dagen niets, dan kijkt Pantoffel ernaar.',
	reportFloorLead:
		'De eigenaar en beheerders zien dan dit ene bericht, ook als ze niet op deze verdieping wonen. De rest van de chat zien ze niet.',
	reportMessage: (name: string) => `Chatbericht van ${name} melden`,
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
	removeForGood: 'Verwijderen is voor altijd.',
	removeHint:
		'Kort en zakelijk: waarom dit weg moet. De schrijver leest dit onder Meldingen, en wie het meldde ook.',

	mineTitle: 'Jouw meldingen',
	noMine: 'Je hebt niets gemeld.',
	status: {
		open: 'Wordt bekeken',
		removed: 'Verwijderd',
		kept: 'Blijft staan'
	} satisfies Record<ReportStatus, string>,

	removalsTitle: 'Van jou verwijderd',
	removalsLead:
		'Dit is weggehaald, na een melding of zonder. Deed een eigenaar of beheerder van de groep dat en ben je het er niet mee eens, praat dan met hen.',
	byOperator: (contact: string) =>
		`Pantoffel nam dit besluit, niet je groep. Niet mee eens? Mail naar ${contact}.`,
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
		'An owner or admin of the group will look at it. They do not see who reported it; nor does the writer. If they have not decided after seven days, Pantoffel looks at it.',
	reportFloorLead:
		'The owner and admins then see this one message, also when they do not live on this floor. They do not see the rest of the chat.',
	reportMessage: (name) => `Report the chat message by ${name}`,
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
	removeForGood: 'Deleting is for good.',
	removeHint:
		'Short and factual: why this has to go. The writer reads this under Reports, and so does anyone who reported it.',

	mineTitle: 'Your reports',
	noMine: 'You have not reported anything.',
	status: {
		open: 'Being reviewed',
		removed: 'Deleted',
		kept: 'Stays up'
	},

	removalsTitle: 'Deleted of yours',
	removalsLead:
		'This was taken down, after a report or without one. If an owner or admin of the group did that and you disagree, talk to them.',
	byOperator: (contact) =>
		`Pantoffel made this decision, not your group. If you disagree, e-mail ${contact}.`,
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

const de: typeof nl = {
	report: 'Melden',
	reportPost: 'Nachricht melden',
	reportComment: (name) => `Antwort von ${name} melden`,
	reportLead:
		'Wer die Gruppe leitet oder verwaltet, sieht es sich an. Wer gemeldet hat, erfahren sie nicht, und wer es geschrieben hat, auch nicht. Entscheiden sie sieben Tage lang nichts, dann sieht Pantoffel es sich an.',
	reportFloorLead:
		'Wer die Gruppe leitet oder verwaltet, sieht dann diese eine Nachricht, auch ohne auf dieser Etage zu wohnen. Den Rest des Chats sehen sie nicht.',
	reportMessage: (name) => `Chatnachricht von ${name} melden`,
	why: 'Warum?',
	reasons: {
		illegal: 'Es ist strafbar oder rechtswidrig',
		harassment: 'Es beleidigt, bedroht oder mobbt jemanden',
		privacy: 'Es zeigt Daten oder Fotos von jemandem ohne Einwilligung',
		spam: 'Es ist Werbung oder Spam',
		other: 'Etwas anderes'
	},
	explanation: 'Erläuterung',
	explanationHint:
		'Kann leer bleiben. Bei etwas Strafbarem: Beschreibe so genau wie möglich, was und warum.',
	send: 'Meldung senden',
	sent: 'Gemeldet. Unter Meldungen siehst du, was damit passiert.',

	title: 'Meldungen',
	openTitle: 'Zu prüfen',
	openLead:
		'Prüfe, ob es wegmuss. Deine Begründung sieht, wer gemeldet hat, und bei einer Löschung auch, wer es geschrieben hat. Wer gemeldet hat, siehst du nicht.',
	noOpen: 'Es gibt nichts zu prüfen.',
	reportedAt: (when) => `gemeldet am ${when}`,
	writtenAt: (when) => `geschrieben am ${when}`,
	gone: 'Schon gelöscht.',
	open: 'Öffnen',
	decision: 'Entscheidung',
	remove: 'Löschen',
	keep: 'Stehen lassen',
	decisionReason: 'Begründung',
	decisionHint: 'Kurz und sachlich: was dort steht und warum es erlaubt ist oder nicht.',
	decide: 'Entscheidung speichern',
	removeWarning: 'Löschen ist endgültig, auch für die Antworten.',
	removeForGood: 'Löschen ist endgültig.',
	removeHint:
		'Kurz und sachlich: warum das wegmuss. Unter Meldungen liest das, wer es geschrieben hat, und auch, wer es gemeldet hat.',

	mineTitle: 'Deine Meldungen',
	noMine: 'Du hast nichts gemeldet.',
	status: {
		open: 'Wird geprüft',
		removed: 'Gelöscht',
		kept: 'Bleibt stehen'
	},

	removalsTitle: 'Gelöschte Beiträge von dir',
	removalsLead:
		'Das wurde entfernt, nach einer Meldung oder ohne. Hat das jemand getan, der die Gruppe leitet oder verwaltet, und bist du nicht einverstanden, dann sprich mit der Person.',
	byOperator: (contact) =>
		`Pantoffel hat das entschieden, nicht deine Gruppe. Nicht einverstanden? Schreib an ${contact}.`,
	removalLine: (kind, written, decided) => `${kind} vom ${written}, gelöscht am ${decided}`,
	groundLabel: 'Gemeldet als',

	errors: {
		explanation: 'Die Erläuterung darf höchstens 2000 Zeichen lang sein.',
		reason: 'Wähle, warum du es meldest.',
		decisionReason: 'Schreib eine Begründung mit höchstens 2000 Zeichen.',
		decision: 'Wähle Löschen oder Stehen lassen.',
		own: 'Deine eigene Nachricht kannst du selbst löschen.',
		tooFast: 'Du hast in kurzer Zeit viel gemeldet. Versuch es in einer Viertelstunde noch einmal.',
		notAllowed: 'Das geht nicht (mehr).'
	}
};

const fr: typeof nl = {
	report: 'Signaler',
	reportPost: 'Signaler le message',
	reportComment: (name) => `Signaler la réponse de ${name}`,
	reportLead:
		'Un propriétaire ou un administrateur du groupe examine le signalement. Il ne voit pas qui a signalé, ni l’auteur. S’ils ne décident rien après sept jours, Pantoffel l’examine.',
	reportFloorLead:
		'Le propriétaire et les administrateurs voient alors ce seul message, même s’ils n’habitent pas à cet étage. Ils ne voient pas le reste du chat.',
	reportMessage: (name) => `Signaler le message dans le chat de ${name}`,
	why: 'Pourquoi ?',
	reasons: {
		illegal: 'C’est punissable ou illicite',
		harassment: 'Cela insulte, menace ou harcèle quelqu’un',
		privacy: 'Cela partage les données ou les photos de quelqu’un sans son consentement',
		spam: 'C’est de la publicité ou du spam',
		other: 'Autre chose'
	},
	explanation: 'Explication',
	explanationHint:
		'Peut rester vide. Pour quelque chose de punissable : dites le plus précisément possible quoi et pourquoi.',
	send: 'Envoyer le signalement',
	sent: 'Signalé. Sous Signalements, vous verrez ce qui en advient.',

	title: 'Signalements',
	openTitle: 'À examiner',
	openLead:
		'Voyez s’il faut le retirer. Vos raisons sont lues par la personne qui a signalé et, si le contenu est retiré, par l’auteur. Vous ne voyez pas qui a signalé.',
	noOpen: 'Il n’y a rien à examiner.',
	reportedAt: (when) => `signalé ${when}`,
	writtenAt: (when) => `écrit ${when}`,
	gone: 'Déjà supprimé.',
	open: 'Ouvrir',
	decision: 'Décision',
	remove: 'Supprimer',
	keep: 'Laisser',
	decisionReason: 'Raisons',
	decisionHint: 'Bref et factuel : ce qui est écrit et pourquoi c’est permis ou non.',
	decide: 'Enregistrer la décision',
	removeWarning: 'Supprimer est définitif, avec les réponses.',
	removeForGood: 'Supprimer est définitif.',
	removeHint:
		'Bref et factuel : pourquoi cela doit disparaître. L’auteur le lit sous Signalements, et la personne qui a signalé aussi.',

	mineTitle: 'Vos signalements',
	noMine: 'Vous n’avez rien signalé.',
	status: {
		open: 'En cours d’examen',
		removed: 'Supprimé',
		kept: 'Reste affiché'
	},

	removalsTitle: 'Contenus supprimés de vous',
	removalsLead:
		'Ceci a été retiré, après un signalement ou sans. Si un propriétaire ou un administrateur du groupe l’a fait et que vous n’êtes pas d’accord, discutez-en avec eux.',
	byOperator: (contact) =>
		`Pantoffel a pris cette décision, pas votre groupe. Pas d’accord ? Écrivez à ${contact}.`,
	removalLine: (kind, written, decided) => `${kind} du ${written}, supprimé ${decided}`,
	groundLabel: 'Signalé comme',

	errors: {
		explanation: 'L’explication peut comporter 2000 caractères au maximum.',
		reason: 'Choisissez pourquoi vous le signalez.',
		decisionReason: 'Écrivez des raisons de 2000 caractères au maximum.',
		decision: 'Choisissez supprimer ou laisser.',
		own: 'Vous pouvez supprimer vous-même votre propre message.',
		tooFast:
			'Vous avez fait beaucoup de signalements en peu de temps. Réessayez dans un quart d’heure.',
		notAllowed: 'Ce n’est pas possible (plus).'
	}
};

export const reportText: Record<Lang, typeof nl> = { nl, en, de, fr };

/**
 * The e-mail to owners and admins about a new report, in both languages. It does
 * not say what was reported or by whom: that is on the page, behind signing in.
 */
export function reportMail({ group, link }: { group: string; link: string }): {
	subject: string;
	text: string;
} {
	return {
		subject: `Nieuwe melding / New report: ${group}`,
		text: [
			`Een lid van ${group} heeft iets gemeld. Bekijk de melding en neem een besluit:\n${link}`,
			'Je krijgt deze e-mail omdat je eigenaar of beheerder van deze groep bent.',
			'--',
			`A member of ${group} reported something. Look at the report and decide:\n${link}`,
			'You get this e-mail because you are an owner or admin of this group.'
		].join('\n\n')
	};
}
