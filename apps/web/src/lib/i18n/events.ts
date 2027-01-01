// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for the calendar, in Dutch, English, German, French, Spanish and Italian; see login.ts. */

import { locales, type Lang } from './login.js';

const nl = {
	title: 'Agenda',
	write: 'Activiteit toevoegen',
	eventTitle: 'Titel',
	starts: 'Begin',
	ends: 'Einde',
	timeHint: 'Tijden in Nederland en Duitsland.',
	location: 'Plek',
	capacity: 'Maximum aantal deelnemers',
	capacityHint: 'Tussen 1 en 500. Laat leeg als er geen maximum is.',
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
	capacityCount: (going: number, capacity: number) => `${going} van ${capacity} komen`,
	full: 'Vol',
	fullHint: 'Er is geen plek meer. Je kunt wel “misschien” kiezen.',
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
		capacity: 'Vul een maximum in van 1 tot 500, of laat het leeg.',
		capacityBelowAnswers: 'Het maximum kan niet lager zijn dan het aantal mensen dat al komt.',
		description: 'De beschrijving mag hooguit 2000 tekens zijn.',
		repeat: 'Kies hoe vaak de activiteit terugkomt.',
		until: 'Kies een einddatum vanaf het begin, binnen een jaar en voor hooguit 26 keer.',
		tooFast: 'Dat waren er veel in korte tijd. Probeer het over een kwartier opnieuw.',
		full: 'De activiteit is vol. Je kunt je wel als “misschien” opgeven.',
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
	capacity: 'Maximum number of participants',
	capacityHint: 'Between 1 and 500. Leave empty for no maximum.',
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
	capacityCount: (going, capacity) => `${going} of ${capacity} coming`,
	full: 'Full',
	fullHint: 'There is no room left. You can still choose “maybe”.',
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
		capacity: 'Enter a maximum from 1 to 500, or leave it empty.',
		capacityBelowAnswers: 'The maximum cannot be lower than the number of people already coming.',
		description: 'The description can be at most 2000 characters.',
		repeat: 'Choose how often the activity comes back.',
		until: 'Choose an end date from the start, within a year and at most 26 times.',
		tooFast: 'That was a lot in a short time. Try again in a quarter of an hour.',
		full: 'The activity is full. You can still answer “maybe”.',
		notAllowed: 'That is not possible (any more).'
	}
};

