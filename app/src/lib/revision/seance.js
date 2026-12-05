// La séance de révision « à la Anki » : la logique, sans écran (maquette
// « Réviser et jouer », 2026-12-05). Pure, testée à part. Elle prolonge
// `carnet/regles.js` (même moteur FSRS, bibliothèque ts-fsrs) et en montre les
// quatre notes, que le carnet actuel n'emploie pas encore (il ne connaît que
// « réussi » et « raté »).
//
// Ce que la maquette met à l'épreuve :
// - quatre notes (À revoir, Difficile, Bien, Facile), avec le délai qu'elles
//   donneraient, écrit sous chaque bouton comme dans Anki ;
// - une note déduite du résultat quand l'exercice se corrige tout seul ;
// - un rythme (la part de mots qu'on veut garder en tête : 85, 90 ou 95 %) ;
// - les mots têtus, ceux qu'on rate encore et encore ;
// - la prévision des jours à venir, pour savoir ce qui attend.
import { fsrs, createEmptyCard, generatorParameters, Rating, State } from 'ts-fsrs';

export { Rating, State };

/** Les trois rythmes proposés : le nom dit l'effort, le nombre la part de mots retenus. */
export const RYTHMES = {
	tranquille: { retention: 0.85, nom: 'Tranquille', phrase: 'moins de révisions, quelques oublis de plus' },
	equilibre: { retention: 0.9, nom: 'Équilibré', phrase: 'le réglage d’Anki par défaut' },
	soutenu: { retention: 0.95, nom: 'Soutenu', phrase: 'presque rien ne s’oublie, mais bien plus de révisions' }
};

const MINUTE = 60 * 1000;
const JOUR = 24 * 60 * MINUTE;

// Une seule instance par rythme : le planificateur ne garde aucun état.
const planificateurs = new Map();
export function planificateur(retention = 0.9) {
	if (!planificateurs.has(retention)) {
		// sans « fuzz » : la maquette doit montrer les mêmes délais à chaque essai
		planificateurs.set(retention, fsrs(generatorParameters({ request_retention: retention, enable_fuzz: false })));
	}
	return planificateurs.get(retention);
}

export const nouvelleCarte = (now) => createEmptyCard(now);

const NOTES = [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy];

/** Pour chaque note (1 à 4), quand la carte reviendrait : { due, delai (ms), etat }. */
export function apercu(carte, now, retention = 0.9) {
	const suite = planificateur(retention).repeat(carte, now);
	return Object.fromEntries(
		NOTES.map((n) => [n, { due: suite[n].card.due, delai: suite[n].card.due.getTime() - now.getTime(), etat: suite[n].card.state }])
	);
}

/** La carte après la note donnée. */
export function noter(carte, note, now, retention = 0.9) {
	return planificateur(retention).next(carte, now, note).card;
}

/** Un délai lisible : « 10 min », « 3 j », « 2 mois ». */
export function formaterDelai(ms) {
	const min = Math.round(ms / MINUTE);
	if (min < 1) return '< 1 min';
	if (min < 60) return `${min} min`;
	const h = Math.round(min / 60);
	if (h < 24) return `${h} h`;
	const j = Math.round(ms / JOUR);
	if (j < 30) return `${j} j`;
	if (j < 365) return `${Math.round(j / 30)} mois`;
	return `${(j / 365).toFixed(1).replace('.', ',')} an`;
}

// Seuils de la note déduite, en millisecondes. Réglés ici « à l'oreille » : la
// vraie valeur se mesure sur de vraies séances (Math Garden fait de même, il
// pèse la vitesse avec l'exactitude).
export const SEUIL_RAPIDE = 3000;
export const SEUIL_LENT = 10000;

/**
 * La note déduite d'un exercice qui se corrige tout seul.
 * - raté : À revoir ;
 * - réussi avec un coup de pouce : Difficile ;
 * - (si `avecVitesse`) réussi lentement : Difficile ; vite : Facile, mais seulement en production
 *   (écrire, remettre dans l'ordre) : à quatre choix, on peut réussir au hasard
 *   une fois sur quatre, et « Facile » espacerait trop la carte.
 */
export function noteDepuis({ juste, ms, aide = false, production = false, avecVitesse = true }) {
	if (!juste) return Rating.Again;
	if (aide) return Rating.Hard;
	if (!avecVitesse) return Rating.Good;
	if (ms > SEUIL_LENT) return Rating.Hard;
	if (ms <= SEUIL_RAPIDE && production) return Rating.Easy;
	return Rating.Good;
}

/** Les mots à revoir à cet instant, les plus en retard d'abord. */
export function dues(paquet, now) {
	return Object.entries(paquet)
		.filter(([, c]) => c.due.getTime() <= now.getTime())
		.sort(([, a], [, b]) => a.due - b.due)
		.map(([id]) => id);
}

/** Le prochain instant où une carte reviendra, ou null si le paquet est vide. */
export function prochaineEcheance(paquet) {
	const dates = Object.values(paquet).map((c) => c.due.getTime());
	return dates.length ? new Date(Math.min(...dates)) : null;
}

const debutDeJour = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** Combien de cartes reviennent aujourd'hui (ou sont en retard), puis demain, etc. : `jours` cases. */
export function prevision(paquet, now, jours = 14) {
	const cases = Array.from({ length: jours }, () => 0);
	const origine = debutDeJour(now);
	for (const c of Object.values(paquet)) {
		const i = Math.round((debutDeJour(c.due) - origine) / JOUR);
		if (i < jours) cases[Math.max(i, 0)] += 1;
	}
	return cases;
}

/** Un mot têtu : raté déjà `seuil` fois après avoir été su (Anki : 8 ; la maquette : 3, pour le voir vite). */
export const estTetu = (carte, seuil = 3) => carte.lapses >= seuil;

export const ajouter = (date, ms) => new Date(date.getTime() + ms);
export const MINUTES = (n) => n * MINUTE;
export const JOURS = (n) => n * JOUR;
