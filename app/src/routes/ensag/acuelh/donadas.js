// Textes de l'essai du nouvel accueil (2026-12-04). Repris de la maquette validée par Romain ; les phrases qui y étaient
// encore en français (textes de la carte, phrases des chiffres) sont traduites par Aran et chaque mot est vérifié par
// l'API de lo Congrès (scripts/verificar-oc.mjs). Sources des chiffres : maquette, _IA/sources_chiffres.md.
import { VISIO } from '#lib/data/planSite.js';

export const INTRO = {
	titol: 'Una lenga, sièis parlars.',
	txt: 'Vaquí sos sièis parlars. Cadun s’esclaira a son torn.'
};

// Les six parlers, dans l'ordre où la caméra les visite (celui des groupes .reg de carta.svg)
export const PARLARS = [
	{ nom: 'Gascon', vilas: 'Bordèu, Baiona, Pau, Aush', txt: 'Dels Pirenèus a l’ocean Atlantic. Sa varianta aranesa es lenga oficiala en Val d’Aran.' },
	{ nom: 'Lengadocian', vilas: 'Tolosa, Montpelhièr, Carcassona, Albi', txt: 'Lo parlar de Tolosa e de Montpelhièr, e lo d’aqueste site.' },
	{ nom: 'Provençal', vilas: 'Marselha, Niça, Avinhon, Tolon', txt: 'Del Ròse a Niça, amb Marselha, Avinhon e Tolon.' },
	{ nom: 'Lemosin', vilas: 'Limòtges, Tula', txt: 'Entorn de Limòtges e de Tula.' },
	{ nom: 'Auvernhat', vilas: 'Clarmont-Ferrand, Orlhac', txt: 'Entorn de Clarmont-Ferrand e d’Orlhac, al còr del Massís Central.' },
	{ nom: 'Vivaroaupenc', vilas: 'Valença, Gap, Dinha, Privàs', txt: 'De la Droma e de l’Ardecha als Aups e a las valadas occitanas d’Itàlia.' }
];

// Mots pleins : le mot, sa traduction française (le mot français d'usage entre parenthèses), et la forme française
// d'usage d'où part l'apparition du bandeau (« le mot français devient occitan », +page.svelte)
export const BANDEL = {
	titol: 'Qualques mots',
	mots: [
		['lo cabanon', 'le cabanon', 'cabanon'],
		['escagassar', 'esquinter (escagasser)', 'escagasser'],
		['lo pichon', 'le petit (pitchoun)', 'pitchoun'],
		['pecaire', 'hélas ! (peuchère)', 'peuchère'],
		['degun', 'personne (dégun)', 'dégun'],
		['la galejada', 'la galéjade', 'galéjade'],
		['la fogassa', 'la fougasse', 'fougasse'],
		['lo pastís', 'le pastis', 'pastis'],
		['lo caçolet', 'le cassoulet', 'cassoulet'],
		['la garriga', 'la garrigue', 'garrigue'],
		['lo mistral', 'le mistral', 'mistral'],
		['la cigala', 'la cigale', 'cigale'],
		['la calanca', 'la calanque', 'calanque'],
		['la petanca', 'la pétanque', 'pétanque']
	]
};

// Le manifeste, mot à mot ; vrai = l'une des trois idées (en couleur, et un geste de la croix)
export const MANIFEST = [
	['Aicí,'], ['l’occitan'], ['s’apren'], ['mai'], ['que'], ['mai'], ['en'], ['creant'],
	['ligam,', true], ['sens', true], ['vergonha', true], ['e'], ['amb', true], ['benvolença.', true]
];

export const XIFRAS = [
	{
		environ: true,
		num: '600 000',
		lib: 'locutors',
		nota: 'personas que parlan occitan en Nòva Aquitània, en Occitània e en Val d’Aran (2020).',
		font: 'Font :',
		titol: 'Office public de la langue occitane, enquête sociolinguistique 2020 (synthèse)',
		ligam: 'https://www.ofici-occitan.eu/wp-content/uploads/2020/08/Synthese-4-pages-sans-traits-de-coupe.pdf'
	},
	{
		num: '39',
		lib: 'departaments',
		nota: 'departaments ont se parla occitan, en tot o en partida, amb la Val d’Aran e las valadas occitanas d’Itàlia.',
		font: 'Font :',
		titol: 'Office public de la langue occitane, projet d’établissement 2025',
		ligam: 'https://www.felco-creo.org/wp-content/uploads/2025/08/20250306_DoC-projet-detablissement-OPLO.pdf'
	},
	{
		num: '10',
		lib: 'sègles de literatura',
		nota: 'Lo <i>Boecis</i>, poèma del sègle XI, es lo tèxte literari occitan mai ancian.',
		font: 'Font :',
		avans: 'édition Lavaud et Machicot (Institut d’études occitanes, 1950) et ',
		titol: 'ARLIMA',
		ligam: 'https://www.arlima.net/ad/boeci.html'
	}
];

