// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for groups, members and invitations, in Dutch, English, German and French; see login.ts. */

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

export const groupText: Record<Lang, typeof nl> = { nl, en, de, fr };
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
