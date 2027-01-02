// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for groups, members and invitations, in Dutch, English, German, French, Spanish and Italian; see login.ts. */

import type { Role } from '@closeknit/db';
import { locales, type Lang } from './login.js';

const nl = {
	account: 'Account',
	save: 'Opslaan',
	remove: 'Verwijderen',
	optional: 'mag leeg blijven',

	groupsTitle: 'Je groepen',
	noGroups:
		'Je zit nog niet in een groep. Heb je een uitnodiging? Open dan de link of scan de QR-code.',
	waiting: 'Wacht op goedkeuring',
	newGroup: 'Nieuwe groep',

	groupName: 'Naam van de groep',
	address: 'Adres',
	addressHint: 'Kleine letters, cijfers en streepjes. Het adres kun je later niet wijzigen.',
	type: 'Soort groep',
	types: { building: 'Gebouw', association: 'Vereniging', other: 'Anders' },
	floors: 'Verdiepingen',
	floorsHint: 'Eén per regel. Je kunt ze later ook toevoegen.',
	requireApproval: 'Nieuwe leden eerst goedkeuren',
	yourName: 'Je naam',
	yourNameHint: 'Zo zien de andere leden je.',
	create: 'Groep maken',
	termsHint: 'Voor alles wat leden plaatsen, gelden de',
	termsLink: 'voorwaarden',
	errors: {
		name: 'Vul een naam in van hooguit 80 tekens.',
		displayName: 'Vul je naam in, hooguit 60 tekens.',
		floors: 'Hooguit 60 verdiepingen, met namen van hooguit 60 tekens.',
		unit: 'Het huisnummer mag hooguit 20 tekens zijn.',
		slugFormat:
			'Het adres heeft 3 tot 40 tekens: kleine letters, cijfers en losse streepjes ertussen.',
		slugReserved: 'Dit adres is niet beschikbaar. Kies een ander.',
		slugTaken: 'Dit adres is al in gebruik. Kies een ander.',
		tooManyGroups: 'Je beheert al tien groepen. Meer kan niet.',
		floor: 'Vul een naam in van hooguit 60 tekens.',
		floorExists: 'Deze verdieping staat er al.',
		invite: 'Kies een geldigheid en een aantal tussen 1 en 1000.',
		notAllowed: 'Dat kan niet (meer).',
		groupNameMismatch: 'De naam klopt niet. Typ de naam van de groep precies over.',
		ownsTooMany: 'Deze persoon beheert al tien groepen. Kies iemand anders.',
		tooManyAttempts: 'Te veel pogingen. Probeer het over een kwartier opnieuw.'
	},

	navHome: 'Groep',
	navBoard: 'Prikbord',
	navChat: 'Chat',
	navEvents: 'Agenda',
	navPolls: 'Peilingen',
	navItems: 'Uitleen',
	navBuilding: 'Gebouw',
	navMembers: 'Leden',
	navInvite: 'Uitnodigen',
	navReports: 'Meldingen',
	// The dot in the navigation: a number up to 9, `9+` from ten; the name says it in words.
	newCount: (n: number) => (n > 9 ? '9+' : String(n)),
	newBoardLabel: (n: number) =>
		n > 9 ? 'meer dan 9 nieuwe berichten' : n === 1 ? '1 nieuw bericht' : `${n} nieuwe berichten`,
	newChatLabel: (n: number) =>
		n > 9
			? 'meer dan 9 nieuwe chatberichten'
			: n === 1
				? '1 nieuw chatbericht'
				: `${n} nieuwe chatberichten`,
	newEventsLabel: (n: number) =>
		n > 9
			? 'meer dan 9 nieuwe activiteiten'
			: n === 1
				? '1 nieuwe activiteit'
				: `${n} nieuwe activiteiten`,
	/** On a message that came after the last visit. */
	isNew: 'Nieuw',
	allGroups: 'Al je groepen',
	memberCount: (n: number) => (n === 1 ? '1 lid' : `${n} leden`),
	pendingCount: (n: number) =>
		n === 1 ? '1 persoon wacht op goedkeuring' : `${n} mensen wachten op goedkeuring`,
	yourFloor: 'Jouw verdieping',
	noFloor: 'Geen',
	urgentMail: 'E-mail bij dringende berichten',
	urgentMailHint:
		'Je mist dan een lekkage-melding per e-mail; het bericht staat wel op het prikbord.',
	manageFloors: 'Verdiepingen beheren',
	addFloor: 'Verdieping toevoegen',
	add: 'Toevoegen',
	removeFloor: (name: string) => `Verdieping ${name} verwijderen`,
	eventsHeading: 'Activiteiten',
	boardHeading: 'Prikbord',
	pollsHeading: 'Peilingen',
	seeAll: 'Alles zien',
	noEvents: 'Geen activiteiten gepland.',
	noPosts: 'Er staat nog niets op het prikbord.',
	noPolls: 'Er zijn geen open peilingen.',
	forFloor: (name: string) => `Voor ${name}`,

	members: 'Leden',
	pending: 'Wacht op goedkeuring',
	approve: 'Toelaten',
	approveLabel: (name: string) => `${name} toelaten`,
	decline: 'Weigeren',
	declineLabel: (name: string) => `${name} weigeren`,
	you: 'jij',
	noName: 'Zonder naam',
	unit: 'Huisnummer',
	unitShort: (unit: string) => `nr. ${unit}`,
	roles: { owner: 'Eigenaar', admin: 'Beheerder', member: 'Lid' } as Record<Role, string>,
	removeMemberLabel: (name: string) => `${name} verwijderen`,
	removeWarning:
		'Deze persoon kan niet meer bij de groep. Een uitnodigingslink die nog geldig is, blijft werken; trek die zo nodig in.',
	leave: 'Groep verlaten',
	leaveWarning: 'Je kunt daarna niet meer bij de groep. Terugkomen kan met een nieuwe uitnodiging.',
	left: (name: string) => `Je zit niet meer in ${name}.`,
	makeOwner: 'Eigenaar maken',
	makeOwnerLabel: (name: string) => `${name} eigenaar maken`,
	makeOwnerWarning: (name: string) =>
		`${name} wordt eigenaar en jij beheerder. Alleen ${name} kan dat daarna terugdraaien.`,
	deleteGroup: 'Groep verwijderen',
	deleteGroupWarning:
		'Alles in de groep gaat weg, voor iedereen: leden, prikbord, chat en meldingen. Dit is niet terug te draaien. De groepsgegevens kun je eerst downloaden op de pagina Groep.',
	deleteGroupName: (name: string) => `Typ ter bevestiging de naam van de groep: ${name}`,
	deletedGroup: (name: string) => `${name} is verwijderd.`,

	invite: 'Uitnodigen',
	inviteLead: 'Wie de link of QR-code heeft, kan lid worden.',
	inviteLeadApproval: 'Wie de link of QR-code heeft, kan vragen om lid te worden.',
	validFor: 'Geldig',
	days: (n: number) => `${n} dagen`,
	maxUses: 'Hoeveel mensen',
	makeInvite: 'Link en QR-code maken',
	inviteReady: 'Uitnodiging',
	inviteOnce: 'Deze link zie je alleen nu. Kopieer of print hem voordat je verdergaat.',
	inviteLink: 'Link',
	copy: 'Link kopiëren',
	copied: 'Gekopieerd.',
	copyFailed: 'Kopiëren lukte niet. Selecteer de link en kopieer hem zelf.',
	share: 'Delen',
	print: 'Printen',
	posterLead: 'Scan de code om lid te worden.',
	qrLabel: 'QR-code met de uitnodigingslink',
	validUntil: (date: string) => `Geldig tot en met ${date}`,
	activeInvites: 'Lopende uitnodigingen',
	noInvites: 'Er zijn geen lopende uitnodigingen.',
	madeOn: (date: string) => `Gemaakt ${date}`,
	used: (uses: number, max: number | null) =>
		max === null ? `${uses} keer gebruikt` : `${uses} van ${max} keer gebruikt`,
	revoke: 'Intrekken',
	revokeLabel: (date: string) => `Uitnodiging van ${date} intrekken`,

	joinTitle: 'Uitnodiging',
	join: 'Lid worden',
	askToJoin: 'Vragen om lid te worden',
	joinApproval: 'Een beheerder laat je daarna toe.',
	joinSignIn: 'Log eerst in met je e-mailadres. Daarna kom je hier terug.',
	signIn: 'Inloggen',
	badInvite: 'Deze uitnodiging werkt niet (meer). Vraag de beheerder om een nieuwe.',
	joined: (name: string) => `Je zit in ${name}`,
	joinPending: 'Je aanvraag is verstuurd',
	joinPendingLead: (name: string) =>
		`Een beheerder van ${name} moet je nog toelaten. Daarna staat de groep bij je groepen.`,
	openGroup: 'Groep openen'
};

