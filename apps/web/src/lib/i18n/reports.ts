// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for reporting and deciding on reports, in Dutch, English, German, French, Spanish and Italian; see login.ts. */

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

const es: typeof nl = {
	report: 'Denunciar',
	reportPost: 'Denunciar el mensaje',
	reportComment: (name) => `Denunciar la respuesta de ${name}`,
	reportLead:
		'Un propietario o administrador del grupo lo mira. No ven quién denuncia, ni tampoco el autor. Si tras siete días no han decidido nada, Pantoffel lo mira.',
	reportFloorLead:
		'El propietario y los administradores ven entonces este único mensaje, aunque no vivan en esta planta. El resto del chat no lo ven.',
	reportMessage: (name) => `Denunciar el mensaje de chat de ${name}`,
	why: '¿Por qué?',
	reasons: {
		illegal: 'Es delictivo o ilícito',
		harassment: 'Insulta, amenaza o acosa a alguien',
		privacy: 'Comparte datos o fotos de alguien sin permiso',
		spam: 'Es publicidad o spam',
		other: 'Otra cosa'
	},
	explanation: 'Explicación',
	explanationHint:
		'Puede quedarse vacío. Si es algo delictivo: di con la mayor precisión posible qué y por qué.',
	send: 'Enviar denuncia',
	sent: 'Denunciado. En Denuncias ves lo que pasa con ello.',

	title: 'Denuncias',
	openTitle: 'Por revisar',
	openLead:
		'Mira si debe desaparecer. Quien denunció ve tu motivación, y el autor también si desaparece. No ves quién lo denunció.',
	noOpen: 'No hay nada que revisar.',
	reportedAt: (when) => `denunciado ${when}`,
	writtenAt: (when) => `escrito ${when}`,
	gone: 'Ya se ha eliminado.',
	open: 'Abrir',
	decision: 'Decisión',
	remove: 'Eliminar',
	keep: 'Dejar',
	decisionReason: 'Motivación',
	decisionHint: 'Breve y concreto: qué pone y por qué se permite o no.',
	decide: 'Guardar decisión',
	removeWarning: 'Eliminar es para siempre, con las respuestas incluidas.',
	removeForGood: 'Eliminar es para siempre.',
	removeHint:
		'Breve y concreto: por qué esto debe desaparecer. El autor lo lee en Denuncias, y quien lo denunció también.',

	mineTitle: 'Tus denuncias',
	noMine: 'No has denunciado nada.',
	status: {
		open: 'En revisión',
		removed: 'Eliminado',
		kept: 'Sigue publicado'
	},

	removalsTitle: 'Eliminado de lo tuyo',
	removalsLead:
		'Esto se ha retirado, tras una denuncia o sin ella. Si lo hizo un propietario o administrador del grupo y no estás de acuerdo, habla con ellos.',
	byOperator: (contact) =>
		`Pantoffel tomó esta decisión, no tu grupo. ¿No estás de acuerdo? Escribe a ${contact}.`,
	removalLine: (kind, written, decided) => `${kind} de ${written}, eliminado ${decided}`,
	groundLabel: 'Denunciado como',

	errors: {
		explanation: 'La explicación puede tener como máximo 2000 caracteres.',
		reason: 'Elige por qué lo denuncias.',
		decisionReason: 'Escribe una motivación de como máximo 2000 caracteres.',
		decision: 'Elige eliminar o dejar.',
		own: 'Tu propio mensaje puedes eliminarlo tú.',
		tooFast:
			'Has denunciado muchas cosas en poco tiempo. Inténtalo de nuevo dentro de un cuarto de hora.',
		notAllowed: 'Eso no se puede (ya).'
	}
};

const it: typeof nl = {
	report: 'Segnala',
	reportPost: 'Segnala il messaggio',
	reportComment: (name) => `Segnala la risposta di ${name}`,
	reportLead:
		'Chi possiede o amministra il gruppo lo guarda. Non vede chi lo ha segnalato, né l’autore. Se dopo sette giorni non hanno deciso nulla, lo guarda Pantoffel.',
	reportFloorLead:
		'Chi possiede il gruppo e chi lo amministra vedono allora questo solo messaggio, anche se non abitano a questo piano. Il resto della chat non lo vedono.',
	reportMessage: (name) => `Segnala il messaggio in chat di ${name}`,
	why: 'Perché?',
	reasons: {
		illegal: 'È un reato o comunque illecito',
		harassment: 'Insulta, minaccia o molesta qualcuno',
		privacy: 'Condivide dati o foto di qualcuno senza consenso',
		spam: 'È pubblicità o spam',
		other: 'Qualcos’altro'
	},
	explanation: 'Spiegazione',
	explanationHint:
		'Può restare vuota. Per qualcosa di illecito: di’ con quanta più precisione puoi cosa e perché.',
	send: 'Invia segnalazione',
	sent: 'Segnalato. Alla voce Segnalazioni vedi cosa ne succede.',

	title: 'Segnalazioni',
	openTitle: 'Da esaminare',
	openLead:
		'Guarda se deve andare via. Chi ha segnalato legge la tua motivazione, e anche l’autore se il contenuto viene tolto. Non vedi chi ha segnalato.',
	noOpen: 'Non c’è niente da esaminare.',
	reportedAt: (when) => `segnalato ${when}`,
	writtenAt: (when) => `scritto ${when}`,
	gone: 'Già eliminato.',
	open: 'Apri',
	decision: 'Decisione',
	remove: 'Elimina',
	keep: 'Lascia',
	decisionReason: 'Motivazione',
	decisionHint: 'Breve e concreto: cosa c’è scritto e perché è ammesso oppure no.',
	decide: 'Salva decisione',
	removeWarning: 'Eliminare è per sempre, comprese le risposte.',
	removeForGood: 'Eliminare è per sempre.',
	removeHint:
		'Breve e concreto: perché questo deve andare via. L’autore lo legge in Segnalazioni, e anche chi lo ha segnalato.',

	mineTitle: 'Le tue segnalazioni',
	noMine: 'Non hai segnalato nulla.',
	status: {
		open: 'In esame',
		removed: 'Eliminato',
		kept: 'Resta'
	},

	removalsTitle: 'Contenuti tuoi rimossi',
	removalsLead:
		'Questo è stato tolto, dopo una segnalazione o senza. Se l’ha fatto chi possiede o amministra il gruppo e non sei d’accordo, parla con loro.',
	byOperator: (contact) =>
		`Pantoffel ha deciso così, non il tuo gruppo. Non sei d’accordo? Scrivi a ${contact}.`,
	removalLine: (kind, written, decided) => `${kind} del ${written}, eliminato ${decided}`,
	groundLabel: 'Segnalato come',

	errors: {
		explanation: 'La spiegazione può contenere al massimo 2000 caratteri.',
		reason: 'Scegli perché lo segnali.',
		decisionReason: 'Scrivi una motivazione di al massimo 2000 caratteri.',
		decision: 'Scegli eliminare o lasciare.',
		own: 'Il tuo messaggio puoi eliminarlo tu.',
		tooFast: 'Hai segnalato molto in poco tempo. Riprova tra un quarto d’ora.',
		notAllowed: 'Questo non è (più) possibile.'
	}
};

export const reportText: Record<Lang, typeof nl> = { nl, en, de, fr, es, it };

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
