// La matière des écrans de la maquette « Réviser et jouer » (2026-12-05).
//
// Aucun mot occitan n'est écrit ici de nouveau : tout vient du site (les
// encadrés « À retenir » des modules, les listes de L'intrús, des Panièrs et de
// La sèrp), donc déjà passé à l'API de lo Congrès. Les listes ci-dessous ne font
// que choisir parmi ces mots ; leurs traductions sont celles des modules.
// `controle-donnees.test.js` vérifie, contre les modules, que chaque mot y est.

import { retirerMarques } from './bibliotheque.js';

/** Les mots des modules, chargés après l'affichage de la page (38 modules, dont 24 portent des mots : trop lourds pour la page entière). */
export async function chargerChoses() {
	const [{ choses }, { moduls }] = await Promise.all([import('#lib/carnet/choses.js'), import('#lib/lesson/moduls/index.js')]);
	const propres = choses.map((c) => ({ ...c, oc: retirerMarques(c.oc), fr: retirerMarques(c.fr) }));
	return { choses: propres, intitule: (cle) => moduls[cle]?.unitat ?? `Module ${cle}` };
}

/** « Lo Mot » : des mots de cinq cases (les digraphes lh, nh, ch, tz comptent pour une). */
export const MOTS_DU_JOUR = [
	{ oc: 'lenga', fr: 'langue' },
	{ oc: 'solelh', fr: 'soleil' },
	{ oc: 'taula', fr: 'table' },
	{ oc: 'pòrta', fr: 'porte' },
	{ oc: 'plaça', fr: 'place' },
	{ oc: 'ostal', fr: 'maison' },
	{ oc: 'paire', fr: 'père' },
	{ oc: 'maire', fr: 'mère' },
	{ oc: 'amiga', fr: 'amie' },
	{ oc: 'caval', fr: 'cheval' },
	{ oc: 'aucèl', fr: 'oiseau' },
	{ oc: 'tretze', fr: 'treize' }
];

/** « Las sèt letras » : une ruche d'essai ; la vraie en aurait des centaines de mots. */
export const RUSC = {
	lettres: 'fenstra',
	centre: 'e',
	mots: ['ser', 'res', 'sèt', 'tres', 'trenta', 'setanta', 'entre', 'fenèstra'],
	// le sens de chaque mot, montré quand on le trouve
	fr: { ser: 'soir', res: 'rien', sèt: 'sept', tres: 'trois', trenta: 'trente', setanta: 'soixante-dix', entre: 'entre', fenèstra: 'fenêtre' }
};

/** « Quatre per quatre » : quatre familles, tirées des thèmes des Panièrs. */
export const QUATRE = [
	{ nom: 'la famille proche', mots: ['paire', 'maire', 'fraire', 'sòrre'] },
	{ nom: 'les nombres', mots: ['tres', 'quatre', 'cinc', 'dètz'] },
	{ nom: 'les couleurs', mots: ['blanc', 'roge', 'blau', 'negre'] },
	{ nom: 'les bêtes', mots: ['caval', 'can', 'galina', 'aucèl'] }
];

/** Le dialogue du module 1.1 : un croquis de « dialogue à choix ». */
export const DIALOGUE = {
	loís: 'Bonjorn, Yasmine !',
	choix: [
		{ oc: 'Adieu, Loís ! Cossí vas ?', fr: 'Salut, Loís ! Comment vas-tu ?', juste: true, retour: 'C’est la bonne : un matin, entre amis.' },
		{ oc: 'A lèu, Loís !', fr: 'À bientôt, Loís !', juste: false, retour: '« A lèu ! » sert à partir ; ici, on arrive.' },
		{ oc: 'Bon ser, Loís !', fr: 'Bonsoir, Loís !', juste: false, retour: '« Bon ser ! » se dit le soir ; ici, c’est le matin.' }
	]
};

/** Les dix mots d'un « défi de la setmana » (croquis). */
export const DEFI = ['solelh', 'taula', 'pòrta', 'plaça', 'ostal', 'paire', 'maire', 'amiga', 'caval', 'aucèl'];