// Les rubriques : tuiles numérotées ; leurs portes viennent du plan du site (lib/data/planSite.js). desc : la ligne
// de la page Dintrar (occitan écrit par Aran, mots vérifiés par l’API de lo Congrès, 2026-12-04 ; l’essai
// n’affiche que l’occitan, le français est gardé pour le site multilingue)
export const RUBRICAS = [
	{
		id: 'parla', num: '01', titol: 'Se parla', c: 'b1', href: '/parla', tota: 'Tota la rubrica',
		sota: ['Descobrís', 'la', 'geografia', 'occitana', 'e', 'las', 'produccions', 'en', 'lenga', 'nòstra.'],
		portes: [
			{ oc: 'La carta', href: '/carta', desc: { oc: 'La carta occitana, jaça per jaça, amb recèrca de luòc.', fr: 'La carte occitane, couche par couche, avec recherche de lieu.' } },
			{ oc: 'Cultura', href: '/cultura', desc: { oc: 'Fichas cortas sus la lenga, lo país e sos poètas.', fr: 'Des fiches courtes sur la langue, le pays et ses poètes.' } },
			{ oc: 'Òbras', href: '/obras', desc: { oc: 'Las òbras en occitan, art per art.', fr: 'Les œuvres en occitan, art par art.' } },
			{ oc: 'Articles', aviat: true, desc: { oc: 'Aviat.', fr: 'Bientôt.' } },
			{ oc: 'Mèdias', href: '/medias', desc: { oc: 'Las ràdios, las televisions e la premsa en occitan.', fr: 'Radios, télévisions et presse en occitan.' } }
		]
	},
	{
		id: 'apren', num: '02', titol: 'S’apren', c: 'b2', href: '/apren', tota: 'Tota la rubrica',
		sota: ['Descobrís,', 'apren', 'e', 'practica', 'la', 'lenga', 'a', 'ton', 'biais.'],
		portes: [
			{ oc: 'Lo parcors', href: '/aprene', desc: { oc: 'Los nivèls, leiçon per leiçon.', fr: 'Les niveaux, leçon par leçon.' } },
			{ oc: 'Anem !', href: '/anem', sota: 'per los pichons', desc: { oc: 'Se tòca una bèstia, s’ausís son nom.', fr: 'On touche une bête, on entend son nom.' } },
			{ oc: 'Jòcs', href: '/apren/jocs', desc: { oc: 'Jòcs d’adreça, de mots, de memòria e per escotar.', fr: 'Jeux d’adresse, de mots, de mémoire et d’écoute.' } },
			{ oc: 'Mots en imatges', href: '/mots', desc: { oc: 'Un tèma, sos mots, lor prononciacion e lor traduccion.', fr: 'Un thème, ses mots, leur prononciation et leur traduction.' } },
			{ oc: 'Remira', href: '/apren/remira', desc: { oc: 'Un moment de calma ont los mots se dessenhan en polsa d’aur.', fr: 'Un moment de calme où les mots se dessinent en poussière d’or.' } },
			{ oc: 'Gramatica', href: '/apren/gramatica', desc: { oc: 'La gramatica, nocion per nocion.', fr: 'La grammaire, notion par notion.' } },
			{ oc: 'Corses en visio', href: VISIO, desc: { oc: 'Corses sol a sol amb Romain ; lo primièr es ofèrt.', fr: 'Cours en tête-à-tête avec Romain ; le premier est offert.' } },
			{ oc: 'Ma progression', href: '/compte', desc: { oc: 'Un compte gratuit que garda ta progression.', fr: 'Un compte gratuit qui garde ta progression.' } }
		]
	},
	{
		id: 'amassa', num: '03', titol: 'Amassa', c: 'b3', href: '/amassa', tota: 'Tota la rubrica',
		sota: ['Crèa', 'ligam', 'amb', 'lo', 'mond', 'occitan.'],
		portes: [
			{ oc: 'Grops', href: '/grops', desc: { oc: 'Grops per parlar occitan amassa, prèp de tu o en linha.', fr: 'Des groupes pour parler occitan ensemble, près de chez toi ou en ligne.' } },
			{ oc: 'Boita d’idèas', href: '/ideas', desc: { oc: 'Una idèa per melhorar Lo Ligam.', fr: 'Une idée pour améliorer Lo Ligam.' } }
		]
	}
];

export const CITACION = {
	vers: ['« Espinchas dins la solelhada', 'passar d’un nivol lo pantai… »'],
	autor: 'Max Roqueta',
	obra: 'La pietat dau matin',
	an: 1963
};
