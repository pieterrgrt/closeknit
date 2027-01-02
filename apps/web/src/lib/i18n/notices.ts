// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for reporting without an account and for deciding on it, in Dutch, English, German, French, Spanish and Italian. */

import type { Decision, NoticeLang, NoticeReason } from '@closeknit/db';
import type { Lang } from './login.js';

const nl = {
	title: 'Melden',
	lead: 'Staat er op Pantoffel iets wat volgens jou strafbaar of onrechtmatig is, meld het dan hier. Een account is niet nodig. Een mens bekijkt je melding.',
	member: 'Ben je lid van de groep, dan kan het ook met ‘Melden’ bij het bericht zelf.',
	location: 'Waar staat het?',
	locationHint: 'Liefst het volledige adres (de link). Anders de groep en waar in de groep.',
	reason: 'Waarom?',
	reasons: {
		illegal: 'Het is strafbaar of onrechtmatig',
		harassment: 'Het beledigt, bedreigt of pest iemand',
		privacy: 'Het deelt gegevens of foto’s van iemand zonder toestemming',
		child_abuse: 'Seksueel misbruik van kinderen',
		other: 'Iets anders'
	} satisfies Record<NoticeReason, string>,
	explanation: 'Toelichting',
	explanationHint: 'Zeg zo precies mogelijk wat er staat en waarom het niet mag.',
	name: 'Naam',
	email: 'E-mailadres',
	who: 'Naam en e-mailadres zijn nodig, behalve bij seksueel misbruik van kinderen. Wie iets plaatste, krijgt niet te zien wie het meldde.',
	goodFaith: 'Ik ben er te goeder trouw van overtuigd dat deze melding juist en volledig is.',
	send: 'Melding versturen',
	sent: (number: string) => `Je melding is binnen, nummer ${number}.`,
	sentMail: 'Je krijgt een bevestiging per e-mail, en later het besluit met de reden.',
	sentNoMail: 'Je gaf geen e-mailadres op. Daarom krijg je geen bericht over het besluit.',
	use: 'We gebruiken je gegevens alleen om je melding te behandelen.',
	errors: {
		location: 'Zeg waar het staat, in hooguit 500 tekens.',
		reason: 'Kies waarom je het meldt.',
		explanation: 'Schrijf een toelichting van hooguit 5000 tekens.',
		name: 'Vul je naam in.',
		email: 'Vul een geldig e-mailadres in.',
		goodFaith: 'Bevestig dat je melding juist en volledig is.'
	},
	tooMany: (address: string) =>
		`Je melding is niet verstuurd. Probeer het later opnieuw of mail naar ${address}.`,

	// For who handles the notices.
	adminTitle: 'Meldingen behandelen',
	noticesTitle: 'Via het formulier',
	noNotices: 'Er is niets te beoordelen.',
	overdueTitle: 'Blijven liggen in een groep',
	overdueLead:
		'Zeven dagen of langer geleden gemeld, en de beheerders van de groep besloten niets.',
	noOverdue: 'Er is niets blijven liggen.',
	number: (number: string) => `Nummer ${number}`,
	from: 'Melder',
	anonymous: 'Niet opgegeven',
	group: 'Groep',
	place: 'Plek',
	kinds: {
		post: 'Bericht',
		comment: 'Reactie',
		message: 'Chatbericht',
		event: 'Activiteit',
		poll: 'Peiling',
		item: 'Spullen'
	},
	notFound:
		'Niet gevonden via het opgegeven adres, of al weg. Verwijderen legt dan alleen het besluit vast. Staat het er nog, haal het dan met de hand weg.',
	notMailed: (number: string, address: string) =>
		`Het besluit over ${number} is opgeslagen, maar de e-mail aan ${address} is niet verstuurd. Mail het besluit en de reden zelf.`,
	decisionHint:
		'De melder krijgt deze tekst, en de schrijver ook als het weg gaat. Noem de melder niet.'
};