const en: typeof nl = {
	account: 'Account',
	save: 'Save',
	remove: 'Remove',
	optional: 'may be left empty',

	groupsTitle: 'Your groups',
	noGroups:
		'You are not in a group yet. Do you have an invitation? Open the link or scan the QR code.',
	waiting: 'Waiting for approval',
	newGroup: 'New group',

	groupName: 'Name of the group',
	address: 'Address',
	addressHint: 'Lower-case letters, digits and hyphens. The address cannot be changed afterwards.',
	type: 'Kind of group',
	types: { building: 'Building', association: 'Association', other: 'Other' },
	floors: 'Floors',
	floorsHint: 'One per line. You can also add them later.',
	requireApproval: 'Approve new members first',
	yourName: 'Your name',
	yourNameHint: 'This is how other members see you.',
	create: 'Create group',
	termsHint: 'Everything members post is covered by the',
	termsLink: 'terms',
	errors: {
		name: 'Enter a name of at most 80 characters.',
		displayName: 'Enter your name, at most 60 characters.',
		floors: 'At most 60 floors, with names of at most 60 characters.',
		unit: 'The house number can be at most 20 characters.',
		slugFormat:
			'The address has 3 to 40 characters: lower-case letters, digits and single hyphens in between.',
		slugReserved: 'This address is not available. Choose another one.',
		slugTaken: 'This address is already in use. Choose another one.',
		tooManyGroups: 'You already run ten groups, which is the maximum.',
		floor: 'Enter a name of at most 60 characters.',
		floorExists: 'This floor is already there.',
		invite: 'Choose how long it is valid and a number between 1 and 1000.',
		notAllowed: 'That is not possible (any more).',
		groupNameMismatch: 'The name does not match. Type the name of the group exactly.',
		ownsTooMany: 'This person already runs ten groups. Choose someone else.',
		tooManyAttempts: 'Too many attempts. Try again in a quarter of an hour.'
	},

	navHome: 'Group',
	navBoard: 'Board',
	navChat: 'Chat',
	navEvents: 'Calendar',
	navPolls: 'Polls',
	navItems: 'Lending',
	navBuilding: 'Building',
	navMembers: 'Members',
	navInvite: 'Invite',
	navReports: 'Reports',
	newCount: (n: number) => (n > 9 ? '9+' : String(n)),
	newBoardLabel: (n: number) =>
		n > 9 ? 'more than 9 new messages' : n === 1 ? '1 new message' : `${n} new messages`,
	newChatLabel: (n: number) =>
		n > 9
			? 'more than 9 new chat messages'
			: n === 1
				? '1 new chat message'
				: `${n} new chat messages`,
	newEventsLabel: (n: number) =>
		n > 9 ? 'more than 9 new activities' : n === 1 ? '1 new activity' : `${n} new activities`,
	isNew: 'New',
	allGroups: 'All your groups',
	memberCount: (n) => (n === 1 ? '1 member' : `${n} members`),
	pendingCount: (n) =>
		n === 1 ? '1 person is waiting for approval' : `${n} people are waiting for approval`,
	yourFloor: 'Your floor',
	noFloor: 'None',
	urgentMail: 'E-mail for urgent messages',
	urgentMailHint:
		'You then miss a leak report by e-mail; the message is still on the notice board.',
	manageFloors: 'Manage floors',
	addFloor: 'Add a floor',
	add: 'Add',
	removeFloor: (name) => `Remove floor ${name}`,
	eventsHeading: 'Activities',
	boardHeading: 'Notice board',
	pollsHeading: 'Polls',
	seeAll: 'See all',
	noEvents: 'No activities planned.',
	noPosts: 'There is nothing on the notice board yet.',
	noPolls: 'There are no open polls.',
	forFloor: (name) => `For ${name}`,

	members: 'Members',
	pending: 'Waiting for approval',
	approve: 'Let in',
	approveLabel: (name) => `Let ${name} in`,
	decline: 'Decline',
	declineLabel: (name) => `Decline ${name}`,
	you: 'you',
	noName: 'No name',
	unit: 'House number',
	unitShort: (unit) => `no. ${unit}`,
	roles: { owner: 'Owner', admin: 'Admin', member: 'Member' },
	removeMemberLabel: (name) => `Remove ${name}`,
	removeWarning:
		'This person can no longer open the group. An invitation link that is still valid keeps working; withdraw it if needed.',
	leave: 'Leave group',
	leaveWarning: 'You can no longer open the group after this. A new invitation lets you back in.',
	left: (name) => `You are no longer in ${name}.`,
	makeOwner: 'Make owner',
	makeOwnerLabel: (name) => `Make ${name} the owner`,
	makeOwnerWarning: (name) =>
		`${name} becomes the owner and you an admin. Only ${name} can undo that afterwards.`,
	deleteGroup: 'Delete group',
	deleteGroupWarning:
		'Everything in the group goes, for everyone: members, notice board, chat and reports. It cannot be undone. You can download the group data first, on the Group page.',
	deleteGroupName: (name) => `To confirm, type the name of the group: ${name}`,
	deletedGroup: (name) => `${name} has been deleted.`,

	invite: 'Invite',
	inviteLead: 'Anyone with the link or QR code can join.',
	inviteLeadApproval: 'Anyone with the link or QR code can ask to join.',
	validFor: 'Valid for',
	days: (n) => `${n} days`,
	maxUses: 'How many people',
	makeInvite: 'Make a link and QR code',
	inviteReady: 'Invitation',
	inviteOnce: 'You only see this link now. Copy or print it before you go on.',
	inviteLink: 'Link',
	copy: 'Copy link',
	copied: 'Copied.',
	copyFailed: 'Copying did not work. Select the link and copy it yourself.',
	share: 'Share',
	print: 'Print',
	posterLead: 'Scan the code to join.',
	qrLabel: 'QR code with the invitation link',
	validUntil: (date) => `Valid until ${date}`,
	activeInvites: 'Active invitations',
	noInvites: 'There are no active invitations.',
	madeOn: (date) => `Made ${date}`,
	used: (uses, max) => (max === null ? `Used ${uses} times` : `Used ${uses} of ${max} times`),
	revoke: 'Withdraw',
	revokeLabel: (date) => `Withdraw the invitation of ${date}`,

	joinTitle: 'Invitation',
	join: 'Join',
	askToJoin: 'Ask to join',
	joinApproval: 'An admin lets you in after that.',
	joinSignIn: 'Sign in with your e-mail address first. You come back here afterwards.',
	signIn: 'Sign in',
	badInvite: 'This invitation does not work (any more). Ask the admin for a new one.',
	joined: (name) => `You are in ${name}`,
	joinPending: 'Your request has been sent',
	joinPendingLead: (name) =>
		`An admin of ${name} still has to let you in. After that the group is in your list.`,
	openGroup: 'Open group'
};

