// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Sample content for the clickable demo. Everything is fictional and lives in
 * the browser only; the real data model arrives with milestones M2 and M3.
 * All languages carry the same ids and structure; names of people, the street
 * and the group stay as they are.
 */

import type { Lang } from '#lib/i18n/login.js';

export type Accent = 'groen' | 'blauw' | 'baksteen' | 'pruim' | 'oker';

export const accentIds: Accent[] = ['groen', 'blauw', 'baksteen', 'pruim', 'oker'];

export interface Person {
	name: string;
	unit: string;
}

export type SubgroupId = 'gebouw' | '3e' | 'tuin';

export interface Subgroup {
	id: SubgroupId;
	name: string;
}

export interface EventItem {
	id: string;
	weekday: string;
	day: string;
	month: string;
	title: string;
	time: string;
	place: string;
	description: string;
	attendees: string[];
	attending: boolean;
}

export interface Comment {
	author: string;
	body: string;
}

export interface Post {
	id: string;
	author: string;
	unit: string;
	when: string;
	subgroup: SubgroupId;
	title: string;
	body: string;
	photo?: string;
	pinned?: boolean;
	liked: string[];
	comments: Comment[];
}

export type ItemKind = 'lenen' | 'weggeven';

export interface Item {
	id: string;
	title: string;
	kind: ItemKind;
	owner: string;
	unit: string;
	note: string;
	requested: boolean;
}

export interface PollOption {
	id: string;
	label: string;
	votes: number;
}

export interface Message {
	id: string;
	author: string;
	unit: string;
	time: string;
	body: string;
	thread?: Comment[];
}

export interface Channel {
	id: string;
	name: string;
	members: number;
	note: string;
	messages: Message[];
}

export interface DemoContent {
	me: Person;
	group: {
		name: string;
		place: string;
		members: number;
		dateLine: string;
	};
	subgroups: Subgroup[];
	announcement: {
		from: string;
		title: string;
		body: string;
	};
	events: EventItem[];
	posts: Post[];
	items: Item[];
	poll: {
		question: string;
		closes: string;
		options: PollOption[];
	};
	channels: Channel[];
}

const nl: DemoContent = {
	me: { name: 'Jij', unit: '3e' },

	group: {
		name: 'Ahorn 12',
		place: 'Berlin-Wedding',
		members: 48,
		dateLine: 'Zaterdag 24 oktober'
	},

	subgroups: [
		{ id: 'gebouw', name: 'Hele gebouw' },
		{ id: '3e', name: '3e verdieping' },
		{ id: 'tuin', name: 'Tuingroep' }
	],

	announcement: {
		from: 'Van de beheerder',
		title: 'Water afgesloten di 27 okt, 9–12 uur',
		body: 'Vul vooraf een pan of fles. De lift blijft werken.'
	},

	events: [
		{
			id: 'borrel',
			weekday: 'do',
			day: '29',
			month: 'okt',
			title: 'Borrel op het dak',
			time: '19:00',
			place: 'Dakterras',
			description: 'Neem iets te drinken mee. Bij regen in de gemeenschappelijke ruimte.',
			attendees: ['Mira', 'Jonas', 'Lena', 'Sam', 'Ada', 'Tomasz'],
			attending: true
		},
		{
			id: 'schoonmaak',
			weekday: 'za',
			day: '31',
			month: 'okt',
			title: 'Schoonmaakdag fietsenkelder',
			time: '10:00',
			place: 'Kelder',
			description: 'We ruimen samen op. Fietsen zonder label gaan naar de kringloop.',
			attendees: ['Sanne', 'Sam'],
			attending: false
		},
		{
			id: 'vergadering',
			weekday: 'di',
			day: '3',
			month: 'nov',
			title: 'Bewonersvergadering',
			time: '20:00',
			place: 'Gemeenschappelijke ruimte',
			description: 'Op de agenda: de nieuwe sloten, de tuin en de kerstborrel.',
			attendees: ['Sanne', 'Mira', 'Ada'],
			attending: false
		}
	],

	posts: [
		{
			id: 'fietsenkelder',
			author: 'Sanne',
			unit: 'beheerder',
			when: '2 weken geleden',
			subgroup: 'gebouw',
			title: 'Huisregels voor de fietsenkelder',
			body: 'Fietsen zonder label gaan op 1 december naar de kringloop. Labels liggen bij de brievenbussen.',
			pinned: true,
			liked: [],
			comments: []
		},
		{
			id: 'pakketje',
			author: 'Mira',
			unit: '1e',
			when: 'vandaag 11:20',
			subgroup: 'gebouw',
			title: 'Pakketje voor Weber aangenomen',
			body: 'Ligt bij mij, nummer 4. Ik ben vanavond na zessen thuis.',
			liked: ['Weber'],
			comments: [{ author: 'Weber', body: 'Dank je wel! Ik kom het om zeven uur halen.' }]
		},
		{
			id: 'ladder',
			author: 'Jonas',
			unit: '3e',
			when: 'gisteren',
			subgroup: '3e',
			title: 'Wie heeft er een ladder van 3 meter?',
			body: 'De lamp in het trappenhuis bij de 3e is kapot. Ik vervang hem wel, als iemand een ladder heeft.',
			photo: 'Lamp in het trappenhuis',
			liked: ['Lena', 'Mira'],
			comments: [
				{ author: 'Lena', body: 'Staat in de kelder, box 12. Code weet je.' },
				{ author: 'Jonas', body: 'Top, ik pak hem vanavond.' }
			]
		},
		{
			id: 'tomaten',
			author: 'Ada',
			unit: 'begane grond',
			when: 'maandag',
			subgroup: 'tuin',
			title: 'Laatste tomaten van het seizoen',
			body: 'Er hangen nog een paar trossen in de bak bij de achterdeur. Pak gerust.',
			liked: ['Sam'],
			comments: []
		}
	],

	items: [
		{
			id: 'boor',
			title: 'Boormachine',
			kind: 'lenen',
			owner: 'Lena',
			unit: '4e',
			note: 'Met klopstand en een doos boortjes.',
			requested: false
		},
		{
			id: 'ladder',
			title: 'Ladder, 3 meter',
			kind: 'lenen',
			owner: 'Lena',
			unit: '4e',
			note: 'Staat in de kelder, box 12.',
			requested: false
		},
		{
			id: 'fietsje',
			title: 'Kinderfietsje',
			kind: 'weggeven',
			owner: 'Sam',
			unit: '2e',
			note: '16 inch, met zijwieltjes. Ophalen op de 2e.',
			requested: false
		},
		{
			id: 'raclette',
			title: 'Raclette-set',
			kind: 'lenen',
			owner: 'Mira',
			unit: '1e',
			note: 'Voor acht personen.',
			requested: false
		}
	],

	poll: {
		question: 'Nieuwe sloten op de fietsenkelder?',
		closes: 'sluit vrijdag',
		options: [
			{ id: 'code', label: 'Ja, met een code', votes: 9 },
			{ id: 'sleutel', label: 'Ja, met een sleutel', votes: 4 },
			{ id: 'nee', label: 'Nee, laat zo', votes: 3 }
		]
	},

	channels: [
		{
			id: 'gebouw',
			name: 'Hele gebouw',
			members: 48,
			note: 'Iedereen in het gebouw',
			messages: [
				{
					id: 'g1',
					author: 'Sanne',
					unit: 'beheerder',
					time: '09:12',
					body: 'De glasbak achter is weer geleegd. Graag geen dozen ernaast zetten.'
				},
				{
					id: 'g2',
					author: 'Tomasz',
					unit: '5e',
					time: '10:40',
					body: 'Iemand een tip voor een goede fietsenmaker in de buurt?',
					thread: [
						{ author: 'Ada', body: 'Radhaus in de Kopernikusstraße, snel en niet duur.' },
						{ author: 'Tomasz', body: 'Dank je!' }
					]
				}
			]
		},
		{
			id: '3e',
			name: '3e verdieping',
			members: 8,
			note: 'Alleen zichtbaar voor deze verdieping',
			messages: [
				{
					id: 'd1',
					author: 'Lena',
					unit: '4e',
					time: '18:02',
					body: 'Ruikt iemand anders ook gas bij de lift?',
					thread: [
						{ author: 'Mira', body: 'Ik ruik het ook, ik bel de netbeheerder.' },
						{ author: 'Jonas', body: 'Ik zet de ramen in het trappenhuis open.' },
						{ author: 'Mira', body: 'Ze komen binnen een uur.' }
					]
				},
				{
					id: 'd2',
					author: 'Jonas',
					unit: '3e',
					time: '18:20',
					body: 'Netbeheerder is geweest, was de afvoer van nummer 9. Alles veilig.'
				},
				{
					id: 'd3',
					author: 'Jij',
					unit: '3e',
					time: '18:24',
					body: 'Dank je! Iemand zin in soep? Ik heb te veel gemaakt.'
				},
				{
					id: 'd4',
					author: 'Mira',
					unit: '1e',
					time: '18:31',
					body: 'Ja graag, ik kom zo een kom halen.'
				}
			]
		},
		{
			id: 'tuin',
			name: 'Tuingroep',
			members: 6,
			note: 'Werkgroep voor de binnentuin',
			messages: [
				{
					id: 't1',
					author: 'Ada',
					unit: 'begane grond',
					time: 'gisteren',
					body: 'Zaterdag bollen planten? Ik heb er honderd gekocht.'
				}
			]
		}
	]
};