const en: typeof nl = {
	title: 'Report',
	lead: 'If something on Pantoffel is a crime or otherwise unlawful in your view, report it here. You do not need an account. A person will look at your report.',
	member: 'If you are a member of the group, you can also use ‘Report’ at the message itself.',
	location: 'Where is it?',
	locationHint:
		'Preferably the full address (the link). Otherwise the group and where in the group.',
	reason: 'Why?',
	reasons: {
		illegal: 'It is a crime or otherwise unlawful',
		harassment: 'It insults, threatens or bullies someone',
		privacy: 'It shares someone’s details or photos without consent',
		child_abuse: 'Sexual abuse of children',
		other: 'Something else'
	},
	explanation: 'Explanation',
	explanationHint: 'Say as precisely as you can what it says and why it is not allowed.',
	name: 'Name',
	email: 'E-mail address',
	who: 'Name and e-mail address are needed, except for sexual abuse of children. Whoever posted it does not get to see who reported it.',
	goodFaith: 'I believe in good faith that this report is accurate and complete.',
	send: 'Send report',
	sent: (number) => `Your report has arrived, number ${number}.`,
	sentMail: 'You will get a confirmation by e-mail, and later the decision with the reasons.',
	sentNoMail: 'You gave no e-mail address, so you will not hear about the decision.',
	use: 'We only use your details to handle your report.',
	errors: {
		location: 'Say where it is, in at most 500 characters.',
		reason: 'Choose why you report it.',
		explanation: 'Write an explanation of at most 5000 characters.',
		name: 'Enter your name.',
		email: 'Enter a valid e-mail address.',
		goodFaith: 'Confirm that your report is accurate and complete.'
	},
	tooMany: (address) => `Your report was not sent. Try again later or e-mail ${address}.`,

	adminTitle: 'Handle reports',
	noticesTitle: 'Through the form',
	noNotices: 'There is nothing to review.',
	overdueTitle: 'Left open in a group',
	overdueLead: 'Reported seven days ago or longer, and the admins of the group did not decide.',
	noOverdue: 'Nothing was left open.',
	number: (number) => `Number ${number}`,
	from: 'Reported by',
	anonymous: 'Not given',
	group: 'Group',
	place: 'Place',
	kinds: {
		post: 'Message',
		comment: 'Reply',
		message: 'Chat message',
		event: 'Activity',
		poll: 'Poll',
		item: 'Things'
	},
	notFound:
		'Not found through the address given, or already gone. Deleting then only records the decision. If it is still there, delete it by hand.',
	notMailed: (number, address) =>
		`The decision on ${number} was saved, but the e-mail to ${address} was not sent. E-mail the decision and the reasons yourself.`,
	decisionHint:
		'The reporter gets this text, and so does the writer if it goes. Do not name the reporter.'
};