const de: typeof nl = {
	account: 'Konto',
	save: 'Speichern',
	remove: 'Entfernen',
	optional: 'kann leer bleiben',

	groupsTitle: 'Deine Gruppen',
	noGroups:
		'Du bist noch in keiner Gruppe. Hast du eine Einladung? Dann öffne den Link oder scanne den QR-Code.',
	waiting: 'Wartet auf Bestätigung',
	newGroup: 'Neue Gruppe',

	groupName: 'Name der Gruppe',
	address: 'Adresse',
	addressHint:
		'Kleinbuchstaben, Ziffern und Bindestriche. Die Adresse kannst du später nicht ändern.',
	type: 'Art der Gruppe',
	types: { building: 'Haus', association: 'Verein', other: 'Andere' },
	floors: 'Etagen',
	floorsHint: 'Eine pro Zeile. Du kannst sie auch später hinzufügen.',
	requireApproval: 'Neue Mitglieder erst bestätigen',
	yourName: 'Dein Name',
	yourNameHint: 'So sehen dich die anderen Mitglieder.',
	create: 'Gruppe erstellen',
	termsHint: 'Für alles, was Mitglieder veröffentlichen, gelten die',
	termsLink: 'Nutzungsbedingungen',
	errors: {
		name: 'Gib einen Namen mit höchstens 80 Zeichen ein.',
		displayName: 'Gib deinen Namen ein, höchstens 60 Zeichen.',
		floors: 'Höchstens 60 Etagen, mit Namen von höchstens 60 Zeichen.',
		unit: 'Die Wohnungsnummer darf höchstens 20 Zeichen lang sein.',
		slugFormat:
			'Die Adresse hat 3 bis 40 Zeichen: Kleinbuchstaben, Ziffern und einzelne Bindestriche dazwischen.',
		slugReserved: 'Diese Adresse ist nicht verfügbar. Wähle eine andere.',
		slugTaken: 'Diese Adresse ist schon vergeben. Wähle eine andere.',
		tooManyGroups: 'Du leitest schon zehn Gruppen. Mehr geht nicht.',
		floor: 'Gib einen Namen mit höchstens 60 Zeichen ein.',
		floorExists: 'Diese Etage gibt es schon.',
		invite: 'Wähle eine Gültigkeit und eine Anzahl zwischen 1 und 1000.',
		notAllowed: 'Das geht nicht (mehr).',
		groupNameMismatch: 'Der Name stimmt nicht. Gib den Namen der Gruppe genau so ein.',
		ownsTooMany: 'Diese Person leitet schon zehn Gruppen. Wähle jemand anderen.',
		tooManyAttempts: 'Zu viele Versuche. Versuch es in einer Viertelstunde noch einmal.'
	},

	navHome: 'Gruppe',
	navBoard: 'Pinnwand',
	navChat: 'Chat',
	navEvents: 'Kalender',
	navPolls: 'Umfragen',
	navItems: 'Leihecke',
	navBuilding: 'Gebäude',
	navMembers: 'Mitglieder',
	navInvite: 'Einladen',
	navReports: 'Meldungen',
	newCount: (n: number) => (n > 9 ? '9+' : String(n)),
	newBoardLabel: (n: number) =>
		n > 9 ? 'mehr als 9 neue Nachrichten' : n === 1 ? '1 neue Nachricht' : `${n} neue Nachrichten`,
	newChatLabel: (n: number) =>
		n > 9
			? 'mehr als 9 neue Chatnachrichten'
			: n === 1
				? '1 neue Chatnachricht'
				: `${n} neue Chatnachrichten`,
	newEventsLabel: (n: number) =>
		n > 9 ? 'mehr als 9 neue Aktivitäten' : n === 1 ? '1 neue Aktivität' : `${n} neue Aktivitäten`,
	isNew: 'Neu',
	allGroups: 'Alle deine Gruppen',
	memberCount: (n) => (n === 1 ? '1 Mitglied' : `${n} Mitglieder`),
	pendingCount: (n) =>
		n === 1 ? '1 Person wartet auf Bestätigung' : `${n} Personen warten auf Bestätigung`,
	yourFloor: 'Deine Etage',
	noFloor: 'Keine',
	urgentMail: 'E-Mail bei dringenden Nachrichten',
	urgentMailHint:
		'Ohne sie bekommst du zum Beispiel bei einem Wasserschaden keine E-Mail; die Nachricht hängt trotzdem an der Pinnwand.',
	manageFloors: 'Etagen verwalten',
	addFloor: 'Etage hinzufügen',
	add: 'Hinzufügen',
	removeFloor: (name) => `Etage ${name} entfernen`,
	eventsHeading: 'Aktivitäten',
	boardHeading: 'Pinnwand',
	pollsHeading: 'Umfragen',
	seeAll: 'Alles ansehen',
	noEvents: 'Keine Aktivitäten geplant.',
	noPosts: 'An der Pinnwand hängt noch nichts.',
	noPolls: 'Es gibt keine offenen Umfragen.',
	forFloor: (name) => `Für ${name}`,

	members: 'Mitglieder',
	pending: 'Wartet auf Bestätigung',
	approve: 'Aufnehmen',
	approveLabel: (name) => `${name} aufnehmen`,
	decline: 'Ablehnen',
	declineLabel: (name) => `${name} ablehnen`,
	you: 'du',
	noName: 'Ohne Namen',
	unit: 'Wohnungsnummer',
	unitShort: (unit) => `Nr. ${unit}`,
	roles: { owner: 'Leitung', admin: 'Verwaltung', member: 'Mitglied' },
	removeMemberLabel: (name) => `${name} entfernen`,
	removeWarning:
		'Diese Person hat dann keinen Zugang mehr zur Gruppe. Ein noch gültiger Einladungslink funktioniert weiter; zieh ihn bei Bedarf zurück.',
	leave: 'Gruppe verlassen',
	leaveWarning:
		'Danach hast du keinen Zugang mehr zur Gruppe. Mit einer neuen Einladung kannst du zurückkommen.',
	left: (name) => `Du bist nicht mehr in ${name}.`,
	makeOwner: 'Leitung übergeben',
	makeOwnerLabel: (name) => `Leitung übergeben an ${name}`,
	makeOwnerWarning: (name) =>
		`${name} übernimmt die Leitung, und du bleibst in der Verwaltung. Nur ${name} kann das danach rückgängig machen.`,
	deleteGroup: 'Gruppe löschen',
	deleteGroupWarning:
		'Alles in der Gruppe wird gelöscht, für alle: Mitglieder, Pinnwand, Chat und Meldungen. Das lässt sich nicht rückgängig machen. Die Daten der Gruppe kannst du vorher auf der Seite Gruppe herunterladen.',
	deleteGroupName: (name) => `Gib zur Bestätigung den Namen der Gruppe ein: ${name}`,
	deletedGroup: (name) => `${name} wurde gelöscht.`,

	invite: 'Einladen',
	inviteLead: 'Wer den Link oder QR-Code hat, kann Mitglied werden.',
	inviteLeadApproval: 'Wer den Link oder QR-Code hat, kann eine Mitgliedschaft anfragen.',
	validFor: 'Gültig',
	days: (n) => `${n} Tage`,
	maxUses: 'Wie viele Personen',
	makeInvite: 'Link und QR-Code erstellen',
	inviteReady: 'Einladung',
	inviteOnce: 'Diesen Link siehst du nur jetzt. Kopiere oder drucke ihn, bevor du weitermachst.',
	inviteLink: 'Link',
	copy: 'Link kopieren',
	copied: 'Kopiert.',
	copyFailed: 'Das Kopieren hat nicht geklappt. Markiere den Link und kopiere ihn selbst.',
	share: 'Teilen',
	print: 'Drucken',
	posterLead: 'Scanne den Code, um Mitglied zu werden.',
	qrLabel: 'QR-Code mit dem Einladungslink',
	validUntil: (date) => `Gültig bis einschließlich ${date}`,
	activeInvites: 'Laufende Einladungen',
	noInvites: 'Es gibt keine laufenden Einladungen.',
	madeOn: (date) => `Erstellt am ${date}`,
	used: (uses, max) => (max === null ? `${uses}-mal genutzt` : `${uses} von ${max} genutzt`),
	revoke: 'Zurückziehen',
	revokeLabel: (date) => `Einladung vom ${date} zurückziehen`,

	joinTitle: 'Einladung',
	join: 'Mitglied werden',
	askToJoin: 'Mitgliedschaft anfragen',
	joinApproval: 'Danach musst du noch aufgenommen werden.',
	joinSignIn: 'Logge dich erst mit deiner E-Mail-Adresse ein. Danach kommst du hierher zurück.',
	signIn: 'Einloggen',
	badInvite: 'Diese Einladung funktioniert nicht (mehr). Bitte in der Gruppe um eine neue.',
	joined: (name) => `Du bist in ${name}`,
	joinPending: 'Deine Anfrage wurde gesendet',
	joinPendingLead: (name) =>
		`Die Verwaltung von ${name} muss dich noch aufnehmen. Danach steht die Gruppe bei deinen Gruppen.`,
	openGroup: 'Gruppe öffnen'
};