const en: DemoContent = {
	me: { name: 'You', unit: '3rd' },

	group: {
		name: 'Ahorn 12',
		place: 'Berlin-Wedding',
		members: 48,
		dateLine: 'Saturday 24 October'
	},

	subgroups: [
		{ id: 'gebouw', name: 'Whole building' },
		{ id: '3e', name: '3rd floor' },
		{ id: 'tuin', name: 'Garden group' }
	],

	announcement: {
		from: 'From the admin',
		title: 'Water shut off Tue 27 Oct, 9–12',
		body: 'Fill a pan or bottle beforehand. The lift keeps working.'
	},

	events: [
		{
			id: 'borrel',
			weekday: 'Thu',
			day: '29',
			month: 'Oct',
			title: 'Drinks on the roof',
			time: '19:00',
			place: 'Roof terrace',
			description: 'Bring something to drink. If it rains, in the common room.',
			attendees: ['Mira', 'Jonas', 'Lena', 'Sam', 'Ada', 'Tomasz'],
			attending: true
		},
		{
			id: 'schoonmaak',
			weekday: 'Sat',
			day: '31',
			month: 'Oct',
			title: 'Bike cellar cleaning day',
			time: '10:00',
			place: 'Cellar',
			description: 'We tidy up together. Bikes without a label go to the second-hand shop.',
			attendees: ['Sanne', 'Sam'],
			attending: false
		},
		{
			id: 'vergadering',
			weekday: 'Tue',
			day: '3',
			month: 'Nov',
			title: 'Residents’ meeting',
			time: '20:00',
			place: 'Common room',
			description: 'On the agenda: the new locks, the garden and the Christmas drinks.',
			attendees: ['Sanne', 'Mira', 'Ada'],
			attending: false
		}
	],

	posts: [
		{
			id: 'fietsenkelder',
			author: 'Sanne',
			unit: 'admin',
			when: '2 weeks ago',
			subgroup: 'gebouw',
			title: 'House rules for the bike cellar',
			body: 'Bikes without a label go to the second-hand shop on 1 December. Labels are by the letterboxes.',
			pinned: true,
			liked: [],
			comments: []
		},
		{
			id: 'pakketje',
			author: 'Mira',
			unit: '1st',
			when: 'today 11:20',
			subgroup: 'gebouw',
			title: 'Took in a parcel for Weber',
			body: 'It is at my place, number 4. I am home after six tonight.',
			liked: ['Weber'],
			comments: [{ author: 'Weber', body: 'Thank you! I will pick it up at seven.' }]
		},
		{
			id: 'ladder',
			author: 'Jonas',
			unit: '3rd',
			when: 'yesterday',
			subgroup: '3e',
			title: 'Who has a 3-metre ladder?',
			body: 'The lamp in the stairwell on the 3rd floor is broken. I will replace it, if someone has a ladder.',
			photo: 'Lamp in the stairwell',
			liked: ['Lena', 'Mira'],
			comments: [
				{ author: 'Lena', body: 'It is in the cellar, box 12. You know the code.' },
				{ author: 'Jonas', body: 'Great, I will get it tonight.' }
			]
		},
		{
			id: 'tomaten',
			author: 'Ada',
			unit: 'ground floor',
			when: 'Monday',
			subgroup: 'tuin',
			title: 'The last tomatoes of the season',
			body: 'There are still a few bunches in the planter by the back door. Help yourself.',
			liked: ['Sam'],
			comments: []
		}
	],

	items: [
		{
			id: 'boor',
			title: 'Drill',
			kind: 'lenen',
			owner: 'Lena',
			unit: '4th',
			note: 'With hammer mode and a box of drill bits.',
			requested: false
		},
		{
			id: 'ladder',
			title: 'Ladder, 3 metres',
			kind: 'lenen',
			owner: 'Lena',
			unit: '4th',
			note: 'In the cellar, box 12.',
			requested: false
		},
		{
			id: 'fietsje',
			title: 'Child’s bike',
			kind: 'weggeven',
			owner: 'Sam',
			unit: '2nd',
			note: '16 inch, with stabilisers. Pick up on the 2nd floor.',
			requested: false
		},
		{
			id: 'raclette',
			title: 'Raclette set',
			kind: 'lenen',
			owner: 'Mira',
			unit: '1st',
			note: 'For eight people.',
			requested: false
		}
	],

	poll: {
		question: 'New locks for the bike cellar?',
		closes: 'closes Friday',
		options: [
			{ id: 'code', label: 'Yes, with a code', votes: 9 },
			{ id: 'sleutel', label: 'Yes, with a key', votes: 4 },
			{ id: 'nee', label: 'No, leave it as it is', votes: 3 }
		]
	},

	channels: [
		{
			id: 'gebouw',
			name: 'Whole building',
			members: 48,
			note: 'Everyone in the building',
			messages: [
				{
					id: 'g1',
					author: 'Sanne',
					unit: 'admin',
					time: '09:12',
					body: 'The bottle bank at the back has been emptied again. Please do not put boxes next to it.'
				},
				{
					id: 'g2',
					author: 'Tomasz',
					unit: '5th',
					time: '10:40',
					body: 'Does anyone know a good bike repair shop nearby?',
					thread: [
						{ author: 'Ada', body: 'Radhaus in Kopernikusstraße, fast and not expensive.' },
						{ author: 'Tomasz', body: 'Thank you!' }
					]
				}
			]
		},
		{
			id: '3e',
			name: '3rd floor',
			members: 8,
			note: 'Only visible to this floor',
			messages: [
				{
					id: 'd1',
					author: 'Lena',
					unit: '4th',
					time: '18:02',
					body: 'Does anyone else smell gas by the lift?',
					thread: [
						{ author: 'Mira', body: 'I smell it too, I am calling the gas network operator.' },
						{ author: 'Jonas', body: 'I am opening the windows in the stairwell.' },
						{ author: 'Mira', body: 'They are coming within an hour.' }
					]
				},
				{
					id: 'd2',
					author: 'Jonas',
					unit: '3rd',
					time: '18:20',
					body: 'The gas network operator has been, it was the drain of number 9. All safe.'
				},
				{
					id: 'd3',
					author: 'You',
					unit: '3rd',
					time: '18:24',
					body: 'Thanks! Does anyone feel like soup? I made too much.'
				},
				{
					id: 'd4',
					author: 'Mira',
					unit: '1st',
					time: '18:31',
					body: 'Yes please, I will come and get a bowl soon.'
				}
			]
		},
		{
			id: 'tuin',
			name: 'Garden group',
			members: 6,
			note: 'Working group for the courtyard',
			messages: [
				{
					id: 't1',
					author: 'Ada',
					unit: 'ground floor',
					time: 'yesterday',
					body: 'Plant bulbs on Saturday? I bought a hundred.'
				}
			]
		}
	]
};