const de: typeof nl = {
	title: 'Melden',
	lead: 'Steht auf Pantoffel etwas, das du für strafbar oder rechtswidrig hältst, dann melde es hier. Du brauchst kein Konto. Ein Mensch sieht sich deine Meldung an.',
	member: 'Bist du Mitglied der Gruppe, dann geht es auch mit „Melden“ direkt bei der Nachricht.',
	location: 'Wo steht es?',
	locationHint:
		'Am besten die vollständige Adresse (der Link). Sonst die Gruppe und die Stelle in der Gruppe.',
	reason: 'Warum?',
	reasons: {
		illegal: 'Es ist strafbar oder rechtswidrig',
		harassment: 'Es beleidigt, bedroht oder mobbt jemanden',
		privacy: 'Es zeigt Daten oder Fotos von jemandem ohne Einwilligung',
		child_abuse: 'Sexueller Missbrauch von Kindern',
		other: 'Etwas anderes'
	},
	explanation: 'Begründung',
	explanationHint:
		'Beschreibe so genau wie möglich, was dort steht und warum es nicht erlaubt ist.',
	name: 'Name',
	email: 'E-Mail-Adresse',
	who: 'Name und E-Mail-Adresse sind nötig, außer bei sexuellem Missbrauch von Kindern. Wer etwas veröffentlicht hat, erfährt nicht, wer es gemeldet hat.',
	goodFaith:
		'Ich bin in gutem Glauben davon überzeugt, dass diese Meldung richtig und vollständig ist.',
	send: 'Meldung senden',
	sent: (number) => `Deine Meldung ist eingegangen, Nummer ${number}.`,
	sentMail:
		'Du bekommst eine Bestätigung per E-Mail und später die Entscheidung mit der Begründung.',
	sentNoMail:
		'Du hast keine E-Mail-Adresse angegeben. Deshalb bekommst du keine Nachricht über die Entscheidung.',
	use: 'Wir verwenden deine Daten nur, um deine Meldung zu bearbeiten.',
	errors: {
		location: 'Gib in höchstens 500 Zeichen an, wo es steht.',
		reason: 'Wähle, warum du es meldest.',
		explanation: 'Schreib eine Begründung mit höchstens 5000 Zeichen.',
		name: 'Gib deinen Namen ein.',
		email: 'Gib eine gültige E-Mail-Adresse ein.',
		goodFaith: 'Bestätige, dass deine Meldung richtig und vollständig ist.'
	},
	tooMany: (address) =>
		`Deine Meldung wurde nicht gesendet. Versuch es später noch einmal oder schreib an ${address}.`,

	adminTitle: 'Meldungen bearbeiten',
	noticesTitle: 'Über das Formular',
	noNotices: 'Es gibt nichts zu prüfen.',
	overdueTitle: 'In einer Gruppe liegen geblieben',
	overdueLead:
		'Vor sieben Tagen oder mehr gemeldet, und in der Gruppe hat niemand darüber entschieden.',
	noOverdue: 'Es ist nichts liegen geblieben.',
	number: (number) => `Nummer ${number}`,
	from: 'Gemeldet von',
	anonymous: 'Nicht angegeben',
	group: 'Gruppe',
	place: 'Stelle',
	kinds: {
		post: 'Nachricht',
		comment: 'Antwort',
		message: 'Chatnachricht',
		event: 'Aktivität',
		poll: 'Umfrage',
		item: 'Gegenstand'
	},
	notFound:
		'Unter der angegebenen Adresse nicht gefunden oder schon weg. Löschen hält dann nur die Entscheidung fest. Steht es noch da, dann entferne es von Hand.',
	notMailed: (number, address) =>
		`Die Entscheidung zu ${number} ist gespeichert, aber die E-Mail an ${address} wurde nicht gesendet. Schick die Entscheidung und die Begründung selbst per E-Mail.`,
	decisionHint:
		'Diesen Text bekommt, wer gemeldet hat, und bei einer Löschung auch, wer es geschrieben hat. Nenne nicht, wer gemeldet hat.'
};

