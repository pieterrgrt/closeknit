// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Texts for signing in, in Dutch, English, German and French. The full i18n setup
 * (eight languages) comes later in M1; these move there.
 */

export const langs = ['nl', 'en', 'de', 'fr'] as const;
export type Lang = (typeof langs)[number];
/** The language in an address, if it was picked by hand. */
export type LangQuery = '' | `?lang=${Lang}`;

export const isLang = (value: string | null): value is Lang =>
	(langs as readonly (string | null)[]).includes(value);

/** What `Intl` formats dates and times with. */
export const locales: Record<Lang, string> = { nl: 'nl-NL', en: 'en-GB', de: 'de-DE', fr: 'fr-FR' };

/** Keeps a language in an address; English needs nothing, it is what a page falls back to. */
export const keepLang = (lang: Lang): LangQuery => (lang === 'en' ? '' : `?lang=${lang}`);

/** `?lang=` wins; otherwise the first of ours in Accept-Language; otherwise English. */
export function pickLang(query: string | null, acceptLanguage: string | null): Lang {
	if (isLang(query)) return query;
	for (const part of (acceptLanguage ?? '').split(',')) {
		const tag = part.split(';')[0]!.trim().toLowerCase().split('-')[0]!;
		if (isLang(tag)) return tag;
	}
	return 'en';
}

