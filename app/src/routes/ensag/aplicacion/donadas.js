// Matière de la maquette /ensag/aplicacion (2026-12-04) : rien n'est branché,
// rien n'est enregistré. L'occitan est celui des phrases attestées du parcours,
// passé par lo Congrès (verificar-oc.mjs) le 2026-12-04 ; les sources viennent
// de la base des six livres (Libre/_IA/base, familles E et X).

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

/** L'avancement simulé : trois unités faites, la quatrième en cours. */
export const EN_CORS = 4;
export const estat = (n) => (n < EN_CORS ? 'fach' : n === EN_CORS ? 'ara' : 'clavat');

/** Les cinq portes de l'accueil et leur court accueil. */
export const PÒRTAS = [
	{
		id: 'parli',
		fr: 'Je parle déjà',
		texte: [
			'Tu as l’oreille, souvent plus que tu ne le crois. Ici, tu mets l’écrit sur ce que tu sais dire.',
			'Un petit test te place au bon endroit du parcours. Tu peux aussi commencer au début.'
		],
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

/** Les phrases déjà vues, pour la révision du jour. */
export const VISTAS = [
	{ id: 'adieu', oc: 'Adieu !', fr: 'Salut ! (à qui l’on tutoie)', u: 1, vista: 'il y a 4 jours', torna: 'dans 9 jours' },
	{ id: 'merce', oc: 'Mercé', fr: 'Merci', u: 1, vista: 'il y a 4 jours', torna: 'dans 9 jours' },
	{ id: 'plaser', oc: 'Amb plaser', fr: 'Avec plaisir (la réponse à merci)', u: 1, vista: 'il y a 2 jours', torna: 'dans 5 jours' },
	{ id: 'apeli', oc: 'M’apèli Romain', fr: 'Je m’appelle Romain', u: 2, vista: 'hier', torna: 'dans 3 jours' },
	{ id: 'qui', oc: 'Qui siès ?', fr: 'Qui es-tu ?', u: 2, vista: 'hier', torna: 'dans 3 jours' },
	{ id: 'ont', oc: 'D’ont siès ?', fr: 'D’où es-tu ?', u: 2, vista: 'hier', torna: 'demain' }
];

/** Les livres cités (base des six livres, pages imprimées). */
export const LIBRES = {
	ocben: 'Òc-ben !, livre de l’élève',
	insolit: 'Petit dictionnaire insolite de l’occitan et des Occitans'
};