const fr: typeof nl = {
	title: 'Signaler',
	lead: 'Si quelque chose sur Pantoffel vous semble punissable ou illicite, signalez-le ici. Aucun compte n’est nécessaire. Une personne examine votre signalement.',
	member:
		'Si vous êtes membre du groupe, vous pouvez aussi utiliser « Signaler » directement sur le message.',
	location: 'Où est-ce ?',
	locationHint:
		'De préférence l’adresse complète (le lien). Sinon le groupe et l’endroit dans le groupe.',
	reason: 'Pourquoi ?',
	reasons: {
		illegal: 'C’est punissable ou illicite',
		harassment: 'Cela insulte, menace ou harcèle quelqu’un',
		privacy: 'Cela partage les données ou les photos de quelqu’un sans son consentement',
		child_abuse: 'Exploitation sexuelle d’enfants',
		other: 'Autre chose'
	},
	explanation: 'Explication',
	explanationHint:
		'Dites le plus précisément possible ce qui est écrit et pourquoi ce n’est pas permis.',
	name: 'Nom',
	email: 'Adresse e-mail',
	who: 'Le nom et l’adresse e-mail sont nécessaires, sauf en cas d’exploitation sexuelle d’enfants. La personne qui a publié le contenu ne voit pas qui l’a signalé.',
	goodFaith: 'Je crois de bonne foi que ce signalement est exact et complet.',
	send: 'Envoyer le signalement',
	sent: (number) => `Votre signalement est arrivé, numéro ${number}.`,
	sentMail: 'Vous recevrez une confirmation par e-mail, puis la décision avec les raisons.',
	sentNoMail:
		'Vous n’avez pas indiqué d’adresse e-mail. Vous ne recevrez donc pas de message sur la décision.',
	use: 'Nous n’utilisons vos données que pour traiter votre signalement.',
	errors: {
		location: 'Indiquez où c’est, en 500 caractères au maximum.',
		reason: 'Choisissez pourquoi vous le signalez.',
		explanation: 'Écrivez une explication de 5000 caractères au maximum.',
		name: 'Saisissez votre nom.',
		email: 'Saisissez une adresse e-mail valable.',
		goodFaith: 'Confirmez que votre signalement est exact et complet.'
	},
	tooMany: (address) =>
		`Votre signalement n’a pas été envoyé. Réessayez plus tard ou écrivez à ${address}.`,

	adminTitle: 'Traiter les signalements',
	noticesTitle: 'Par le formulaire',
	noNotices: 'Il n’y a rien à examiner.',
	overdueTitle: 'Restés sans réponse dans un groupe',
	overdueLead:
		'Signalés il y a sept jours ou plus, et les administrateurs du groupe n’ont rien décidé.',
	noOverdue: 'Rien n’est resté sans réponse.',
	number: (number) => `Numéro ${number}`,
	from: 'Signalé par',
	anonymous: 'Non indiqué',
	group: 'Groupe',
	place: 'Endroit',
	kinds: {
		post: 'Message',
		comment: 'Réponse',
		message: 'Message dans le chat',
		event: 'Activité',
		poll: 'Sondage',
		item: 'Objets'
	},
	notFound:
		'Introuvable à l’adresse indiquée, ou déjà disparu. Supprimer enregistre alors seulement la décision. S’il est toujours là, retirez-le à la main.',
	notMailed: (number, address) =>
		`La décision sur ${number} a été enregistrée, mais l’e-mail à ${address} n’a pas été envoyé. Envoyez vous-même la décision et les raisons.`,
	decisionHint:
		'La personne qui a signalé reçoit ce texte, et l’auteur aussi si le contenu est supprimé. Ne nommez pas la personne qui a signalé.'
};

const es: typeof nl = {
	title: 'Denunciar',
	lead: 'Si hay algo en Pantoffel que según tú es delictivo o ilícito, denúncialo aquí. No hace falta cuenta. Una persona mira tu denuncia.',
	member: 'Si eres miembro del grupo, también puedes usar «Denunciar» en el propio mensaje.',
	location: '¿Dónde está?',
	locationHint:
		'Mejor la dirección completa (el enlace). Si no, el grupo y dónde dentro del grupo.',
	reason: '¿Por qué?',
	reasons: {
		illegal: 'Es delictivo o ilícito',
		harassment: 'Insulta, amenaza o acosa a alguien',
		privacy: 'Comparte datos o fotos de alguien sin permiso',
		child_abuse: 'Abuso sexual de menores',
		other: 'Otra cosa'
	},
	explanation: 'Explicación',
	explanationHint: 'Di con la mayor precisión posible qué pone y por qué no está permitido.',
	name: 'Nombre',
	email: 'Correo electrónico',
	who: 'Hacen falta nombre y correo electrónico, excepto en caso de abuso sexual de menores. Quien publicó algo no ve quién lo denunció.',
	goodFaith: 'Creo de buena fe que esta denuncia es exacta y completa.',
	send: 'Enviar denuncia',
	sent: (number) => `Tu denuncia ha llegado, número ${number}.`,
	sentMail: 'Recibirás una confirmación por correo, y más tarde la decisión con el motivo.',
	sentNoMail:
		'No has dado una dirección de correo. Por eso no recibirás noticias sobre la decisión.',
	use: 'Solo usamos tus datos para tramitar tu denuncia.',
	errors: {
		location: 'Di dónde está, en como máximo 500 caracteres.',
		reason: 'Elige por qué lo denuncias.',
		explanation: 'Escribe una explicación de como máximo 5000 caracteres.',
		name: 'Escribe tu nombre.',
		email: 'Escribe una dirección de correo válida.',
		goodFaith: 'Confirma que tu denuncia es exacta y completa.'
	},
	tooMany: (address) => `Tu denuncia no se ha enviado. Inténtalo más tarde o escribe a ${address}.`,

	adminTitle: 'Tramitar denuncias',
	noticesTitle: 'Por el formulario',
	noNotices: 'No hay nada que evaluar.',
	overdueTitle: 'Pendientes en un grupo',
	overdueLead:
		'Denunciado hace siete días o más, y los administradores del grupo no decidieron nada.',
	noOverdue: 'No hay nada pendiente.',
	number: (number) => `Número ${number}`,
	from: 'Denunciado por',
	anonymous: 'No indicado',
	group: 'Grupo',
	place: 'Lugar',
	kinds: {
		post: 'Mensaje',
		comment: 'Respuesta',
		message: 'Mensaje de chat',
		event: 'Actividad',
		poll: 'Encuesta',
		item: 'Objetos'
	},
	notFound:
		'No se ha encontrado en la dirección indicada, o ya no está. Al eliminar solo se registra la decisión. Si sigue ahí, quítalo a mano.',
	notMailed: (number, address) =>
		`La decisión sobre ${number} se ha guardado, pero el correo a ${address} no se ha enviado. Envía la decisión y el motivo tú.`,
	decisionHint:
		'Quien denunció recibe este texto, y el autor también si desaparece. No nombres a quien denunció.'
};