export const loginText = {
	nl: {
		title: 'Inloggen',
		heading: 'Inloggen',
		lead: 'Je krijgt een link per e-mail. Geen wachtwoord nodig.',
		emailLabel: 'E-mailadres',
		send: 'Stuur me een inloglink',
		sentHeading: 'Kijk in je mail',
		sent: (email: string) =>
			`Als ${email} een geldig adres is, staat er nu een link in je mail. Hij is 15 minuten geldig en werkt één keer.`,
		otherAddress: 'Ander adres',
		invalidEmail: 'Dit is geen geldig e-mailadres.',
		tooMany: 'Te veel aanvragen. Probeer het over een kwartier opnieuw.',
		mailDown: 'De mail kan nu niet verstuurd worden. Probeer het later opnieuw.',
		confirmHeading: 'Inloggen bevestigen',
		confirmLead: 'Druk op de knop om in te loggen op dit apparaat.',
		confirm: 'Inloggen',
		badLink: 'Deze link is verlopen of al gebruikt. Vraag een nieuwe aan.',
		newLink: 'Nieuwe link aanvragen',
		signedInHeading: 'Je bent ingelogd',
		signedInAs: 'Ingelogd als',
		yourGroups: 'Je groepen',
		profileHeading: 'Je profiel',
		displayNameLabel: 'Je naam',
		saveName: 'Naam opslaan',
		nameSaved: 'Je naam is opgeslagen.',
		invalidDisplayName: 'Vul een naam in van hoogstens 60 tekens.',
		privacyNote: 'Wat we met je adres doen:',
		privacyLink: 'privacyverklaring',
		dataHeading: 'Je gegevens',
		dataLead: 'Download je profiel, passkeys, berichten, chat en meldingen als JSON.',
		downloadData: 'Gegevens downloaden',
		otherSessionsHeading: 'Andere apparaten',
		otherSessionsLead: 'Log alle apparaten behalve dit apparaat uit.',
		signOutElsewhere: 'Overal elders uitloggen',
		signedOutElsewhere: 'De andere apparaten zijn uitgelogd.',
		signOut: 'Uitloggen',
		deleteHeading: 'Account verwijderen',
		deleteLead:
			'Weg gaan je profiel, passkeys, lidmaatschappen, berichten met de reacties van anderen erop, je eigen reacties, je chatberichten, en de meldingen die je deed of die over jou gaan. Dit is niet terug te draaien.',
		deleteDownload: 'Eerst je gegevens downloaden',
		deleteConfirm: 'Ik begrijp dat dit niet terug te draaien is',
		deleteAccount: 'Account verwijderen',
		deleteNotConfirmed: 'Zet eerst het vinkje.',
		deleteTooMany: 'Te veel pogingen. Probeer het over een kwartier opnieuw.',
		deleteOwner:
			'Je bent nog eigenaar van een groep. Maak eerst een ander lid eigenaar, of verwijder de groep.',
		deleteTransfer: 'Overdragen',
		deleteTransferLabel: (name: string) => `${name} overdragen`,
		deleteGroup: 'Groep verwijderen',
		deleteGroupLabel: (name: string) => `Groep ${name} verwijderen`,
		deletedHeading: 'Je account is verwijderd',
		deletedLead: 'Alles wat erbij hoorde is weg. Je bent uitgelogd.',
		toHome: 'Naar de startpagina',
		passkeyOr: 'of',
		passkeySignIn: 'Inloggen met een passkey',
		passkeyFailed:
			'Inloggen met een passkey lukte niet. Probeer het opnieuw of vraag een link aan.',
		passkeysHeading: 'Passkeys',
		passkeysLead:
			'Met een passkey log je voortaan in met je gezicht, vingerafdruk of pincode, zonder mail.',
		passkeysNone: 'Je hebt nog geen passkey.',
		passkeyAdd: 'Passkey toevoegen',
		passkeyAdded: 'Passkey toegevoegd.',
		passkeyAddFailed: 'De passkey is niet toegevoegd.',
		passkeyDelete: 'Verwijderen',
		passkeyDeleteLabel: (name: string) => `Passkey ${name} verwijderen`,
		passkeyMeta: (created: string, used: string | null) =>
			used
				? `Toegevoegd ${created}, laatst gebruikt ${used}`
				: `Toegevoegd ${created}, nog niet gebruikt`,
		mailSubject: 'Je inloglink voor Pantoffel',
		mailBody: (link: string) =>
			`Hallo,\n\nMet deze link log je in bij Pantoffel:\n\n${link}\n\nDe link is 15 minuten geldig en werkt één keer. Heb je niet om een link gevraagd? Dan kun je deze mail negeren.\n`
	},
	en: {
		title: 'Sign in',
		heading: 'Sign in',
		lead: 'You get a link by e-mail. No password needed.',
		emailLabel: 'E-mail address',
		send: 'Send me a sign-in link',
		sentHeading: 'Check your e-mail',
		sent: (email: string) =>
			`If ${email} is a valid address, a link is now in your inbox. It is valid for 15 minutes and works once.`,
		otherAddress: 'Different address',
		invalidEmail: 'This is not a valid e-mail address.',
		tooMany: 'Too many requests. Try again in a quarter of an hour.',
		mailDown: 'The e-mail cannot be sent right now. Try again later.',
		confirmHeading: 'Confirm sign-in',
		confirmLead: 'Press the button to sign in on this device.',
		confirm: 'Sign in',
		badLink: 'This link has expired or was already used. Request a new one.',
		newLink: 'Request a new link',
		signedInHeading: 'You are signed in',
		signedInAs: 'Signed in as',
		yourGroups: 'Your groups',
		profileHeading: 'Your profile',
		displayNameLabel: 'Your name',
		saveName: 'Save name',
		nameSaved: 'Your name has been saved.',
		invalidDisplayName: 'Enter a name of at most 60 characters.',
		privacyNote: 'What we do with your address:',
		privacyLink: 'privacy statement',
		dataHeading: 'Your data',
		dataLead: 'Download your profile, passkeys, messages, chat and reports as JSON.',
		downloadData: 'Download data',
		otherSessionsHeading: 'Other devices',
		otherSessionsLead: 'Sign out every device except this one.',
		signOutElsewhere: 'Sign out everywhere else',
		signedOutElsewhere: 'The other devices have been signed out.',
		signOut: 'Sign out',
		deleteHeading: 'Delete account',
		deleteLead:
			'This deletes your profile, passkeys, memberships, messages with the replies of others to them, your own replies, your chat messages, and the reports you made or that are about you. It cannot be undone.',
		deleteDownload: 'Download your data first',
		deleteConfirm: 'I understand that this cannot be undone',
		deleteAccount: 'Delete account',
		deleteNotConfirmed: 'Tick the box first.',
		deleteTooMany: 'Too many attempts. Try again in a quarter of an hour.',
		deleteOwner: 'You still own a group. Make another member the owner first, or delete the group.',
		deleteTransfer: 'Hand over',
		deleteTransferLabel: (name: string) => `Hand over ${name}`,
		deleteGroup: 'Delete group',
		deleteGroupLabel: (name: string) => `Delete group ${name}`,
		deletedHeading: 'Your account has been deleted',
		deletedLead: 'Everything that belonged to it is gone. You are signed out.',
		toHome: 'To the home page',
		passkeyOr: 'or',
		passkeySignIn: 'Sign in with a passkey',
		passkeyFailed: 'Signing in with a passkey did not work. Try again or request a link.',
		passkeysHeading: 'Passkeys',
		passkeysLead:
			'With a passkey you sign in with your face, fingerprint or PIN from now on, without e-mail.',
		passkeysNone: 'You have no passkey yet.',
		passkeyAdd: 'Add a passkey',
		passkeyAdded: 'Passkey added.',
		passkeyAddFailed: 'The passkey was not added.',
		passkeyDelete: 'Remove',
		passkeyDeleteLabel: (name: string) => `Remove passkey ${name}`,
		passkeyMeta: (created: string, used: string | null) =>
			used ? `Added ${created}, last used ${used}` : `Added ${created}, not used yet`,
		mailSubject: 'Your sign-in link for Pantoffel',
		mailBody: (link: string) =>
			`Hello,\n\nUse this link to sign in to Pantoffel:\n\n${link}\n\nThe link is valid for 15 minutes and works once. Did you not ask for a link? Then you can ignore this e-mail.\n`
	},
	de: {
		title: 'Einloggen',
		heading: 'Einloggen',
		lead: 'Du bekommst einen Link per E-Mail. Ein Passwort brauchst du nicht.',
		emailLabel: 'E-Mail-Adresse',
		send: 'Login-Link schicken',
		sentHeading: 'Schau in dein Postfach',
		sent: (email: string) =>
			`Wenn ${email} eine gültige Adresse ist, liegt jetzt ein Link in deinem Postfach. Er ist 15 Minuten gültig und funktioniert einmal.`,
		otherAddress: 'Andere Adresse',
		invalidEmail: 'Das ist keine gültige E-Mail-Adresse.',
		tooMany: 'Zu viele Anfragen. Versuch es in einer Viertelstunde noch einmal.',
		mailDown: 'Die E-Mail kann gerade nicht gesendet werden. Versuch es später noch einmal.',
		confirmHeading: 'Login bestätigen',
		confirmLead: 'Drücke auf den Knopf, um dich auf diesem Gerät einzuloggen.',
		confirm: 'Einloggen',
		badLink: 'Dieser Link ist abgelaufen oder wurde schon benutzt. Fordere einen neuen an.',
		newLink: 'Neuen Link anfordern',
		signedInHeading: 'Du bist eingeloggt',
		signedInAs: 'Eingeloggt als',
		yourGroups: 'Deine Gruppen',
		profileHeading: 'Dein Profil',
		displayNameLabel: 'Dein Name',
		saveName: 'Namen speichern',
		nameSaved: 'Dein Name wurde gespeichert.',
		invalidDisplayName: 'Gib einen Namen mit höchstens 60 Zeichen ein.',
		privacyNote: 'Was wir mit deiner Adresse machen:',
		privacyLink: 'Datenschutzerklärung',
		dataHeading: 'Deine Daten',
		dataLead: 'Lade dein Profil, Passkeys, Nachrichten, Chat und Meldungen als JSON herunter.',
		downloadData: 'Daten herunterladen',
		otherSessionsHeading: 'Andere Geräte',
		otherSessionsLead: 'Logge alle Geräte außer diesem aus.',
		signOutElsewhere: 'Überall sonst ausloggen',
		signedOutElsewhere: 'Die anderen Geräte sind ausgeloggt.',
		signOut: 'Ausloggen',
		deleteHeading: 'Konto löschen',
		deleteLead:
			'Gelöscht werden dein Profil, deine Passkeys, deine Mitgliedschaften, deine Nachrichten samt den Antworten anderer darauf, deine eigenen Antworten, deine Chatnachrichten und die Meldungen, die du gemacht hast oder die dich betreffen. Das lässt sich nicht rückgängig machen.',
		deleteDownload: 'Erst deine Daten herunterladen',
		deleteConfirm: 'Ich verstehe, dass sich das nicht rückgängig machen lässt',
		deleteAccount: 'Konto löschen',
		deleteNotConfirmed: 'Setze erst das Häkchen.',
		deleteTooMany: 'Zu viele Versuche. Versuch es in einer Viertelstunde noch einmal.',
		deleteOwner:
			'Du leitest noch eine Gruppe. Übergib erst die Leitung an ein anderes Mitglied oder lösche die Gruppe.',
		deleteTransfer: 'Übergeben',
		deleteTransferLabel: (name: string) => `${name} übergeben`,
		deleteGroup: 'Gruppe löschen',
		deleteGroupLabel: (name: string) => `Gruppe löschen: ${name}`,
		deletedHeading: 'Dein Konto wurde gelöscht',
		deletedLead: 'Alles, was dazugehörte, ist weg. Du bist ausgeloggt.',
		toHome: 'Zur Startseite',
		passkeyOr: 'oder',
		passkeySignIn: 'Mit einem Passkey einloggen',
		passkeyFailed:
			'Das Einloggen mit einem Passkey hat nicht geklappt. Versuch es noch einmal oder fordere einen Link an.',
		passkeysHeading: 'Passkeys',
		passkeysLead:
			'Mit einem Passkey loggst du dich künftig mit Gesicht, Fingerabdruck oder PIN ein, ohne E-Mail.',
		passkeysNone: 'Du hast noch keinen Passkey.',
		passkeyAdd: 'Passkey hinzufügen',
		passkeyAdded: 'Passkey hinzugefügt.',
		passkeyAddFailed: 'Der Passkey wurde nicht hinzugefügt.',
		passkeyDelete: 'Entfernen',
		passkeyDeleteLabel: (name: string) => `Passkey ${name} entfernen`,
		passkeyMeta: (created: string, used: string | null) =>
			used
				? `Hinzugefügt am ${created}, zuletzt benutzt am ${used}`
				: `Hinzugefügt am ${created}, noch nicht benutzt`,
		mailSubject: 'Dein Login-Link für Pantoffel',
		mailBody: (link: string) =>
			`Hallo,\n\nmit diesem Link loggst du dich bei Pantoffel ein:\n\n${link}\n\nDer Link ist 15 Minuten gültig und funktioniert einmal. Hast du keinen Link angefordert? Dann kannst du diese E-Mail ignorieren.\n`
	},
	fr: {
		title: 'Connexion',
		heading: 'Connexion',
		lead: 'Vous recevez un lien par e-mail. Aucun mot de passe n’est nécessaire.',
		emailLabel: 'Adresse e-mail',
		send: 'Envoyer un lien de connexion',
		sentHeading: 'Consultez votre boîte e-mail',
		sent: (email: string) =>
			`Si ${email} est une adresse valable, un lien se trouve maintenant dans votre boîte e-mail. Il est valable 15 minutes et ne fonctionne qu’une fois.`,
		otherAddress: 'Autre adresse',
		invalidEmail: 'Ce n’est pas une adresse e-mail valable.',
		tooMany: 'Trop de demandes. Réessayez dans un quart d’heure.',
		mailDown: 'L’e-mail ne peut pas être envoyé pour le moment. Réessayez plus tard.',
		confirmHeading: 'Confirmer la connexion',
		confirmLead: 'Appuyez sur le bouton pour vous connecter sur cet appareil.',
		confirm: 'Se connecter',
		badLink: 'Ce lien a expiré ou a déjà été utilisé. Demandez-en un nouveau.',
		newLink: 'Demander un nouveau lien',
		signedInHeading: 'Vous êtes connecté',
		signedInAs: 'Connecté en tant que',
		yourGroups: 'Vos groupes',
		profileHeading: 'Votre profil',
		displayNameLabel: 'Votre nom',
		saveName: 'Enregistrer le nom',
		nameSaved: 'Votre nom a été enregistré.',
		invalidDisplayName: 'Saisissez un nom de 60 caractères au maximum.',
		privacyNote: 'Ce que nous faisons avec votre adresse :',
		privacyLink: 'déclaration de confidentialité',
		dataHeading: 'Vos données',
		dataLead:
			'Téléchargez votre profil, vos clés d’accès, vos messages, vos discussions et vos signalements au format JSON.',
		downloadData: 'Télécharger les données',
		otherSessionsHeading: 'Autres appareils',
		otherSessionsLead: 'Déconnectez tous les appareils sauf celui-ci.',
		signOutElsewhere: 'Se déconnecter partout ailleurs',
		signedOutElsewhere: 'Les autres appareils ont été déconnectés.',
		signOut: 'Se déconnecter',
		deleteHeading: 'Supprimer le compte',
		deleteLead:
			'Sont supprimés votre profil, vos clés d’accès, vos adhésions, vos messages avec les réponses des autres, vos propres réponses, vos messages dans le chat et les signalements que vous avez faits ou qui vous concernent. Cette action est irréversible.',
		deleteDownload: 'Télécharger d’abord vos données',
		deleteConfirm: 'Je comprends que cette action est irréversible',
		deleteAccount: 'Supprimer le compte',
		deleteNotConfirmed: 'Cochez d’abord la case.',
		deleteTooMany: 'Trop de tentatives. Réessayez dans un quart d’heure.',
		deleteOwner:
			'Vous êtes encore propriétaire d’un groupe. Nommez d’abord un autre membre propriétaire, ou supprimez le groupe.',
		deleteTransfer: 'Transférer',
		deleteTransferLabel: (name: string) => `Transférer ${name}`,
		deleteGroup: 'Supprimer le groupe',
		deleteGroupLabel: (name: string) => `Supprimer le groupe ${name}`,
		deletedHeading: 'Votre compte a été supprimé',
		deletedLead: 'Tout ce qui en faisait partie a disparu. Vous êtes déconnecté.',
		toHome: 'Vers la page d’accueil',
		passkeyOr: 'ou',
		passkeySignIn: 'Se connecter avec une clé d’accès',
		passkeyFailed:
			'La connexion avec une clé d’accès n’a pas fonctionné. Réessayez ou demandez un lien.',
		passkeysHeading: 'Clés d’accès',
		passkeysLead:
			'Avec une clé d’accès, vous vous connecterez désormais avec votre visage, votre empreinte ou votre code secret, sans e-mail.',
		passkeysNone: 'Vous n’avez encore aucune clé d’accès.',
		passkeyAdd: 'Ajouter une clé d’accès',
		passkeyAdded: 'Clé d’accès ajoutée.',
		passkeyAddFailed: 'La clé d’accès n’a pas été ajoutée.',
		passkeyDelete: 'Supprimer',
		passkeyDeleteLabel: (name: string) => `Supprimer la clé d’accès ${name}`,
		passkeyMeta: (created: string, used: string | null) =>
			used
				? `Ajoutée le ${created}, dernière utilisation le ${used}`
				: `Ajoutée le ${created}, pas encore utilisée`,
		mailSubject: 'Votre lien de connexion à Pantoffel',
		mailBody: (link: string) =>
			`Bonjour,\n\nAvec ce lien, vous vous connectez à Pantoffel :\n\n${link}\n\nLe lien est valable 15 minutes et ne fonctionne qu’une fois. Vous n’avez pas demandé de lien ? Vous pouvez ignorer cet e-mail.\n`
	}
} satisfies Record<Lang, Record<string, unknown>>;
