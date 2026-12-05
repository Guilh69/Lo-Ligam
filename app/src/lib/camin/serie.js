// Compter sans culpabiliser (décision D5 de Romain, 2026-12-05, option B) :
// un cumul qui ne baisse jamais et une série douce. Des fonctions pures, sans
// navigateur ni base, testées à part (serie.test.js).
//
// Les règles, dites en clair :
//  - le cumul compte des jours d'étude et des phrases du carnet : il ne fait que monter ;
//  - la série compte les jours d'étude de suite, avec deux jours de repos offerts
//    par semaine (du lundi au dimanche) ; la journée en cours n'est jamais
//    « manquée » avant d'être finie ;
//  - quand la série s'arrête, rien ne le dit : elle n'est plus affichée, et le
//    cumul reste ; on ne l'affiche qu'à partir de deux jours ;
//  - aucun score ne compte une erreur : que des choses faites.
//
// Un « jour d'étude » : une leçon finie, un défi tenté, une phrase jugée au carnet
// du jour, un exercice noté au carnet de révision. Les jours se notent au geste
// (progression.jours, sur l'appareil) ; ceux que disent déjà les dates gardées
// (leçons, défis, dernière révision de chaque carte) s'y ajoutent, et
// `consoliderJours` les fixe pour qu'ils ne se perdent pas quand une carte est revue.
import { jourLocal } from '#lib/carnet/regles.js';
import { JOURS_MAX, fusionJours, joursDesDates, phrasesDuCarnet, ecartJours } from './progression.js';

/** Les jours de repos offerts par semaine, du lundi au dimanche. */
export const REPOS_PAR_SEMAINE = 2;

const jourDe = (date) => {
	const t = new Date(date);
	return Number.isNaN(+t) ? null : jourLocal(t);
};

/**
 * Tous les jours d'étude qu'on peut établir : ceux notés, plus ceux que disent les
 * dates gardées. Un jour après aujourd'hui (horloge d'un appareil en avance) n'en
 * est pas un : il ne gonfle pas le cumul et ne cache pas une absence.
 */
export function joursEtude(p, carnet, now = new Date()) {
	const revisions = Object.values(carnet?.cartes ?? {}).map((c) => c?.fsrs?.last_review);
	const jours = fusionJours(p?.jours ?? [], joursDesDates(p), revisions.filter(Boolean).map(jourDe).filter(Boolean));
	const aujourdhui = jourLocal(now);
	return jours.filter((j) => j <= aujourdhui);
}

/** La progression avec tous les jours établis fixés ; le même objet si rien ne change. */
export function consoliderJours(p, carnet, now = new Date()) {
	const jours = joursEtude(p, carnet, now);
	const avant = p.jours ?? [];
	return jours.length === avant.length && jours.every((j, i) => j === avant[i]) ? p : { ...p, jours };
}

/** Le lundi de la semaine du jour donné (jour local). */
function lundiDe(date) {
	const l = new Date(date);
	l.setDate(l.getDate() - ((l.getDay() + 6) % 7));
	return jourLocal(l);
}

/**
 * La série douce : le nombre de jours d'étude de suite, en comptant en arrière
 * depuis aujourd'hui. Un jour sans étude est un repos offert, jusqu'à deux par
 * semaine ; le troisième arrête la série. Aujourd'hui, tant que la journée n'est
 * pas faite, n'est pas un jour manqué. Renvoie 0 quand il n'y a pas de série.
 */
export function serieDouce(jours, now = new Date()) {
	const etudies = new Set(jours ?? []);
	if (!etudies.size) return 0;
	const premier = [...etudies].sort()[0];
	const aujourdhui = jourLocal(now);
	const repos = new Map();
	const d = new Date(now);
	d.setHours(12, 0, 0, 0); // midi : un changement d'heure ne fait pas sauter de jour
	let serie = 0;
	for (let i = 0; i < JOURS_MAX; i++, d.setDate(d.getDate() - 1)) {
		const jour = jourLocal(d);
		if (jour < premier) break;
		if (etudies.has(jour)) {
			serie += 1;
			continue;
		}
		if (jour === aujourdhui) continue;
		const semaine = lundiDe(d);
		const n = (repos.get(semaine) ?? 0) + 1;
		if (n > REPOS_PAR_SEMAINE) break;
		repos.set(semaine, n);
	}
	return serie;
}

/**
 * Ce que montre le carnet du jour, en chiffres qui ne font que monter :
 * `jours` d'étude, `phrases` au carnet ; `serie` (0 si elle n'est pas à montrer,
 * on ne l'affiche qu'à partir de deux jours) ; `absence` : les jours écoulés
 * depuis le dernier jour d'étude (0 si on a étudié aujourd'hui ou jamais).
 */
export function bilanDouceur(p, carnet, now = new Date()) {
	const jours = joursEtude(p, carnet, now);
	const { aRevoir, reviendront } = phrasesDuCarnet(carnet ?? { cartes: {} }, now);
	const serie = serieDouce(jours, now);
	const dernier = jours.at(-1);
	return {
		jours: jours.length,
		phrases: aRevoir.length + reviendront.length,
		serie: serie >= 2 ? serie : 0,
		absence: dernier ? Math.max(0, ecartJours(now, new Date(`${dernier}T12:00:00`))) : 0
	};
}