const it: typeof nl = {
	title: 'Segnala',
	lead: 'Se su Pantoffel c’è qualcosa che secondo te è reato o comunque illecito, segnalalo qui. Non serve un account. Una persona esamina la tua segnalazione.',
	member: 'Se fai parte del gruppo, puoi usare «Segnala» anche direttamente sul messaggio.',
	location: 'Dov’è?',
	locationHint:
		'Preferibilmente l’indirizzo completo (il link). Altrimenti il gruppo e dove nel gruppo.',
	reason: 'Perché?',
	reasons: {
		illegal: 'È un reato o comunque illecito',
		harassment: 'Insulta, minaccia o molesta qualcuno',
		privacy: 'Condivide dati o foto di qualcuno senza consenso',
		child_abuse: 'Abuso sessuale su minori',
		other: 'Qualcos’altro'
	},
	explanation: 'Spiegazione',
	explanationHint: 'Di’ con quanta più precisione puoi cosa c’è scritto e perché non è permesso.',
	name: 'Nome',
	email: 'Indirizzo e-mail',
	who: 'Nome e indirizzo e-mail sono necessari, tranne in caso di abuso sessuale su minori. Chi ha pubblicato non vede chi ha segnalato.',
	goodFaith: 'Credo in buona fede che questa segnalazione sia corretta e completa.',
	send: 'Invia segnalazione',
	sent: (number) => `La tua segnalazione è arrivata, numero ${number}.`,
	sentMail: 'Riceverai una conferma via e-mail e, più tardi, la decisione con il motivo.',
	sentNoMail:
		'Non hai indicato un indirizzo e-mail. Per questo non riceverai notizie sulla decisione.',
	use: 'Usiamo i tuoi dati solo per trattare la tua segnalazione.',
	errors: {
		location: 'Indica dov’è, in al massimo 500 caratteri.',
		reason: 'Scegli perché lo segnali.',
		explanation: 'Scrivi una spiegazione di al massimo 5000 caratteri.',
		name: 'Inserisci il tuo nome.',
		email: 'Inserisci un indirizzo e-mail valido.',
		goodFaith: 'Conferma che la tua segnalazione è corretta e completa.'
	},
	tooMany: (address) =>
		`La tua segnalazione non è stata inviata. Riprova più tardi o scrivi a ${address}.`,

	adminTitle: 'Trattare le segnalazioni',
	noticesTitle: 'Dal modulo',
	noNotices: 'Non c’è niente da valutare.',
	overdueTitle: 'Rimaste in sospeso in un gruppo',
	overdueLead: 'Segnalato sette giorni fa o più, e chi amministra il gruppo non ha deciso nulla.',
	noOverdue: 'Non è rimasto niente in sospeso.',
	number: (number) => `Numero ${number}`,
	from: 'Segnalato da',
	anonymous: 'Non indicato',
	group: 'Gruppo',
	place: 'Luogo',
	kinds: {
		post: 'Messaggio',
		comment: 'Risposta',
		message: 'Messaggio in chat',
		event: 'Attività',
		poll: 'Sondaggio',
		item: 'Oggetti'
	},
	notFound:
		'Non trovato all’indirizzo indicato, oppure già sparito. Eliminando si registra solo la decisione. Se c’è ancora, rimuovilo a mano.',
	notMailed: (number, address) =>
		`La decisione su ${number} è stata salvata, ma l’e-mail a ${address} non è stata inviata. Manda tu la decisione e il motivo.`,
	decisionHint:
		'Chi ha segnalato riceve questo testo, e anche l’autore se il contenuto viene tolto. Non nominare chi ha segnalato.'
};

