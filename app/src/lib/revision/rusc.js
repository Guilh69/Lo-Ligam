// « Las sèt letras » : la logique de la ruche, façon Spelling Bee ou Paraulògic
// (maquette « Réviser et jouer », 2026-12-05). Pure, testée à part.
//
// Sept lettres, dont une au centre. On trouve des mots d'au moins trois lettres
// qui prennent la lettre du centre et rien que ces sept lettres, chacune autant
// de fois qu'on veut. Un mot qui les emploie toutes est un « tuti » (nom repris
// du Paraulògic). Les accents ne se saisissent pas : le mot est montré avec les
// siens une fois trouvé. Pas de classement entre joueurs (règle du projet) : un
// compteur de mots trouvés, un seul.

export const MOT_MINIMUM = 3;

export const sansAccent = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * La ruche : `lettres` (sept, la première sert de centre si `centre` manque) et
 * `mots` (la liste des mots acceptés, avec leurs accents). Rend aussi le mot
 * affichable de chaque forme sans accent.
 */
export function creerRusc({ lettres, centre, mots }) {
	const L = [...new Set([...lettres].map(sansAccent))];
	if (L.length !== 7) throw new RangeError('une ruche a sept lettres différentes');
	const c = sansAccent(centre ?? L[0]);
	if (!L.includes(c)) throw new RangeError('le centre doit être une des sept lettres');
	const acceptes = new Map();
	for (const mot of mots) {
		const cle = sansAccent(mot);
		if (valide(L, c, cle) && !acceptes.has(cle)) acceptes.set(cle, mot);
	}
	return { lettres: L, centre: c, autour: L.filter((x) => x !== c), mots: acceptes };
}

function valide(lettres, centre, cle) {
	return cle.length >= MOT_MINIMUM && cle.includes(centre) && [...cle].every((x) => lettres.includes(x));
}

/** Le tuti : un mot qui emploie les sept lettres. */
export const estTuti = (rusc, saisie) => rusc.lettres.every((x) => sansAccent(saisie).includes(x));

/**
 * Vérifie une saisie. Rend { ok: true, mot } ou { ok: false, raison } :
 * 'court', 'lettre' (une lettre n'est pas dans la ruche), 'centre' (la lettre du
 * centre manque), 'inconnu' (pas dans la liste) ou 'deja' (déjà trouvé).
 */
export function verifier(rusc, saisie, trouves = []) {
	const cle = sansAccent(saisie).replace(/[^a-z]/g, '');
	if (cle.length < MOT_MINIMUM) return { ok: false, raison: 'court' };
	if (![...cle].every((x) => rusc.lettres.includes(x))) return { ok: false, raison: 'lettre' };
	if (!cle.includes(rusc.centre)) return { ok: false, raison: 'centre' };
	const mot = rusc.mots.get(cle);
	if (!mot) return { ok: false, raison: 'inconnu' };
	if (trouves.some((t) => sansAccent(t) === cle)) return { ok: false, raison: 'deja' };
	return { ok: true, mot };
}

/** Les points d'un mot : une lettre, un point (trois lettres : un seul) ; le tuti en vaut sept de plus. */
export function points(rusc, mot) {
	const n = sansAccent(mot).length;
	return (n === MOT_MINIMUM ? 1 : n) + (estTuti(rusc, mot) ? 7 : 0);
}

export const total = (rusc) => [...rusc.mots.values()].reduce((s, m) => s + points(rusc, m), 0);

export const MESSAGES = {
	court: 'Trop court : trois lettres au moins.',
	lettre: 'Une de ces lettres n’est pas dans la ruche.',
	centre: 'Il faut la lettre du centre.',
	inconnu: 'Pas dans la liste de cet essai.',
	deja: 'Déjà trouvé.'
};
