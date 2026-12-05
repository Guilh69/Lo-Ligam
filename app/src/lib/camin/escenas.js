// Les douze scènes de l'A1 et les cinq portes de l'accueil du nouveau parcours
// (lot 1, 2026-12-05). Reprises de la maquette retenue par Romain
// (/ensag/aplicacion, donadas.js, 2026-12-04) ; l'occitan est celui des phrases
// attestées du parcours, passé par lo Congrès (verificar-oc.mjs) le 2026-12-04.
import { UNITAT_1 } from './unitat-1.js';

/** Les douze scènes de l'A1, dans l'ordre du parcours (étape 2 du 04-12). */
export const UNITATS = [
	{ n: 1, fr: 'Saluer', oc: 'Adieu !' },
	{ n: 2, fr: 'Se présenter', oc: 'M’apèli…' },
	{ n: 3, fr: 'La famille', oc: 'La familha' },
	{ n: 4, fr: 'Au marché', oc: 'Al mercat' },
	{ n: 5, fr: 'L’heure, un rendez-vous', oc: 'Quina ora es ?' },
	{ n: 6, fr: 'Demander son chemin', oc: null },
	{ n: 7, fr: 'Sa journée', oc: 'Qué fas ?' },
	{ n: 8, fr: 'Un repas', oc: 'A taula' },
	{ n: 9, fr: 'Le temps qu’il fait', oc: 'Lo temps' },
	{ n: 10, fr: 'Avoir mal', oc: 'Lo cap me dòl' },
	{ n: 11, fr: 'Décrire', oc: 'Cossí es ?' },
	{ n: 12, fr: 'Une vraie rencontre', oc: null }
];

/**
 * Les unités qui ont du contenu. Dans ce lot, seule l'unité 1 s'ouvre ; les
 * autres gardent leur titre et disent « Bientôt ».
 */
export const CONTENUS = { 1: UNITAT_1 };

export const contenuDe = (n) => CONTENUS[n] ?? null;
export const scenaDe = (n) => UNITATS.find((u) => u.n === n) ?? null;

/**
 * Les cinq portes de l'accueil et leur court accueil. « test » reste dans les
 * données pour plus tard : le petit test de placement n'existe pas encore, la
 * porte « Je parle déjà » n'en parle donc pas.
 */
export const PÒRTAS = [
	{
		id: 'parli',
		fr: 'Je parle déjà',
		texte: ['Tu as l’oreille, souvent plus que tu ne le crois. Ici, tu mets l’écrit sur ce que tu sais dire.'],
		test: true
	},
	{
		id: 'familha',
		fr: 'Ma famille le parlait',
		texte: [
			'Beaucoup ont entendu l’occitan sans qu’on le leur apprenne. Ce que tu as entendu enfant revient vite à l’oreille.',
			'Tu as le droit de t’y mettre maintenant, même si on ne te l’a pas transmis.'
		]
	},
	{
		id: 'arribat',
		fr: 'Je viens d’arriver dans la région',
		texte: [
			'L’occitan est la langue d’ici : sur les panneaux, au marché, dans les noms de lieux.',
			'Nul besoin d’avoir grandi ici pour le parler. On commence par écouter.'
		]
	},
	{
		id: 'pais',
		fr: 'Je viens d’un autre pays',
		texte: [
			'Si tu apprends le français, l’occitan t’en paraîtra proche : beaucoup de mots se ressemblent.',
			'On commence par l’oreille, une phrase à la fois.'
		]
	},
	{
		id: 'curios',
		fr: 'Curieux ou curieuse, sans lien',
		texte: ['Pas besoin de raison pour apprendre une langue.', 'On écoute, on répète, et on voit où ça mène.']
	}
];

/** Les couleurs des tuiles de l'accueil : celles de ces unités (sans la brique, gardée pour les boutons). */
export const UNITATS_TEULAS = [2, 3, 4, 5, 8];

/**
 * Une phrase du nouveau parcours, retrouvée par son identifiant dans toutes les
 * unités : { id, oc, fr, precision, unitat } ou null si elle n'existe pas.
 */
export function phraseDe(id) {
	for (const u of Object.values(CONTENUS)) {
		if (Object.hasOwn(u.frases, id)) return { id, ...u.frases[id], unitat: u.n };
	}
	return null;
}

/** « D'où ça vient ? » d'une phrase : { lignes, notas, libres, unitat } ou null. */
export function explicationDe(id) {
	for (const u of Object.values(CONTENUS)) {
		if (Object.hasOwn(u.explicacions ?? {}, id)) return { ...u.explicacions[id], libres: u.libres, unitat: u.n };
	}
	return null;
}
