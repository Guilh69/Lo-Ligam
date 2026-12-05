// « Lo Mot » : la logique du mot du jour, façon Wordle (maquette « Réviser et
// jouer », 2026-12-05). Pure, testée à part.
//
// Particularités de l'occitan, que les clones du jeu en français ignorent :
// - les digraphes (lh, nh, ch, tz, ts) sonnent comme une seule lettre : ils
//   tiennent dans une seule case (choix proposé à Romain, à confirmer) ;
// - les accents (à è é í ò ó ú ï ü ç) se saisissent ou non : la comparaison les
//   ignore, mais la case révélée montre la lettre accentuée du vrai mot, ce qui
//   enseigne l'accent sans punir son oubli.

export const DIGRAPHES = ['lh', 'nh', 'ch', 'tz', 'ts'];

export const sansAccent = (texte) => texte.normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Les cases d'un mot : « solelh » donne s, o, l, e, lh (cinq cases). */
export function tuiles(mot) {
	const m = String(mot ?? '').normalize('NFC').toLowerCase();
	const cases = [];
	for (let i = 0; i < m.length; i += 1) {
		if (i + 1 < m.length && DIGRAPHES.includes(sansAccent(m.slice(i, i + 2)))) {
			cases.push(m.slice(i, i + 2));
			i += 1;
		} else {
			cases.push(m[i]);
		}
	}
	return cases;
}

/**
 * Compare un essai au mot secret, case par case : 'juste' (bonne case), 'present'
 * (dans le mot, ailleurs) ou 'absent'. Les lettres doublées se comptent comme
 * dans Wordle : un « a » de trop n'est pas « present » s'il n'y a qu'un « a ».
 * Chaque case rendue porte la lettre à afficher : celle du mot secret, avec son
 * accent, quand elle est juste.
 */
export function evaluer(secret, essai) {
	const s = tuiles(secret);
	const e = tuiles(essai);
	if (s.length !== e.length) throw new RangeError(`l'essai a ${e.length} cases, le mot en a ${s.length}`);
	const etats = e.map(() => 'absent');
	const restes = new Map();
	s.forEach((t, i) => {
		if (sansAccent(e[i]) === sansAccent(t)) etats[i] = 'juste';
		else restes.set(sansAccent(t), (restes.get(sansAccent(t)) ?? 0) + 1);
	});
	e.forEach((t, i) => {
		if (etats[i] === 'juste') return;
		const cle = sansAccent(t);
		const n = restes.get(cle) ?? 0;
		if (n > 0) {
			etats[i] = 'present';
			restes.set(cle, n - 1);
		}
	});
	return e.map((t, i) => ({ lettre: etats[i] === 'juste' ? s[i] : t, etat: etats[i] }));
}

export const estGagne = (resultat) => resultat.length > 0 && resultat.every((c) => c.etat === 'juste');

/** Le jour de la date, en jours depuis 1970, à l'heure locale (pas UTC). */
export function numeroDeJour(date = new Date()) {
	return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5);
}

/** Le mot du jour : le même pour tout le monde, un jour donné, sans serveur. */
export function motDuJour(liste, date = new Date()) {
	if (!liste.length) return null;
	const melange = Math.imul(numeroDeJour(date), 2654435761) >>> 0;
	return liste[melange % liste.length];
}

/** Le meilleur état connu de chaque lettre tapée, pour colorer le clavier. */
export function etatsDuClavier(essais) {
	const rang = { absent: 1, present: 2, juste: 3 };
	const etats = {};
	for (const resultat of essais) {
		for (const { lettre, etat } of resultat) {
			const cle = sansAccent(lettre);
			if (!etats[cle] || rang[etat] > rang[etats[cle]]) etats[cle] = etat;
		}
	}
	return etats;
}