const de: typeof nl = {
	title: 'Kalender',
	write: 'Aktivität hinzufügen',
	eventTitle: 'Titel',
	starts: 'Beginn',
	ends: 'Ende',
	timeHint: 'Zeiten in Deutschland und den Niederlanden.',
	location: 'Ort',
	capacity: 'Maximale Teilnehmerzahl',
	capacityHint: 'Zwischen 1 und 500. Leer lassen, wenn es kein Maximum gibt.',
	description: 'Beschreibung',
	optional: 'kann leer bleiben',
	repeat: 'Wiederholung',
	repeatNone: 'Keine',
	repeatWeekly: 'Jede Woche',
	repeatEveryTwoWeeks: 'Alle zwei Wochen',
	until: 'Bis einschließlich',
	untilHint: 'Das letzte Datum, an dem die Aktivität stattfindet.',
	audience: 'Für',
	everyone: 'Ganze Gruppe',
	audienceHint: 'Eine Aktivität für deine Etage sehen nur die Mitglieder dieser Etage.',
	edit: 'Bearbeiten',
	save: 'Speichern',
	edited: (when) => `bearbeitet am ${when}`,
	publish: 'Veröffentlichen',
	filter: 'Anzeigen',
	all: 'Alles',
	upcoming: 'Kommende',
	past: 'Vergangene',
	empty: 'Im Kalender steht nichts.',
	older: 'Frühere Aktivitäten',
	newest: 'Zurück zu den kommenden',
	back: 'Zurück zum Kalender',
	canceled: 'Fällt aus',
	seriesOf: (n) => `Teil einer Reihe von ${n}`,
	cancelSeries: 'Ganze Reihe absagen',
	cancelSeriesWarning:
		'Alle kommenden Aktivitäten dieser Reihe werden abgesagt. Was schon vorbei ist, bleibt stehen. Das lässt sich nicht rückgängig machen.',
	addToCalendar: 'In meinen Kalender',
	by: 'Eingetragen von',
	counts: (going, maybe) =>
		[
			going === 0 ? 'Noch keine Anmeldungen' : going === 1 ? '1 kommt' : `${going} kommen`,
			maybe ? `${maybe} vielleicht` : ''
		]
			.filter(Boolean)
			.join(', '),
	capacityCount: (going, capacity) => `${going} von ${capacity} kommen`,
	full: 'Voll',
	fullHint: 'Es ist kein Platz mehr frei. Du kannst trotzdem „Vielleicht“ wählen.',
	yourAnswer: { going: 'Du kommst.', maybe: 'Du kommst vielleicht.' },
	attendance: 'Kommst du?',
	going: 'Ich komme',
	maybe: 'Vielleicht',
	withdraw: 'Abmelden',
	who: 'Wer kommt',
	maybeWho: 'Vielleicht',
	you: 'du',
	cancel: 'Absagen',
	cancelWarning:
		'Die Aktivität bleibt als abgesagt im Kalender. Das lässt sich nicht rückgängig machen.',
	remove: 'Löschen',
	removeEvent: 'Aktivität löschen',
	removeWarning:
		'Die Aktivität und die Anmeldungen sind dann weg. Das lässt sich nicht rückgängig machen.',
	subscribe: 'Abonnieren',
	subscribeLead:
		'Wer diesen Link hat, kann den Kalender der Gruppe sehen, auch ohne sich einzuloggen.',
	makeFeed: 'Link erstellen',
	newFeed: 'Neuen Link erstellen',
	feedOnce:
		'Diesen Link siehst du nur jetzt. Mit einem neuen Link funktioniert der alte nicht mehr. Verlässt du die Gruppe, gilt der Link nicht mehr.',
	feedLink: 'Link zum Kalender',
	copy: 'Link kopieren',
	copied: 'Kopiert.',
	copyFailed: 'Das Kopieren hat nicht geklappt. Markiere den Link und kopiere ihn selbst.',
	errors: {
		title: 'Gib einen Titel mit höchstens 120 Zeichen ein.',
		starts: 'Wähle einen Beginn, der in der Zukunft und höchstens ein Jahr voraus liegt.',
		ends: 'Das Ende muss nach dem Beginn liegen.',
		location: 'Der Ort darf höchstens 120 Zeichen lang sein.',
		capacity: 'Gib ein Maximum von 1 bis 500 ein oder lass es leer.',
		capacityBelowAnswers:
			'Das Maximum darf nicht niedriger sein als die Zahl der Menschen, die schon kommen.',
		description: 'Die Beschreibung darf höchstens 2000 Zeichen lang sein.',
		repeat: 'Wähle, wie oft die Aktivität stattfindet.',
		until: 'Wähle ein Enddatum ab dem Beginn, innerhalb eines Jahres und für höchstens 26 Termine.',
		tooFast: 'Das war viel in kurzer Zeit. Versuch es in einer Viertelstunde noch einmal.',
		full: 'Die Aktivität ist voll. Du kannst trotzdem „Vielleicht“ antworten.',
		notAllowed: 'Das geht nicht (mehr).'
	}
};