const de: DemoContent = {
	me: { name: 'Du', unit: '3. Etage' },

	group: {
		name: 'Ahorn 12',
		place: 'Berlin-Wedding',
		members: 48,
		dateLine: 'Samstag, 24. Oktober'
	},

	subgroups: [
		{ id: 'gebouw', name: 'Ganzes Haus' },
		{ id: '3e', name: '3. Etage' },
		{ id: 'tuin', name: 'Gartengruppe' }
	],

	announcement: {
		from: 'Von der Verwaltung',
		title: 'Wasser abgestellt Di, 27. Okt., 9–12 Uhr',
		body: 'Füll vorher einen Topf oder eine Flasche. Der Aufzug fährt weiter.'
	},

	events: [
		{
			id: 'borrel',
			weekday: 'Do',
			day: '29',
			month: 'Okt',
			title: 'Umtrunk auf dem Dach',
			time: '19:00',
			place: 'Dachterrasse',
			description: 'Bring etwas zu trinken mit. Bei Regen im Gemeinschaftsraum.',
			attendees: ['Mira', 'Jonas', 'Lena', 'Sam', 'Ada', 'Tomasz'],
			attending: true
		},
		{
			id: 'schoonmaak',
			weekday: 'Sa',
			day: '31',
			month: 'Okt',
			title: 'Putztag im Fahrradkeller',
			time: '10:00',
			place: 'Keller',
			description: 'Wir räumen zusammen auf. Fahrräder ohne Schild gehen ans Sozialkaufhaus.',
			attendees: ['Sanne', 'Sam'],
			attending: false
		},
		{
			id: 'vergadering',
			weekday: 'Di',
			day: '3',
			month: 'Nov',
			title: 'Hausversammlung',
			time: '20:00',
			place: 'Gemeinschaftsraum',
			description: 'Auf der Tagesordnung: die neuen Schlösser, der Garten und die Weihnachtsfeier.',
			attendees: ['Sanne', 'Mira', 'Ada'],
			attending: false
		}
	],

	posts: [
		{
			id: 'fietsenkelder',
			author: 'Sanne',
			unit: 'Verwaltung',
			when: 'vor 2 Wochen',
			subgroup: 'gebouw',
			title: 'Hausregeln für den Fahrradkeller',
			body: 'Fahrräder ohne Schild gehen am 1. Dezember ans Sozialkaufhaus. Schilder liegen bei den Briefkästen.',
			pinned: true,
			liked: [],
			comments: []
		},
		{
			id: 'pakketje',
			author: 'Mira',
			unit: '1. Etage',
			when: 'heute 11:20',
			subgroup: 'gebouw',
			title: 'Paket für Weber angenommen',
			body: 'Liegt bei mir, Nummer 4. Ich bin heute Abend ab sechs zu Hause.',
			liked: ['Weber'],
			comments: [{ author: 'Weber', body: 'Danke dir! Ich hole es um sieben ab.' }]
		},
		{
			id: 'ladder',
			author: 'Jonas',
			unit: '3. Etage',
			when: 'gestern',
			subgroup: '3e',
			title: 'Wer hat eine 3-Meter-Leiter?',
			body: 'Die Lampe im Treppenhaus auf der 3. Etage ist kaputt. Ich tausche sie aus, wenn jemand eine Leiter hat.',
			photo: 'Lampe im Treppenhaus',
			liked: ['Lena', 'Mira'],
			comments: [
				{ author: 'Lena', body: 'Steht im Keller, Abteil 12. Den Code kennst du.' },
				{ author: 'Jonas', body: 'Super, ich hole sie heute Abend.' }
			]
		},
		{
			id: 'tomaten',
			author: 'Ada',
			unit: 'Erdgeschoss',
			when: 'Montag',
			subgroup: 'tuin',
			title: 'Die letzten Tomaten der Saison',
			body: 'Im Kübel an der Hintertür hängen noch ein paar Rispen. Nehmt euch gern welche.',
			liked: ['Sam'],
			comments: []
		}
	],

	items: [
		{
			id: 'boor',
			title: 'Bohrmaschine',
			kind: 'lenen',
			owner: 'Lena',
			unit: '4. Etage',
			note: 'Mit Schlagbohrfunktion und einer Schachtel Bohrer.',
			requested: false
		},
		{
			id: 'ladder',
			title: 'Leiter, 3 Meter',
			kind: 'lenen',
			owner: 'Lena',
			unit: '4. Etage',
			note: 'Steht im Keller, Abteil 12.',
			requested: false
		},
		{
			id: 'fietsje',
			title: 'Kinderfahrrad',
			kind: 'weggeven',
			owner: 'Sam',
			unit: '2. Etage',
			note: '16 Zoll, mit Stützrädern. Abholung auf der 2. Etage.',
			requested: false
		},
		{
			id: 'raclette',
			title: 'Raclette-Set',
			kind: 'lenen',
			owner: 'Mira',
			unit: '1. Etage',
			note: 'Für acht Personen.',
			requested: false
		}
	],

	poll: {
		question: 'Neue Schlösser für den Fahrradkeller?',
		closes: 'endet am Freitag',
		options: [
			{ id: 'code', label: 'Ja, mit einem Code', votes: 9 },
			{ id: 'sleutel', label: 'Ja, mit einem Schlüssel', votes: 4 },
			{ id: 'nee', label: 'Nein, so lassen', votes: 3 }
		]
	},

	channels: [
		{
			id: 'gebouw',
			name: 'Ganzes Haus',
			members: 48,
			note: 'Alle im Haus',
			messages: [
				{
					id: 'g1',
					author: 'Sanne',
					unit: 'Verwaltung',
					time: '09:12',
					body: 'Der Glascontainer hinten ist wieder geleert. Bitte keine Kartons danebenstellen.'
				},
				{
					id: 'g2',
					author: 'Tomasz',
					unit: '5. Etage',
					time: '10:40',
					body: 'Kennt jemand eine gute Fahrradwerkstatt in der Nähe?',
					thread: [
						{ author: 'Ada', body: 'Radhaus in der Kopernikusstraße, schnell und nicht teuer.' },
						{ author: 'Tomasz', body: 'Danke dir!' }
					]
				}
			]
		},
		{
			id: '3e',
			name: '3. Etage',
			members: 8,
			note: 'Nur für diese Etage sichtbar',
			messages: [
				{
					id: 'd1',
					author: 'Lena',
					unit: '4. Etage',
					time: '18:02',
					body: 'Riecht noch jemand Gas am Aufzug?',
					thread: [
						{ author: 'Mira', body: 'Ich rieche es auch, ich rufe den Netzbetreiber an.' },
						{ author: 'Jonas', body: 'Ich mache die Fenster im Treppenhaus auf.' },
						{ author: 'Mira', body: 'Sie kommen innerhalb einer Stunde.' }
					]
				},
				{
					id: 'd2',
					author: 'Jonas',
					unit: '3. Etage',
					time: '18:20',
					body: 'Der Netzbetreiber war da, es war der Abfluss von Nummer 9. Alles sicher.'
				},
				{
					id: 'd3',
					author: 'Du',
					unit: '3. Etage',
					time: '18:24',
					body: 'Danke! Hat jemand Lust auf Suppe? Ich habe zu viel gekocht.'
				},
				{
					id: 'd4',
					author: 'Mira',
					unit: '1. Etage',
					time: '18:31',
					body: 'Ja gern, ich hole mir gleich eine Schüssel.'
				}
			]
		},
		{
			id: 'tuin',
			name: 'Gartengruppe',
			members: 6,
			note: 'Arbeitsgruppe für den Innenhof',
			messages: [
				{
					id: 't1',
					author: 'Ada',
					unit: 'Erdgeschoss',
					time: 'gestern',
					body: 'Am Samstag Blumenzwiebeln pflanzen? Ich habe hundert gekauft.'
				}
			]
		}
	]
};