const fr: typeof nl = {
	account: 'Compte',
	save: 'Enregistrer',
	remove: 'Supprimer',
	optional: 'peut rester vide',

	groupsTitle: 'Vos groupes',
	noGroups:
		'Vous ne faites encore partie d’aucun groupe. Vous avez une invitation ? Ouvrez le lien ou scannez le code QR.',
	waiting: 'En attente d’approbation',
	newGroup: 'Nouveau groupe',

	groupName: 'Nom du groupe',
	address: 'Adresse',
	addressHint:
		'Lettres minuscules, chiffres et tirets. L’adresse ne peut pas être modifiée plus tard.',
	type: 'Type de groupe',
	types: { building: 'Immeuble', association: 'Association', other: 'Autre' },
	floors: 'Étages',
	floorsHint: 'Un par ligne. Vous pouvez aussi les ajouter plus tard.',
	requireApproval: 'Approuver d’abord les nouveaux membres',
	yourName: 'Votre nom',
	yourNameHint: 'C’est ainsi que les autres membres vous voient.',
	create: 'Créer le groupe',
	termsHint: 'Tout ce que publient les membres est soumis aux',
	termsLink: 'conditions',
	errors: {
		name: 'Saisissez un nom de 80 caractères au maximum.',
		displayName: 'Saisissez votre nom, 60 caractères au maximum.',
		floors: '60 étages au maximum, avec des noms de 60 caractères au maximum.',
		unit: 'Le numéro de logement peut comporter 20 caractères au maximum.',
		slugFormat:
			'L’adresse comporte 3 à 40 caractères : lettres minuscules, chiffres et tirets simples entre eux.',
		slugReserved: 'Cette adresse n’est pas disponible. Choisissez-en une autre.',
		slugTaken: 'Cette adresse est déjà utilisée. Choisissez-en une autre.',
		tooManyGroups: 'Vous gérez déjà dix groupes, c’est le maximum.',
		floor: 'Saisissez un nom de 60 caractères au maximum.',
		floorExists: 'Cet étage existe déjà.',
		invite: 'Choisissez une durée de validité et un nombre entre 1 et 1000.',
		notAllowed: 'Ce n’est pas possible (plus).',
		groupNameMismatch: 'Le nom ne correspond pas. Saisissez exactement le nom du groupe.',
		ownsTooMany: 'Cette personne gère déjà dix groupes. Choisissez quelqu’un d’autre.',
		tooManyAttempts: 'Trop de tentatives. Réessayez dans un quart d’heure.'
	},

	navHome: 'Groupe',
	navBoard: 'Tableau d’affichage',
	navChat: 'Chat',
	navEvents: 'Calendrier',
	navPolls: 'Sondages',
	navItems: 'Prêt',
	navBuilding: 'Immeuble',
	navMembers: 'Membres',
	navInvite: 'Inviter',
	navReports: 'Signalements',
	newCount: (n) => (n > 9 ? '9+' : String(n)),
	newBoardLabel: (n) =>
		n > 9
			? 'plus de 9 nouveaux messages'
			: n === 1
				? '1 nouveau message'
				: `${n} nouveaux messages`,
	newChatLabel: (n) =>
		n > 9
			? 'plus de 9 nouveaux messages dans le chat'
			: n === 1
				? '1 nouveau message dans le chat'
				: `${n} nouveaux messages dans le chat`,
	newEventsLabel: (n) =>
		n > 9
			? 'plus de 9 nouvelles activités'
			: n === 1
				? '1 nouvelle activité'
				: `${n} nouvelles activités`,
	isNew: 'Nouveau',
	allGroups: 'Tous vos groupes',
	memberCount: (n) => (n === 1 ? '1 membre' : `${n} membres`),
	pendingCount: (n) =>
		n === 1 ? '1 personne attend une approbation' : `${n} personnes attendent une approbation`,
	yourFloor: 'Votre étage',
	noFloor: 'Aucun',
	urgentMail: 'E-mail pour les messages urgents',
	urgentMailHint:
		'Vous manquez alors un signalement de fuite par e-mail ; le message reste sur le tableau d’affichage.',
	manageFloors: 'Gérer les étages',
	addFloor: 'Ajouter un étage',
	add: 'Ajouter',
	removeFloor: (name) => `Supprimer l’étage ${name}`,
	eventsHeading: 'Activités',
	boardHeading: 'Tableau d’affichage',
	pollsHeading: 'Sondages',
	seeAll: 'Tout voir',
	noEvents: 'Aucune activité prévue.',
	noPosts: 'Il n’y a encore rien sur le tableau d’affichage.',
	noPolls: 'Il n’y a aucun sondage ouvert.',
	forFloor: (name) => `Pour ${name}`,

	members: 'Membres',
	pending: 'En attente d’approbation',
	approve: 'Accepter',
	approveLabel: (name) => `Accepter ${name}`,
	decline: 'Refuser',
	declineLabel: (name) => `Refuser ${name}`,
	you: 'vous',
	noName: 'Sans nom',
	unit: 'Numéro de logement',
	unitShort: (unit) => `n° ${unit}`,
	roles: { owner: 'Propriétaire', admin: 'Administrateur', member: 'Membre' },
	removeMemberLabel: (name) => `Supprimer ${name}`,
	removeWarning:
		'Cette personne n’a plus accès au groupe. Un lien d’invitation encore valable continue de fonctionner ; retirez-le si nécessaire.',
	leave: 'Quitter le groupe',
	leaveWarning:
		'Vous n’aurez plus accès au groupe après cela. Vous pouvez revenir avec une nouvelle invitation.',
	left: (name) => `Vous ne faites plus partie de ${name}.`,
	makeOwner: 'Faire propriétaire',
	makeOwnerLabel: (name) => `Faire de ${name} le propriétaire`,
	makeOwnerWarning: (name) =>
		`${name} devient propriétaire et vous administrateur. Seul ${name} peut ensuite annuler cela.`,
	deleteGroup: 'Supprimer le groupe',
	deleteGroupWarning:
		'Tout dans le groupe disparaît, pour tout le monde : membres, tableau d’affichage, chat et signalements. Cette action est irréversible. Vous pouvez d’abord télécharger les données du groupe sur la page Groupe.',
	deleteGroupName: (name) => `Pour confirmer, saisissez le nom du groupe : ${name}`,
	deletedGroup: (name) => `${name} a été supprimé.`,

	invite: 'Inviter',
	inviteLead: 'Quiconque a le lien ou le code QR peut devenir membre.',
	inviteLeadApproval: 'Quiconque a le lien ou le code QR peut demander à devenir membre.',
	validFor: 'Valable',
	days: (n) => `${n} jours`,
	maxUses: 'Combien de personnes',
	makeInvite: 'Créer un lien et un code QR',
	inviteReady: 'Invitation',
	inviteOnce: 'Vous ne voyez ce lien que maintenant. Copiez-le ou imprimez-le avant de continuer.',
	inviteLink: 'Lien',
	copy: 'Copier le lien',
	copied: 'Copié.',
	copyFailed: 'La copie n’a pas fonctionné. Sélectionnez le lien et copiez-le vous-même.',
	share: 'Partager',
	print: 'Imprimer',
	posterLead: 'Scannez le code pour devenir membre.',
	qrLabel: 'Code QR avec le lien d’invitation',
	validUntil: (date) => `Valable jusqu’au ${date} inclus`,
	activeInvites: 'Invitations en cours',
	noInvites: 'Il n’y a aucune invitation en cours.',
	madeOn: (date) => `Créée le ${date}`,
	used: (uses, max) =>
		max === null ? `${uses} fois utilisée` : `${uses} fois utilisée sur ${max}`,
	revoke: 'Retirer',
	revokeLabel: (date) => `Retirer l’invitation du ${date}`,

	joinTitle: 'Invitation',
	join: 'Devenir membre',
	askToJoin: 'Demander à devenir membre',
	joinApproval: 'Un administrateur vous acceptera ensuite.',
	joinSignIn: 'Connectez-vous d’abord avec votre adresse e-mail. Vous reviendrez ensuite ici.',
	signIn: 'Se connecter',
	badInvite:
		'Cette invitation ne fonctionne pas (plus). Demandez-en une nouvelle à l’administrateur.',
	joined: (name) => `Vous faites partie de ${name}`,
	joinPending: 'Votre demande a été envoyée',
	joinPendingLead: (name) =>
		`Un administrateur de ${name} doit encore vous accepter. Ensuite, le groupe apparaîtra dans vos groupes.`,
	openGroup: 'Ouvrir le groupe'
};