export const noticeText: Record<Lang, typeof nl> = { nl, en, de, fr, es, it };

/** The short form of a notice's id that people see. */
export const noticeNumber = (id: string) => id.slice(0, 8);

/**
 * Confirms a notice. Repeats nothing of what was typed, so that nobody can use the form
 * to send someone else a text of their own.
 */
export function receiptMail(lang: Lang, number: string): { subject: string; text: string } {
	if (lang === 'es') {
		return {
			subject: `Tu denuncia en Pantoffel (${number})`,
			text: `Tu denuncia ha llegado, número ${number}. Una persona la examina. Recibirás la decisión y el motivo por correo.\n\n¿No has denunciado nada? Entonces otra persona escribió tu dirección y puedes ignorar este correo.`
		};
	}
	if (lang === 'it') {
		return {
			subject: `La tua segnalazione a Pantoffel (${number})`,
			text: `La tua segnalazione è arrivata, numero ${number}. Una persona la esamina. Riceverai la decisione e il motivo via e-mail.\n\nNon hai segnalato nulla? Allora qualcun altro ha inserito il tuo indirizzo e puoi ignorare questa e-mail.`
		};
	}
	if (lang === 'fr') {
		return {
			subject: `Votre signalement à Pantoffel (${number})`,
			text: `Votre signalement est arrivé, numéro ${number}. Une personne l’examine. Vous recevrez la décision et les raisons par e-mail.\n\nVous n’avez rien signalé ? Quelqu’un d’autre a alors saisi votre adresse et vous pouvez ignorer cet e-mail.`
		};
	}
	if (lang === 'de') {
		return {
			subject: `Deine Meldung bei Pantoffel (${number})`,
			text: `Deine Meldung ist eingegangen, Nummer ${number}. Ein Mensch sieht sie sich an. Du bekommst die Entscheidung mit der Begründung per E-Mail.\n\nHast du nichts gemeldet? Dann hat jemand anders deine Adresse eingegeben und du kannst diese E-Mail ignorieren.`
		};
	}
	return lang === 'nl'
		? {
				subject: `Je melding bij Pantoffel (${number})`,
				text: `Je melding is binnen, nummer ${number}. Een mens bekijkt haar. Je krijgt het besluit met de reden per e-mail.\n\nHeb je niets gemeld? Dan vulde iemand anders jouw adres in en kun je deze e-mail negeren.`
			}
		: {
				subject: `Your report to Pantoffel (${number})`,
				text: `Your report has arrived, number ${number}. A person will look at it. You will get the decision and the reasons by e-mail.\n\nIf you did not report anything, someone else entered your address and you can ignore this e-mail.`
			};
}