const fr: DemoContent = {
	me: { name: 'Vous', unit: '3e' },

	group: {
		name: 'Ahorn 12',
		place: 'Berlin-Wedding',
		members: 48,
		dateLine: 'Samedi 24 octobre'
	},

	subgroups: [
		{ id: 'gebouw', name: 'Tout l’immeuble' },
		{ id: '3e', name: '3e étage' },
		{ id: 'tuin', name: 'Groupe jardin' }
	],

	announcement: {
		from: 'De l’administrateur',
		title: 'Eau coupée mar. 27 oct., 9 h–12 h',
		body: 'Remplissez d’abord une casserole ou une bouteille. L’ascenseur continue de fonctionner.'
	},

	events: [
		{
			id: 'borrel',
			weekday: 'jeu',
			day: '29',
			month: 'oct.',
			title: 'Apéritif sur le toit',
			time: '19:00',
			place: 'Terrasse sur le toit',
			description: 'Apportez quelque chose à boire. En cas de pluie, dans la salle commune.',
			attendees: ['Mira', 'Jonas', 'Lena', 'Sam', 'Ada', 'Tomasz'],
			attending: true
		},
		{
			id: 'schoonmaak',
			weekday: 'sam',
			day: '31',
			month: 'oct.',
			title: 'Journée de nettoyage de la cave à vélos',
			time: '10:00',
			place: 'Cave',
			description:
				'Nous rangeons ensemble. Les vélos sans étiquette partent au magasin d’occasion.',
			attendees: ['Sanne', 'Sam'],
			attending: false
		},
		{
			id: 'vergadering',
			weekday: 'mar',
			day: '3',
			month: 'nov.',
			title: 'Réunion des habitants',
			time: '20:00',
			place: 'Salle commune',
			description: 'À l’ordre du jour : les nouveaux verrous, le jardin et l’apéritif de Noël.',
			attendees: ['Sanne', 'Mira', 'Ada'],
			attending: false
		}
	],

	posts: [
		{
			id: 'fietsenkelder',
			author: 'Sanne',
			unit: 'administration',
			when: 'il y a 2 semaines',
			subgroup: 'gebouw',
			title: 'Règles de la cave à vélos',
			body: 'Les vélos sans étiquette partent le 1er décembre au magasin d’occasion. Les étiquettes se trouvent près des boîtes aux lettres.',
			pinned: true,
			liked: [],
			comments: []
		},
		{
			id: 'pakketje',
			author: 'Mira',
			unit: '1er',
			when: 'aujourd’hui 11:20',
			subgroup: 'gebouw',
			title: 'Colis pour Weber réceptionné',
			body: 'Il est chez moi, numéro 4. Je rentre ce soir après six heures.',
			liked: ['Weber'],
			comments: [{ author: 'Weber', body: 'Merci ! Je passe le chercher à sept heures.' }]
		},
		{
			id: 'ladder',
			author: 'Jonas',
			unit: '3e',
			when: 'hier',
			subgroup: '3e',
			title: 'Qui a une échelle de 3 mètres ?',
			body: 'La lampe de l’escalier au 3e est cassée. Je la remplace si quelqu’un a une échelle.',
			photo: 'Lampe dans l’escalier',
			liked: ['Lena', 'Mira'],
			comments: [
				{ author: 'Lena', body: 'Elle est dans la cave, box 12. Tu connais le code.' },
				{ author: 'Jonas', body: 'Super, je la prends ce soir.' }
			]
		},
		{
			id: 'tomaten',
			author: 'Ada',
			unit: 'rez-de-chaussée',
			when: 'lundi',
			subgroup: 'tuin',
			title: 'Les dernières tomates de la saison',
			body: 'Il reste quelques grappes dans le bac près de la porte de derrière. Servez-vous.',
			liked: ['Sam'],
			comments: []
		}
	],

	items: [
		{
			id: 'boor',
			title: 'Perceuse',
			kind: 'lenen',
			owner: 'Lena',
			unit: '4e',
			note: 'Avec fonction perçage à percussion et une boîte de forets.',
			requested: false
		},
		{
			id: 'ladder',
			title: 'Échelle, 3 mètres',
			kind: 'lenen',
			owner: 'Lena',
			unit: '4e',
			note: 'Elle est dans la cave, box 12.',
			requested: false
		},
		{
			id: 'fietsje',
			title: 'Vélo d’enfant',
			kind: 'weggeven',
			owner: 'Sam',
			unit: '2e',
			note: '16 pouces, avec roues stabilisatrices. À récupérer au 2e.',
			requested: false
		},
		{
			id: 'raclette',
			title: 'Appareil à raclette',
			kind: 'lenen',
			owner: 'Mira',
			unit: '1er',
			note: 'Pour huit personnes.',
			requested: false
		}
	],

	poll: {
		question: 'De nouveaux verrous pour la cave à vélos ?',
		closes: 'se termine vendredi',
		options: [
			{ id: 'code', label: 'Oui, avec un code', votes: 9 },
			{ id: 'sleutel', label: 'Oui, avec une clé', votes: 4 },
			{ id: 'nee', label: 'Non, laisser comme ça', votes: 3 }
		]
	},

	channels: [
		{
			id: 'gebouw',
			name: 'Tout l’immeuble',
			members: 48,
			note: 'Tout le monde dans l’immeuble',
			messages: [
				{
					id: 'g1',
					author: 'Sanne',
					unit: 'administration',
					time: '09:12',
					body: 'Le conteneur à verre à l’arrière a de nouveau été vidé. Merci de ne rien poser à côté.'
				},
				{
					id: 'g2',
					author: 'Tomasz',
					unit: '5e',
					time: '10:40',
					body: 'Quelqu’un connaît un bon réparateur de vélos dans le coin ?',
					thread: [
						{
							author: 'Ada',
							body: 'Radhaus dans la Kopernikusstraße, rapide et pas cher.'
						},
						{ author: 'Tomasz', body: 'Merci !' }
					]
				}
			]
		},
		{
			id: '3e',
			name: '3e étage',
			members: 8,
			note: 'Visible uniquement pour cet étage',
			messages: [
				{
					id: 'd1',
					author: 'Lena',
					unit: '4e',
					time: '18:02',
					body: 'Quelqu’un d’autre sent le gaz près de l’ascenseur ?',
					thread: [
						{
							author: 'Mira',
							body: 'Je le sens aussi, j’appelle le gestionnaire du réseau.'
						},
						{ author: 'Jonas', body: 'J’ouvre les fenêtres de l’escalier.' },
						{ author: 'Mira', body: 'Ils arrivent dans une heure.' }
					]
				},
				{
					id: 'd2',
					author: 'Jonas',
					unit: '3e',
					time: '18:20',
					body: 'Le gestionnaire du réseau est passé, c’était le drain du numéro 9. Tout est sûr.'
				},
				{
					id: 'd3',
					author: 'Vous',
					unit: '3e',
					time: '18:24',
					body: 'Merci ! Quelqu’un a envie de soupe ? J’en ai fait trop.'
				},
				{
					id: 'd4',
					author: 'Mira',
					unit: '1er',
					time: '18:31',
					body: 'Oui, avec plaisir, je viens en chercher un bol.'
				}
			]
		},
		{
			id: 'tuin',
			name: 'Groupe jardin',
			members: 6,
			note: 'Groupe de travail pour la cour intérieure',
			messages: [
				{
					id: 't1',
					author: 'Ada',
					unit: 'rez-de-chaussée',
					time: 'hier',
					body: 'Samedi, on plante des bulbes ? J’en ai acheté cent.'
				}
			]
		}
	]
};