const es: typeof nl = {
	account: 'Cuenta',
	save: 'Guardar',
	remove: 'Eliminar',
	optional: 'puede quedar vacío',

	groupsTitle: 'Tus grupos',
	noGroups:
		'Todavía no estás en ningún grupo. ¿Tienes una invitación? Abre el enlace o escanea el código QR.',
	waiting: 'Pendiente de aprobación',
	newGroup: 'Grupo nuevo',

	groupName: 'Nombre del grupo',
	address: 'Dirección',
	addressHint: 'Letras minúsculas, cifras y guiones. Más adelante no podrás cambiar la dirección.',
	type: 'Tipo de grupo',
	types: { building: 'Edificio', association: 'Asociación', other: 'Otro' },
	floors: 'Plantas',
	floorsHint: 'Una por línea. También puedes añadirlas más tarde.',
	requireApproval: 'Aprobar primero a los miembros nuevos',
	yourName: 'Tu nombre',
	yourNameHint: 'Así te ven los demás miembros.',
	create: 'Crear grupo',
	termsHint: 'Todo lo que publican los miembros está sujeto a las',
	termsLink: 'condiciones',
	errors: {
		name: 'Escribe un nombre de 80 caracteres como máximo.',
		displayName: 'Escribe tu nombre, de 60 caracteres como máximo.',
		floors: 'Como máximo 60 plantas, con nombres de 60 caracteres como máximo.',
		unit: 'El número de vivienda puede tener 20 caracteres como máximo.',
		slugFormat:
			'La dirección tiene de 3 a 40 caracteres: letras minúsculas, cifras y guiones sencillos entre ellas.',
		slugReserved: 'Esta dirección no está disponible. Elige otra.',
		slugTaken: 'Esta dirección ya está en uso. Elige otra.',
		tooManyGroups: 'Ya gestionas diez grupos, que es el máximo.',
		floor: 'Escribe un nombre de 60 caracteres como máximo.',
		floorExists: 'Esta planta ya existe.',
		invite: 'Elige una duración de validez y un número entre 1 y 1000.',
		notAllowed: 'Esto (ya) no es posible.',
		groupNameMismatch: 'El nombre no coincide. Escribe exactamente el nombre del grupo.',
		ownsTooMany: 'Esta persona ya gestiona diez grupos. Elige a otra.',
		tooManyAttempts: 'Demasiados intentos. Vuelve a intentarlo dentro de un cuarto de hora.'
	},

	navHome: 'Grupo',
	navBoard: 'Tablón',
	navChat: 'Chat',
	navEvents: 'Agenda',
	navPolls: 'Encuestas',
	navItems: 'Préstamos',
	navBuilding: 'Edificio',
	navMembers: 'Miembros',
	navInvite: 'Invitar',
	navReports: 'Avisos',
	newCount: (n) => (n > 9 ? '9+' : String(n)),
	newBoardLabel: (n) =>
		n > 9 ? 'más de 9 mensajes nuevos' : n === 1 ? '1 mensaje nuevo' : `${n} mensajes nuevos`,
	newChatLabel: (n) =>
		n > 9
			? 'más de 9 mensajes nuevos en el chat'
			: n === 1
				? '1 mensaje nuevo en el chat'
				: `${n} mensajes nuevos en el chat`,
	newEventsLabel: (n) =>
		n > 9
			? 'más de 9 actividades nuevas'
			: n === 1
				? '1 actividad nueva'
				: `${n} actividades nuevas`,
	isNew: 'Nuevo',
	allGroups: 'Todos tus grupos',
	memberCount: (n) => (n === 1 ? '1 miembro' : `${n} miembros`),
	pendingCount: (n) =>
		n === 1 ? '1 persona espera aprobación' : `${n} personas esperan aprobación`,
	yourFloor: 'Tu planta',
	noFloor: 'Ninguna',
	urgentMail: 'Correo para mensajes urgentes',
	urgentMailHint:
		'Así te pierdes por correo el aviso de una fuga de agua; el mensaje sigue en el tablón.',
	manageFloors: 'Gestionar plantas',
	addFloor: 'Añadir planta',
	add: 'Añadir',
	removeFloor: (name) => `Eliminar la planta ${name}`,
	eventsHeading: 'Actividades',
	boardHeading: 'Tablón',
	pollsHeading: 'Encuestas',
	seeAll: 'Ver todo',
	noEvents: 'No hay ninguna actividad prevista.',
	noPosts: 'Todavía no hay nada en el tablón.',
	noPolls: 'No hay ninguna encuesta abierta.',
	forFloor: (name) => `Para ${name}`,

	members: 'Miembros',
	pending: 'Pendiente de aprobación',
	approve: 'Aceptar',
	approveLabel: (name) => `Aceptar a ${name}`,
	decline: 'Rechazar',
	declineLabel: (name) => `Rechazar a ${name}`,
	you: 'tú',
	noName: 'Sin nombre',
	unit: 'Número de vivienda',
	unitShort: (unit) => `n.º ${unit}`,
	roles: { owner: 'Propietario', admin: 'Administrador', member: 'Miembro' },
	removeMemberLabel: (name) => `Eliminar a ${name}`,
	removeWarning:
		'Esta persona deja de tener acceso al grupo. Una invitación que siga siendo válida seguirá funcionando; retírala si hace falta.',
	leave: 'Salir del grupo',
	leaveWarning: 'Después ya no tendrás acceso al grupo. Puedes volver con una invitación nueva.',
	left: (name) => `Ya no formas parte de ${name}.`,
	makeOwner: 'Hacer propietario',
	makeOwnerLabel: (name) => `Hacer propietario a ${name}`,
	makeOwnerWarning: (name) =>
		`${name} pasa a ser propietario y tú administrador. Después solo ${name} puede deshacerlo.`,
	deleteGroup: 'Eliminar grupo',
	deleteGroupWarning:
		'Todo lo que hay en el grupo desaparece, para todos: miembros, tablón, chat y avisos. No se puede deshacer. Antes puedes descargar los datos del grupo en la página Grupo.',
	deleteGroupName: (name) => `Para confirmar, escribe el nombre del grupo: ${name}`,
	deletedGroup: (name) => `${name} se ha eliminado.`,

	invite: 'Invitar',
	inviteLead: 'Cualquiera que tenga el enlace o el código QR puede hacerse miembro.',
	inviteLeadApproval: 'Cualquiera que tenga el enlace o el código QR puede pedir ser miembro.',
	validFor: 'Válida durante',
	days: (n) => `${n} días`,
	maxUses: 'Cuántas personas',
	makeInvite: 'Crear enlace y código QR',
	inviteReady: 'Invitación',
	inviteOnce: 'Solo ves este enlace ahora. Cópialo o imprímelo antes de continuar.',
	inviteLink: 'Enlace',
	copy: 'Copiar enlace',
	copied: 'Copiado.',
	copyFailed: 'No se ha podido copiar. Selecciona el enlace y cópialo tú mismo.',
	share: 'Compartir',
	print: 'Imprimir',
	posterLead: 'Escanea el código para hacerte miembro.',
	qrLabel: 'Código QR con el enlace de invitación',
	validUntil: (date) => `Válida hasta el ${date} incluido`,
	activeInvites: 'Invitaciones activas',
	noInvites: 'No hay ninguna invitación activa.',
	madeOn: (date) => `Creada el ${date}`,
	used: (uses, max) => (max === null ? `Usada ${uses} veces` : `Usada ${uses} de ${max} veces`),
	revoke: 'Retirar',
	revokeLabel: (date) => `Retirar la invitación del ${date}`,

	joinTitle: 'Invitación',
	join: 'Hacerse miembro',
	askToJoin: 'Pedir ser miembro',
	joinApproval: 'Después te aceptará un administrador.',
	joinSignIn: 'Primero inicia sesión con tu correo electrónico. Después volverás aquí.',
	signIn: 'Iniciar sesión',
	badInvite: 'Esta invitación (ya) no funciona. Pide una nueva al administrador.',
	joined: (name) => `Formas parte de ${name}`,
	joinPending: 'Tu solicitud se ha enviado',
	joinPendingLead: (name) =>
		`Un administrador de ${name} todavía tiene que aceptarte. Después el grupo aparecerá en tus grupos.`,
	openGroup: 'Abrir grupo'
};