const fr: typeof nl = {
	title: 'Calendrier',
	write: 'Ajouter une activité',
	eventTitle: 'Titre',
	starts: 'Début',
	ends: 'Fin',
	timeHint: 'Heure en France et en Allemagne.',
	location: 'Lieu',
	capacity: 'Nombre maximal de participants',
	capacityHint: 'Entre 1 et 500. Laissez vide s’il n’y a pas de maximum.',
	description: 'Description',
	optional: 'peut rester vide',
	repeat: 'Se répète',
	repeatNone: 'Non',
	repeatWeekly: 'Chaque semaine',
	repeatEveryTwoWeeks: 'Toutes les deux semaines',
	until: 'Jusqu’au',
	untilHint: 'La dernière date à laquelle l’activité revient.',
	audience: 'Pour',
	everyone: 'Tout le groupe',
	audienceHint: 'Une activité pour votre étage n’est visible que par les membres de cet étage.',
	edit: 'Modifier',
	save: 'Enregistrer',
	edited: (when) => `modifié ${when}`,
	publish: 'Publier',
	filter: 'Afficher',
	all: 'Tout',
	upcoming: 'À venir',
	past: 'Passées',
	empty: 'Il n’y a rien dans le calendrier.',
	older: 'Activités précédentes',
	newest: 'Retour à ce qui vient',
	back: 'Retour au calendrier',
	canceled: 'Annulée',
	seriesOf: (n) => `Fait partie d’une série de ${n}`,
	cancelSeries: 'Annuler toute la série',
	cancelSeriesWarning:
		'Toutes les activités à venir de cette série sont annulées. Ce qui est déjà passé reste tel quel. Cette action est irréversible.',
	addToCalendar: 'Ajouter à mon calendrier',
	by: 'Publié par',
	counts: (going, maybe) =>
		[
			going === 0
				? 'Personne n’est encore inscrit'
				: going === 1
					? '1 personne vient'
					: `${going} personnes viennent`,
			maybe ? `${maybe} peut-être` : ''
		]
			.filter(Boolean)
			.join(', '),
	capacityCount: (going, capacity) => `${going} sur ${capacity} viennent`,
	full: 'Complet',
	fullHint: 'Il n’y a plus de place. Vous pouvez encore choisir « peut-être ».',
	yourAnswer: { going: 'Vous venez.', maybe: 'Vous venez peut-être.' },
	attendance: 'Vous venez ?',
	going: 'Je viens',
	maybe: 'Peut-être',
	withdraw: 'Se désinscrire',
	who: 'Qui vient',
	maybeWho: 'Peut-être',
	you: 'vous',
	cancel: 'Annuler',
	cancelWarning:
		'L’activité reste dans le calendrier comme annulée. Cette action est irréversible.',
	remove: 'Supprimer',
	removeEvent: 'Supprimer l’activité',
	removeWarning: 'L’activité et les inscriptions disparaîtront. Cette action est irréversible.',
	subscribe: 'S’abonner',
	subscribeLead: 'Quiconque a ce lien peut voir le calendrier du groupe, même sans se connecter.',
	makeFeed: 'Créer un lien',
	newFeed: 'Créer un nouveau lien',
	feedOnce:
		'Vous ne voyez ce lien que maintenant. Avec un nouveau lien, l’ancien ne fonctionne plus. Si vous quittez le groupe, le lien s’arrête.',
	feedLink: 'Lien vers le calendrier',
	copy: 'Copier le lien',
	copied: 'Copié.',
	copyFailed: 'La copie n’a pas fonctionné. Sélectionnez le lien et copiez-le vous-même.',
	errors: {
		title: 'Saisissez un titre de 120 caractères au maximum.',
		starts: 'Choisissez un début encore à venir et au plus un an plus tard.',
		ends: 'La fin doit être après le début.',
		location: 'Le lieu peut comporter 120 caractères au maximum.',
		capacity: 'Saisissez un maximum de 1 à 500, ou laissez vide.',
		capacityBelowAnswers:
			'Le maximum ne peut pas être inférieur au nombre de personnes qui viennent déjà.',
		description: 'La description peut comporter 2000 caractères au maximum.',
		repeat: 'Choisissez à quelle fréquence l’activité revient.',
		until:
			'Choisissez une date de fin à partir du début, dans un délai d’un an et 26 fois au maximum.',
		tooFast: 'Cela a fait beaucoup en peu de temps. Réessayez dans un quart d’heure.',
		full: 'L’activité est complète. Vous pouvez encore répondre « peut-être ».',
		notAllowed: 'Ce n’est pas possible (plus).'
	}
};