/** Tells the notifier what was decided, why, and what they can do about it. */
export function decisionMail(
	lang: NoticeLang,
	about: {
		number: string;
		decision: Decision;
		/** Whether the decision deleted something; if not, that is up to a person. */
		deleted: boolean;
		reason: string;
		contact: string;
	}
): { subject: string; text: string } {
	const { number, decision, deleted, reason, contact } = about;
	const removed = decision === 'removed';
	if (lang === 'es') {
		return {
			subject: `Decisión sobre tu denuncia en Pantoffel (${number})`,
			text: [
				removed
					? deleted
						? `Hemos dado la razón a tu denuncia ${number}: lo que denunciaste se ha eliminado.`
						: `Hemos dado la razón a tu denuncia ${number}. Si todavía está ahí, lo quitaremos a mano.`
					: `Lo que denunciaste (número ${number}) sigue publicado.`,
				`El motivo:\n${reason}`,
				'Una persona ha tomado esta decisión.',
				`Si no estás de acuerdo, escribe a ${contact}. También puedes acudir a los tribunales.`
			].join('\n\n')
		};
	}
	if (lang === 'it') {
		return {
			subject: `Decisione sulla tua segnalazione a Pantoffel (${number})`,
			text: [
				removed
					? deleted
						? `Abbiamo accolto la tua segnalazione ${number}: ciò che hai segnalato è stato eliminato.`
						: `Abbiamo accolto la tua segnalazione ${number}. Se è ancora lì, lo rimuoveremo a mano.`
					: `Ciò che hai segnalato (numero ${number}) resta pubblicato.`,
				`Il motivo:\n${reason}`,
				'Questa decisione è stata presa da una persona.',
				`Se non sei d’accordo, scrivi a ${contact}. Puoi anche rivolgerti al giudice.`
			].join('\n\n')
		};
	}
	if (lang === 'fr') {
		return {
			subject: `Décision sur votre signalement à Pantoffel (${number})`,
			text: [
				removed
					? deleted
						? `Nous avons donné suite à votre signalement ${number} : ce que vous avez signalé a été supprimé.`
						: `Nous avons donné suite à votre signalement ${number}. Si le contenu est encore en ligne, nous le supprimerons à la main.`
					: `Ce que vous avez signalé (numéro ${number}) reste en ligne.`,
				`Les raisons :\n${reason}`,
				'Une personne a pris cette décision.',
				`Si vous n’êtes pas d’accord, écrivez à ${contact}. Vous pouvez aussi saisir la justice.`
			].join('\n\n')
		};
	}
	if (lang === 'de') {
		return {
			subject: `Entscheidung über deine Meldung bei Pantoffel (${number})`,
			text: [
				removed
					? deleted
						? `Wir haben deiner Meldung ${number} stattgegeben: Was du gemeldet hast, wurde gelöscht.`
						: `Wir haben deiner Meldung ${number} stattgegeben. Falls es noch da steht, löschen wir es von Hand.`
					: `Was du gemeldet hast (Nummer ${number}), bleibt stehen.`,
				`Die Begründung:\n${reason}`,
				'Ein Mensch hat diese Entscheidung getroffen.',
				`Wenn du nicht einverstanden bist, schreib eine E-Mail an ${contact}. Du kannst auch vor Gericht gehen.`
			].join('\n\n')
		};
	}
	return lang === 'nl'
		? {
				subject: `Besluit over je melding bij Pantoffel (${number})`,
				text: [
					removed
						? deleted
							? `We gaven je melding ${number} gelijk: wat je meldde, is verwijderd.`
							: `We gaven je melding ${number} gelijk. Staat het er nog, dan halen we het met de hand weg.`
						: `Wat je meldde (nummer ${number}), blijft staan.`,
					`De reden:\n${reason}`,
					'Een mens nam dit besluit.',
					`Ben je het er niet mee eens, mail dan naar ${contact}. Je kunt ook naar de rechter.`
				].join('\n\n')
			}
		: {
				subject: `Decision on your report to Pantoffel (${number})`,
				text: [
					removed
						? deleted
							? `We agreed with your report ${number}: what you reported has been deleted.`
							: `We agreed with your report ${number}. If it is still there, we will delete it by hand.`
						: `What you reported (number ${number}) stays up.`,
					`The reasons:\n${reason}`,
					'A person made this decision.',
					`If you disagree, e-mail ${contact}. You can also go to court.`
				].join('\n\n')
			};
}

/** Tells whoever runs the server that there is something to review; says nothing about what. */
export function operatorMail(link: string, overdue = 0): { subject: string; text: string } {
	return {
		subject: overdue ? 'Pantoffel: melding blijft liggen' : 'Pantoffel: nieuwe melding',
		text: overdue
			? `Meldingen waarover een groep na zeven dagen niets besloot: ${overdue}.\n${link}`
			: `Er is een melding binnengekomen via het formulier.\n${link}`
	};
}