const it: typeof nl = {
	account: 'Account',
	save: 'Salva',
	remove: 'Elimina',
	optional: 'può restare vuoto',

	groupsTitle: 'I tuoi gruppi',
	noGroups:
		'Non fai ancora parte di nessun gruppo. Hai un invito? Apri il link o scansiona il codice QR.',
	waiting: 'In attesa di approvazione',
	newGroup: 'Nuovo gruppo',

	groupName: 'Nome del gruppo',
	address: 'Indirizzo',
	addressHint: 'Lettere minuscole, numeri e trattini. In seguito non potrai cambiare l’indirizzo.',
	type: 'Tipo di gruppo',
	types: { building: 'Edificio', association: 'Associazione', other: 'Altro' },
	floors: 'Piani',
	floorsHint: 'Uno per riga. Puoi anche aggiungerli più tardi.',
	requireApproval: 'Approva prima i nuovi membri',
	yourName: 'Il tuo nome',
	yourNameHint: 'È così che ti vedono gli altri membri.',
	create: 'Crea il gruppo',
	termsHint: 'Tutto ciò che pubblicano i membri è soggetto alle',
	termsLink: 'condizioni',
	errors: {
		name: 'Inserisci un nome di al massimo 80 caratteri.',
		displayName: 'Inserisci il tuo nome, al massimo 60 caratteri.',
		floors: 'Al massimo 60 piani, con nomi di al massimo 60 caratteri.',
		unit: 'Il numero dell’appartamento può avere al massimo 20 caratteri.',
		slugFormat:
			'L’indirizzo ha da 3 a 40 caratteri: lettere minuscole, numeri e trattini singoli tra di essi.',
		slugReserved: 'Questo indirizzo non è disponibile. Scegline un altro.',
		slugTaken: 'Questo indirizzo è già in uso. Scegline un altro.',
		tooManyGroups: 'Gestisci già dieci gruppi, che è il massimo.',
		floor: 'Inserisci un nome di al massimo 60 caratteri.',
		floorExists: 'Questo piano esiste già.',
		invite: 'Scegli una durata di validità e un numero tra 1 e 1000.',
		notAllowed: 'Questo non è (più) possibile.',
		groupNameMismatch: 'Il nome non corrisponde. Scrivi esattamente il nome del gruppo.',
		ownsTooMany: 'Questa persona gestisce già dieci gruppi. Scegline un’altra.',
		tooManyAttempts: 'Troppi tentativi. Riprova tra un quarto d’ora.'
	},

	navHome: 'Gruppo',
	navBoard: 'Bacheca',
	navChat: 'Chat',
	navEvents: 'Calendario',
	navPolls: 'Sondaggi',
	navItems: 'Prestiti',
	navBuilding: 'Edificio',
	navMembers: 'Membri',
	navInvite: 'Invita',
	navReports: 'Segnalazioni',
	newCount: (n) => (n > 9 ? '9+' : String(n)),
	newBoardLabel: (n) =>
		n > 9 ? 'più di 9 nuovi messaggi' : n === 1 ? '1 nuovo messaggio' : `${n} nuovi messaggi`,
	newChatLabel: (n) =>
		n > 9
			? 'più di 9 nuovi messaggi nella chat'
			: n === 1
				? '1 nuovo messaggio nella chat'
				: `${n} nuovi messaggi nella chat`,
	newEventsLabel: (n) =>
		n > 9 ? 'più di 9 nuove attività' : n === 1 ? '1 nuova attività' : `${n} nuove attività`,
	isNew: 'Nuovo',
	allGroups: 'Tutti i tuoi gruppi',
	memberCount: (n) => (n === 1 ? '1 membro' : `${n} membri`),
	pendingCount: (n) =>
		n === 1 ? '1 persona attende l’approvazione' : `${n} persone attendono l’approvazione`,
	yourFloor: 'Il tuo piano',
	noFloor: 'Nessuno',
	urgentMail: 'E-mail per i messaggi urgenti',
	urgentMailHint:
		'Così non ricevi per e-mail la segnalazione di una perdita d’acqua; il messaggio resta in bacheca.',
	manageFloors: 'Gestisci i piani',
	addFloor: 'Aggiungi un piano',
	add: 'Aggiungi',
	removeFloor: (name) => `Elimina il piano ${name}`,
	eventsHeading: 'Attività',
	boardHeading: 'Bacheca',
	pollsHeading: 'Sondaggi',
	seeAll: 'Vedi tutto',
	noEvents: 'Nessuna attività in programma.',
	noPosts: 'In bacheca non c’è ancora niente.',
	noPolls: 'Non ci sono sondaggi aperti.',
	forFloor: (name) => `Per ${name}`,

	members: 'Membri',
	pending: 'In attesa di approvazione',
	approve: 'Accetta',
	approveLabel: (name) => `Accetta ${name}`,
	decline: 'Rifiuta',
	declineLabel: (name) => `Rifiuta ${name}`,
	you: 'tu',
	noName: 'Senza nome',
	unit: 'Numero dell’appartamento',
	unitShort: (unit) => `n. ${unit}`,
	roles: { owner: 'Proprietario', admin: 'Amministratore', member: 'Membro' },
	removeMemberLabel: (name) => `Rimuovi ${name}`,
	removeWarning:
		'Questa persona non ha più accesso al gruppo. Un invito ancora valido continua a funzionare; ritiralo se serve.',
	leave: 'Esci dal gruppo',
	leaveWarning: 'Dopo non avrai più accesso al gruppo. Puoi tornare con un nuovo invito.',
	left: (name) => `Non fai più parte di ${name}.`,
	makeOwner: 'Rendi proprietario',
	makeOwnerLabel: (name) => `Rendi ${name} proprietario`,
	makeOwnerWarning: (name) =>
		`${name} diventa proprietario e tu amministratore. Poi solo ${name} può annullarlo.`,
	deleteGroup: 'Elimina il gruppo',
	deleteGroupWarning:
		'Tutto ciò che è nel gruppo scompare, per tutti: membri, bacheca, chat e segnalazioni. Non si può annullare. Prima puoi scaricare i dati del gruppo dalla pagina Gruppo.',
	deleteGroupName: (name) => `Per confermare, scrivi il nome del gruppo: ${name}`,
	deletedGroup: (name) => `${name} è stato eliminato.`,

	invite: 'Invita',
	inviteLead: 'Chiunque abbia il link o il codice QR può diventare membro.',
	inviteLeadApproval: 'Chiunque abbia il link o il codice QR può chiedere di diventare membro.',
	validFor: 'Valido per',
	days: (n) => `${n} giorni`,
	maxUses: 'Quante persone',
	makeInvite: 'Crea link e codice QR',
	inviteReady: 'Invito',
	inviteOnce: 'Vedi questo link solo adesso. Copialo o stampalo prima di continuare.',
	inviteLink: 'Link',
	copy: 'Copia il link',
	copied: 'Copiato.',
	copyFailed: 'La copia non è riuscita. Seleziona il link e copialo tu stesso.',
	share: 'Condividi',
	print: 'Stampa',
	posterLead: 'Scansiona il codice per diventare membro.',
	qrLabel: 'Codice QR con il link di invito',
	validUntil: (date) => `Valido fino al ${date} compreso`,
	activeInvites: 'Inviti attivi',
	noInvites: 'Non ci sono inviti attivi.',
	madeOn: (date) => `Creato il ${date}`,
	used: (uses, max) => (max === null ? `Usato ${uses} volte` : `Usato ${uses} volte su ${max}`),
	revoke: 'Ritira',
	revokeLabel: (date) => `Ritira l’invito del ${date}`,

	joinTitle: 'Invito',
	join: 'Diventa membro',
	askToJoin: 'Chiedi di diventare membro',
	joinApproval: 'Poi un amministratore ti accetterà.',
	joinSignIn: 'Accedi prima con il tuo indirizzo e-mail. Poi tornerai qui.',
	signIn: 'Accedi',
	badInvite: 'Questo invito non funziona (più). Chiedine uno nuovo all’amministratore.',
	joined: (name) => `Fai parte di ${name}`,
	joinPending: 'La tua richiesta è stata inviata',
	joinPendingLead: (name) =>
		`Un amministratore di ${name} deve ancora accettarti. Poi il gruppo comparirà tra i tuoi gruppi.`,
	openGroup: 'Apri il gruppo'
};

export const groupText: Record<Lang, typeof nl> = { nl, en, de, fr, es, it };
export type GroupError = keyof typeof nl.errors;

/** A date such as 16 dec 2026, the same on the server and in the browser. */
export function formatDay(date: Date, lang: Lang): string {
	return new Intl.DateTimeFormat(locales[lang], {
		dateStyle: 'medium',
		timeZone: 'Europe/Amsterdam'
	}).format(date);
}

/** A moment such as 16 dec 2026, 14:05. */
export function formatMoment(date: Date, lang: Lang): string {
	return new Intl.DateTimeFormat(locales[lang], {
		dateStyle: 'medium',
		timeStyle: 'short',
		timeZone: 'Europe/Amsterdam'
	}).format(date);
}