const es: typeof nl = {
	title: 'Calendario',
	write: 'Añadir actividad',
	eventTitle: 'Título',
	starts: 'Inicio',
	ends: 'Fin',
	timeHint: 'Horas en los Países Bajos y Alemania.',
	location: 'Lugar',
	capacity: 'Número máximo de participantes',
	capacityHint: 'Entre 1 y 500. Déjalo vacío si no hay máximo.',
	description: 'Descripción',
	optional: 'puede quedarse vacío',
	repeat: 'Se repite',
	repeatNone: 'No',
	repeatWeekly: 'Cada semana',
	repeatEveryTwoWeeks: 'Cada dos semanas',
	until: 'Hasta el',
	untilHint: 'La última fecha en que vuelve la actividad.',
	audience: 'Para',
	everyone: 'Todo el grupo',
	audienceHint: 'Una actividad para tu planta solo la ven los miembros de esa planta.',
	edit: 'Editar',
	save: 'Guardar',
	edited: (when) => `editado ${when}`,
	publish: 'Publicar',
	filter: 'Mostrar',
	all: 'Todo',
	upcoming: 'Próximas',
	past: 'Pasadas',
	empty: 'No hay nada en el calendario.',
	older: 'Actividades anteriores',
	newest: 'Volver a lo que viene',
	back: 'Volver al calendario',
	canceled: 'Cancelada',
	seriesOf: (n) => `Parte de una serie de ${n}`,
	cancelSeries: 'Cancelar toda la serie',
	cancelSeriesWarning:
		'Todas las próximas actividades de esta serie se cancelan. Lo que ya ha pasado se queda. No se puede deshacer.',
	addToCalendar: 'Añadir a mi calendario',
	by: 'Publicado por',
	counts: (going, maybe) =>
		[
			going === 0
				? 'Todavía no hay nadie apuntado'
				: going === 1
					? '1 persona viene'
					: `${going} personas vienen`,
			maybe ? `${maybe} quizás` : ''
		]
			.filter(Boolean)
			.join(', '),
	capacityCount: (going, capacity) => `${going} de ${capacity} vienen`,
	full: 'Completo',
	fullHint: 'Ya no queda sitio. Aún puedes elegir «quizás».',
	yourAnswer: { going: 'Vienes.', maybe: 'Quizás vienes.' },
	attendance: '¿Vienes?',
	going: 'Voy',
	maybe: 'Quizás',
	withdraw: 'Borrarme',
	who: 'Quién viene',
	maybeWho: 'Quizás',
	you: 'tú',
	cancel: 'Cancelar',
	cancelWarning: 'La actividad sigue en el calendario como cancelada. No se puede deshacer.',
	remove: 'Eliminar',
	removeEvent: 'Eliminar actividad',
	removeWarning: 'La actividad y las inscripciones desaparecerán. No se puede recuperar.',
	subscribe: 'Suscribirse',
	subscribeLead:
		'Quien tenga este enlace puede ver el calendario del grupo, también sin iniciar sesión.',
	makeFeed: 'Crear enlace',
	newFeed: 'Crear enlace nuevo',
	feedOnce:
		'Este enlace solo lo ves ahora. Con un enlace nuevo el antiguo deja de funcionar. Si dejas el grupo, el enlace se detiene.',
	feedLink: 'Enlace al calendario',
	copy: 'Copiar enlace',
	copied: 'Copiado.',
	copyFailed: 'No se pudo copiar. Selecciona el enlace y cópialo tú.',
	errors: {
		title: 'Escribe un título de como máximo 120 caracteres.',
		starts: 'Elige un inicio que todavía esté por venir y como máximo un año por delante.',
		ends: 'El fin debe ser después del inicio.',
		location: 'El lugar puede tener como máximo 120 caracteres.',
		capacity: 'Escribe un máximo de 1 a 500, o déjalo vacío.',
		capacityBelowAnswers:
			'El máximo no puede ser menor que el número de personas que ya vienen.',
		description: 'La descripción puede tener como máximo 2000 caracteres.',
		repeat: 'Elige cada cuánto vuelve la actividad.',
		until: 'Elige una fecha final desde el inicio, dentro de un año y como máximo 26 veces.',
		tooFast: 'Ha sido mucho en poco tiempo. Inténtalo de nuevo dentro de un cuarto de hora.',
		full: 'La actividad está completa. Aún puedes responder «quizás».',
		notAllowed: 'Eso no se puede (ya).'
	}
};