const es: DemoContent = {
	me: { name: 'Tú', unit: '3.º' },

	group: {
		name: 'Ahorn 12',
		place: 'Berlin-Wedding',
		members: 48,
		dateLine: 'Sábado 24 de octubre'
	},

	subgroups: [
		{ id: 'gebouw', name: 'Todo el edificio' },
		{ id: '3e', name: '3.ª planta' },
		{ id: 'tuin', name: 'Grupo del jardín' }
	],

	announcement: {
		from: 'Del administrador',
		title: 'Sin agua el mar. 27 oct., de 9 a 12 h',
		body: 'Llena antes una olla o una botella. El ascensor sigue funcionando.'
	},

	events: [
		{
			id: 'borrel',
			weekday: 'jue',
			day: '29',
			month: 'oct.',
			title: 'Copas en la azotea',
			time: '19:00',
			place: 'Terraza de la azotea',
			description: 'Trae algo de beber. Si llueve, en la sala común.',
			attendees: ['Mira', 'Jonas', 'Lena', 'Sam', 'Ada', 'Tomasz'],
			attending: true
		},
		{
			id: 'schoonmaak',
			weekday: 'sáb',
			day: '31',
			month: 'oct.',
			title: 'Día de limpieza del sótano de las bicis',
			time: '10:00',
			place: 'Sótano',
			description: 'Ordenamos juntos. Las bicis sin etiqueta se van a la tienda de segunda mano.',
			attendees: ['Sanne', 'Sam'],
			attending: false
		},
		{
			id: 'vergadering',
			weekday: 'mar',
			day: '3',
			month: 'nov.',
			title: 'Reunión de vecinos',
			time: '20:00',
			place: 'Sala común',
			description: 'Orden del día: las cerraduras nuevas, el jardín y las copas de Navidad.',
			attendees: ['Sanne', 'Mira', 'Ada'],
			attending: false
		}
	],

	posts: [
		{
			id: 'fietsenkelder',
			author: 'Sanne',
			unit: 'administración',
			when: 'hace 2 semanas',
			subgroup: 'gebouw',
			title: 'Normas del sótano de las bicis',
			body: 'Las bicis sin etiqueta se van el 1 de diciembre a la tienda de segunda mano. Las etiquetas están junto a los buzones.',
			pinned: true,
			liked: [],
			comments: []
		},
		{
			id: 'pakketje',
			author: 'Mira',
			unit: '1.º',
			when: 'hoy a las 11:20',
			subgroup: 'gebouw',
			title: 'Paquete de Weber recogido',
			body: 'Está en mi casa, número 4. Esta noche vuelvo después de las seis.',
			liked: ['Weber'],
			comments: [{ author: 'Weber', body: '¡Gracias! Paso a por él a las siete.' }]
		},
		{
			id: 'ladder',
			author: 'Jonas',
			unit: '3.º',
			when: 'ayer',
			subgroup: '3e',
			title: '¿Quién tiene una escalera de 3 metros?',
			body: 'La lámpara de la escalera de la 3.ª planta está rota. La cambio yo si alguien tiene una escalera.',
			photo: 'Lámpara de la escalera',
			liked: ['Lena', 'Mira'],
			comments: [
				{ author: 'Lena', body: 'Está en el sótano, trastero 12. Ya sabes el código.' },
				{ author: 'Jonas', body: 'Genial, la cojo esta noche.' }
			]
		},
		{
			id: 'tomaten',
			author: 'Ada',
			unit: 'planta baja',
			when: 'el lunes',
			subgroup: 'tuin',
			title: 'Los últimos tomates de la temporada',
			body: 'Quedan unos cuantos racimos en el cajón junto a la puerta de atrás. Servíos.',
			liked: ['Sam'],
			comments: []
		}
	],

	items: [
		{
			id: 'boor',
			title: 'Taladro',
			kind: 'lenen',
			owner: 'Lena',
			unit: '4.º',
			note: 'Con función de percutor y una caja de brocas.',
			requested: false
		},
		{
			id: 'ladder',
			title: 'Escalera, 3 metros',
			kind: 'lenen',
			owner: 'Lena',
			unit: '4.º',
			note: 'Está en el sótano, trastero 12.',
			requested: false
		},
		{
			id: 'fietsje',
			title: 'Bici infantil',
			kind: 'weggeven',
			owner: 'Sam',
			unit: '2.º',
			note: '16 pulgadas, con ruedines. Se recoge en la 2.ª planta.',
			requested: false
		},
		{
			id: 'raclette',
			title: 'Aparato de raclette',
			kind: 'lenen',
			owner: 'Mira',
			unit: '1.º',
			note: 'Para ocho personas.',
			requested: false
		}
	],

	poll: {
		question: '¿Cerraduras nuevas para el sótano de las bicis?',
		closes: 'termina el viernes',
		options: [
			{ id: 'code', label: 'Sí, con código', votes: 9 },
			{ id: 'sleutel', label: 'Sí, con llave', votes: 4 },
			{ id: 'nee', label: 'No, dejarlo como está', votes: 3 }
		]
	},

	channels: [
		{
			id: 'gebouw',
			name: 'Todo el edificio',
			members: 48,
			note: 'Todos los del edificio',
			messages: [
				{
					id: 'g1',
					author: 'Sanne',
					unit: 'administración',
					time: '09:12',
					body: 'Han vuelto a vaciar el contenedor de vidrio de atrás. Por favor, no dejéis nada al lado.'
				},
				{
					id: 'g2',
					author: 'Tomasz',
					unit: '5.º',
					time: '10:40',
					body: '¿Alguien conoce un buen taller de bicis por aquí?',
					thread: [
						{
							author: 'Ada',
							body: 'Radhaus, en la Kopernikusstraße: rápidos y baratos.'
						},
						{ author: 'Tomasz', body: '¡Gracias!' }
					]
				}
			]
		},
		{
			id: '3e',
			name: '3.ª planta',
			members: 8,
			note: 'Solo visible para esta planta',
			messages: [
				{
					id: 'd1',
					author: 'Lena',
					unit: '4.º',
					time: '18:02',
					body: '¿Alguien más huele a gas junto al ascensor?',
					thread: [
						{
							author: 'Mira',
							body: 'Yo también lo huelo, llamo a la empresa de la red de gas.'
						},
						{ author: 'Jonas', body: 'Abro las ventanas de la escalera.' },
						{ author: 'Mira', body: 'Llegan dentro de una hora.' }
					]
				},
				{
					id: 'd2',
					author: 'Jonas',
					unit: '3.º',
					time: '18:20',
					body: 'Ya ha pasado el técnico de la red: era el desagüe del número 9. Todo en orden.'
				},
				{
					id: 'd3',
					author: 'Tú',
					unit: '3.º',
					time: '18:24',
					body: '¡Gracias! ¿Alguien quiere sopa? He hecho demasiada.'
				},
				{
					id: 'd4',
					author: 'Mira',
					unit: '1.º',
					time: '18:31',
					body: 'Sí, encantada, voy a por un plato.'
				}
			]
		},
		{
			id: 'tuin',
			name: 'Grupo del jardín',
			members: 6,
			note: 'Grupo de trabajo del patio interior',
			messages: [
				{
					id: 't1',
					author: 'Ada',
					unit: 'planta baja',
					time: 'ayer',
					body: '¿Plantamos bulbos el sábado? He comprado cien.'
				}
			]
		}
	]
};