const it: typeof nl = {
	title: 'Calendario',
	write: 'Aggiungi un’attività',
	eventTitle: 'Titolo',
	starts: 'Inizio',
	ends: 'Fine',
	timeHint: 'Orari in Germania e nei Paesi Bassi.',
	location: 'Luogo',
	capacity: 'Numero massimo di partecipanti',
	capacityHint: 'Tra 1 e 500. Lascia vuoto se non c’è un massimo.',
	description: 'Descrizione',
	optional: 'può restare vuoto',
	repeat: 'Si ripete',
	repeatNone: 'No',
	repeatWeekly: 'Ogni settimana',
	repeatEveryTwoWeeks: 'Ogni due settimane',
	until: 'Fino al',
	untilHint: 'L’ultima data in cui torna l’attività.',
	audience: 'Per',
	everyone: 'Tutto il gruppo',
	audienceHint: 'Un’attività per il tuo piano la vedono solo i membri di quel piano.',
	edit: 'Modifica',
	save: 'Salva',
	edited: (when) => `modificato ${when}`,
	publish: 'Pubblica',
	filter: 'Mostra',
	all: 'Tutto',
	upcoming: 'Prossime',
	past: 'Passate',
	empty: 'Nel calendario non c’è niente.',
	older: 'Attività precedenti',
	newest: 'Torna a quello che viene',
	back: 'Torna al calendario',
	canceled: 'Annullata',
	seriesOf: (n) => `Parte di una serie di ${n}`,
	cancelSeries: 'Annulla tutta la serie',
	cancelSeriesWarning:
		'Tutte le prossime attività di questa serie vengono annullate. Quello che è già passato resta. Non si può annullare.',
	addToCalendar: 'Aggiungi al mio calendario',
	by: 'Pubblicato da',
	counts: (going, maybe) =>
		[
			going === 0
				? 'Ancora nessuno iscritto'
				: going === 1
					? '1 persona viene'
					: `${going} persone vengono`,
			maybe ? `${maybe} forse` : ''
		]
			.filter(Boolean)
			.join(', '),
	capacityCount: (going, capacity) => `${going} di ${capacity} vengono`,
	full: 'Completo',
	fullHint: 'Non c’è più posto. Puoi comunque scegliere «forse».',
	yourAnswer: { going: 'Vieni.', maybe: 'Forse vieni.' },
	attendance: 'Vieni?',
	going: 'Vengo',
	maybe: 'Forse',
	withdraw: 'Disiscriviti',
	who: 'Chi viene',
	maybeWho: 'Forse',
	you: 'tu',
	cancel: 'Annulla',
	cancelWarning: 'L’attività resta nel calendario come annullata. Non si può annullare.',
	remove: 'Elimina',
	removeEvent: 'Elimina attività',
	removeWarning: 'L’attività e le iscrizioni non ci saranno più. Non si può annullare.',
	subscribe: 'Abbonati',
	subscribeLead:
		'Chi ha questo link può vedere il calendario del gruppo, anche senza accedere.',
	makeFeed: 'Crea link',
	newFeed: 'Crea un nuovo link',
	feedOnce:
		'Questo link lo vedi solo ora. Con un nuovo link quello vecchio non funziona più. Se lasci il gruppo, il link smette di funzionare.',
	feedLink: 'Link al calendario',
	copy: 'Copia link',
	copied: 'Copiato.',
	copyFailed: 'La copia non è riuscita. Seleziona il link e copialo tu.',
	errors: {
		title: 'Inserisci un titolo di al massimo 120 caratteri.',
		starts: 'Scegli un inizio ancora futuro e al massimo un anno più avanti.',
		ends: 'La fine deve essere dopo l’inizio.',
		location: 'Il luogo può contenere al massimo 120 caratteri.',
		capacity: 'Inserisci un massimo da 1 a 500, oppure lascia vuoto.',
		capacityBelowAnswers:
			'Il massimo non può essere inferiore al numero di persone che vengono già.',
		description: 'La descrizione può contenere al massimo 2000 caratteri.',
		repeat: 'Scegli ogni quanto torna l’attività.',
		until: 'Scegli una data finale dall’inizio, entro un anno e al massimo 26 volte.',
		tooFast: 'È stato molto in poco tempo. Riprova tra un quarto d’ora.',
		full: 'L’attività è completa. Puoi comunque rispondere «forse».',
		notAllowed: 'Questo non è (più) possibile.'
	}
};

export const eventText: Record<Lang, typeof nl> = { nl, en, de, fr, es, it };

const format = (lang: Lang, options: Intl.DateTimeFormatOptions) =>
	new Intl.DateTimeFormat(locales[lang], {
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