const it: DemoContent = {
	me: { name: 'Tu', unit: '3º' },

	group: {
		name: 'Ahorn 12',
		place: 'Berlin-Wedding',
		members: 48,
		dateLine: 'Sabato 24 ottobre'
	},

	subgroups: [
		{ id: 'gebouw', name: 'Tutto l’edificio' },
		{ id: '3e', name: '3º piano' },
		{ id: 'tuin', name: 'Gruppo del giardino' }
	],

	announcement: {
		from: 'Dall’amministratore',
		title: 'Acqua interrotta mar. 27 ott., 9–12',
		body: 'Riempi prima una pentola o una bottiglia. L’ascensore continua a funzionare.'
	},

	events: [
		{
			id: 'borrel',
			weekday: 'gio',
			day: '29',
			month: 'ott.',
			title: 'Aperitivo sul tetto',
			time: '19:00',
			place: 'Terrazza sul tetto',
			description: 'Porta qualcosa da bere. Se piove, nella sala comune.',
			attendees: ['Mira', 'Jonas', 'Lena', 'Sam', 'Ada', 'Tomasz'],
			attending: true
		},
		{
			id: 'schoonmaak',
			weekday: 'sab',
			day: '31',
			month: 'ott.',
			title: 'Giornata di pulizia della cantina delle bici',
			time: '10:00',
			place: 'Cantina',
			description:
				'Mettiamo in ordine insieme. Le bici senza etichetta vanno al negozio dell’usato.',
			attendees: ['Sanne', 'Sam'],
			attending: false
		},
		{
			id: 'vergadering',
			weekday: 'mar',
			day: '3',
			month: 'nov.',
			title: 'Riunione dei condomini',
			time: '20:00',
			place: 'Sala comune',
			description:
				'All’ordine del giorno: le nuove serrature, il giardino e l’aperitivo di Natale.',
			attendees: ['Sanne', 'Mira', 'Ada'],
			attending: false
		}
	],

	posts: [
		{
			id: 'fietsenkelder',
			author: 'Sanne',
			unit: 'amministrazione',
			when: '2 settimane fa',
			subgroup: 'gebouw',
			title: 'Regole della cantina delle bici',
			body: 'Le bici senza etichetta vanno il 1º dicembre al negozio dell’usato. Le etichette sono vicino alle cassette della posta.',
			pinned: true,
			liked: [],
			comments: []
		},
		{
			id: 'pakketje',
			author: 'Mira',
			unit: '1º',
			when: 'oggi alle 11:20',
			subgroup: 'gebouw',
			title: 'Pacco per Weber ritirato',
			body: 'È da me, numero 4. Stasera torno dopo le sei.',
			liked: ['Weber'],
			comments: [{ author: 'Weber', body: 'Grazie! Passo a prenderlo alle sette.' }]
		},
		{
			id: 'ladder',
			author: 'Jonas',
			unit: '3º',
			when: 'ieri',
			subgroup: '3e',
			title: 'Chi ha una scala da 3 metri?',
			body: 'La lampada delle scale al 3º piano è rotta. La sostituisco io se qualcuno ha una scala.',
			photo: 'Lampada delle scale',
			liked: ['Lena', 'Mira'],
			comments: [
				{ author: 'Lena', body: 'È in cantina, box 12. Il codice lo sai.' },
				{ author: 'Jonas', body: 'Perfetto, la prendo stasera.' }
			]
		},
		{
			id: 'tomaten',
			author: 'Ada',
			unit: 'piano terra',
			when: 'lunedì',
			subgroup: 'tuin',
			title: 'Gli ultimi pomodori della stagione',
			body: 'Ne restano alcuni grappoli nella cassetta vicino alla porta sul retro. Serviti pure.',
			liked: ['Sam'],
			comments: []
		}
	],

	items: [
		{
			id: 'boor',
			title: 'Trapano',
			kind: 'lenen',
			owner: 'Lena',
			unit: '4º',
			note: 'Con funzione a percussione e una scatola di punte.',
			requested: false
		},
		{
			id: 'ladder',
			title: 'Scala, 3 metri',
			kind: 'lenen',
			owner: 'Lena',
			unit: '4º',
			note: 'È in cantina, box 12.',
			requested: false
		},
		{
			id: 'fietsje',
			title: 'Bici per bambini',
			kind: 'weggeven',
			owner: 'Sam',
			unit: '2º',
			note: '16 pollici, con rotelle. Da ritirare al 2º piano.',
			requested: false
		},
		{
			id: 'raclette',
			title: 'Macchina per la raclette',
			kind: 'lenen',
			owner: 'Mira',
			unit: '1º',
			note: 'Per otto persone.',
			requested: false
		}
	],

	poll: {
		question: 'Nuove serrature per la cantina delle bici?',
		closes: 'termina venerdì',
		options: [
			{ id: 'code', label: 'Sì, con un codice', votes: 9 },
			{ id: 'sleutel', label: 'Sì, con una chiave', votes: 4 },
			{ id: 'nee', label: 'No, lasciare com’è', votes: 3 }
		]
	},

	channels: [
		{
			id: 'gebouw',
			name: 'Tutto l’edificio',
			members: 48,
			note: 'Tutti nell’edificio',
			messages: [
				{
					id: 'g1',
					author: 'Sanne',
					unit: 'amministrazione',
					time: '09:12',
					body: 'Il contenitore del vetro sul retro è stato di nuovo svuotato. Per favore, non lasciate niente accanto.'
				},
				{
					id: 'g2',
					author: 'Tomasz',
					unit: '5º',
					time: '10:40',
					body: 'Qualcuno conosce un buon riparatore di bici qui vicino?',
					thread: [
						{
							author: 'Ada',
							body: 'Radhaus in Kopernikusstraße, veloci ed economici.'
						},
						{ author: 'Tomasz', body: 'Grazie!' }
					]
				}
			]
		},
		{
			id: '3e',
			name: '3º piano',
			members: 8,
			note: 'Visibile solo per questo piano',
			messages: [
				{
					id: 'd1',
					author: 'Lena',
					unit: '4º',
					time: '18:02',
					body: 'Qualcun altro sente odore di gas vicino all’ascensore?',
					thread: [
						{
							author: 'Mira',
							body: 'Lo sento anch’io, chiamo il gestore della rete.'
						},
						{ author: 'Jonas', body: 'Apro le finestre delle scale.' },
						{ author: 'Mira', body: 'Arrivano tra un’ora.' }
					]
				},
				{
					id: 'd2',
					author: 'Jonas',
					unit: '3º',
					time: '18:20',
					body: 'Il gestore è passato: era lo scarico del numero 9. Tutto a posto.'
				},
				{
					id: 'd3',
					author: 'Tu',
					unit: '3º',
					time: '18:24',
					body: 'Grazie! Qualcuno vuole un po’ di zuppa? Ne ho fatta troppa.'
				},
				{
					id: 'd4',
					author: 'Mira',
					unit: '1º',
					time: '18:31',
					body: 'Sì, volentieri, passo a prendere una scodella.'
				}
			]
		},
		{
			id: 'tuin',
			name: 'Gruppo del giardino',
			members: 6,
			note: 'Gruppo di lavoro per il cortile interno',
			messages: [
				{
					id: 't1',
					author: 'Ada',
					unit: 'piano terra',
					time: 'ieri',
					body: 'Sabato piantiamo i bulbi? Ne ho comprati cento.'
				}
			]
		}
	]
};

export const demoData = { nl, en, de, fr, es, it } satisfies Record<Lang, DemoContent>;
