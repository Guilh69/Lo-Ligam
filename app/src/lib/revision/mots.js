// L'index des mots : ce qui se calcule sans écran pour la bibliothèque (phase 1,
// 2026-12-05). Pure, testée à part.
//
// Un « mot » est une forme écrite, relevée dans les phrases des modules (les
// encadrés « À retenir », voir `carnet/choses.js`). On n'invente rien : pas de
// traduction mot à mot (les modules ne traduisent que des phrases entières),
// pas de lemme (« parlam » et « parlar » restent deux formes), pas de définition.
// Ce que l'index dit de façon sûre : où le mot apparaît, dans quelles phrases,
// dans quelles unités, et le sens quand une phrase d'un seul mot le donne.
//
// La clé d'un mot garde les accents : « sèt » (sept) et « set » (soif) sont deux
// mots. La recherche, elle, les ignore (`recherche.js`).

import { meilleurEtat, unitatDe } from './bibliotheque.js';

/** Un mot : des lettres, avec des traits d'union (« dètz-e-sèt ») ou un point médian (« amic·a ») au milieu. */
const MOT = /\p{L}+(?:[-·]\p{L}+)*/gu;

/** Une élision (« l'ostal », « qu'es ») : ce qui précède l'apostrophe n'est pas un mot à part. */
const ELISION = /^(?:\p{L}{1,2})$/u;

/** Les formes d'un texte occitan, dans l'ordre, telles qu'écrites. « Cossí vas ? » donne ['Cossí', 'vas']. */
export function formesDe(texte) {
	const propre = String(texte ?? '')
		.normalize('NFC')
		.replace(/[’‘ʼ]/g, "'")
		.replace(/\.{2,}|…/g, ' ');
	const formes = [];
	for (const m of propre.matchAll(MOT)) {
		const apres = propre[m.index + m[0].length];
		// « l' » dans « l'ostal » : l'élision tient à son mot
		if (apres === "'" && ELISION.test(m[0])) continue;
		formes.push(m[0]);
	}
	return formes;
}

/** La clé d'un mot : en minuscules, accents gardés. */
export const cleDe = (forme) => forme.toLocaleLowerCase('oc');

/** La forme à montrer : la minuscule si le mot s'est écrit une fois ainsi, sinon la forme écrite (nom propre, majuscule de phrase seule). */
function formeAffichee(formes) {
	return formes.find((f) => f === cleDe(f)) ?? formes[0];
}

/**
 * Tous les mots des phrases, du plus ancien module au plus récent.
 * `choses` : { id, oc, fr, modul }. Retourne, pour chaque mot :
 * - `cle`, `forme` (à montrer) ;
 * - `phrases` : les identifiants des phrases où il apparaît, sans doublon ;
 * - `modules`, `unitats` : où il apparaît, dans l'ordre ;
 * - `premiere` : l'unité où on le rencontre d'abord ;
 * - `sens` : le français d'une phrase qui ne contient que ce mot (sinon vide) ;
 * - `seul` : vrai s'il existe une phrase faite de ce seul mot ;
 * - `nb` : le nombre de phrases.
 */
export function indexerMots(choses) {
	const parCle = new Map();
	for (const chose of choses) {
		const formes = formesDe(chose.oc);
		const cles = [...new Set(formes.map(cleDe))];
		for (const cle of cles) {
			let mot = parCle.get(cle);
			if (!mot) {
				mot = { cle, formes: [], phrases: [], modules: [], unitats: [], sens: [], seul: false };
				parCle.set(cle, mot);
			}
			mot.formes.push(...formes.filter((f) => cleDe(f) === cle));
			mot.phrases.push(chose.id);
			if (!mot.modules.includes(chose.modul)) mot.modules.push(chose.modul);
			const u = unitatDe(chose.modul);
			if (!mot.unitats.includes(u)) mot.unitats.push(u);
			// une phrase d'un seul mot : son français est le sens du mot
			if (formes.length === 1) {
				mot.seul = true;
				const fr = String(chose.fr ?? '').trim();
				if (fr && !mot.sens.includes(fr)) mot.sens.push(fr);
			}
		}
	}
	return [...parCle.values()].map((m) => ({
		cle: m.cle,
		forme: formeAffichee(m.formes),
		phrases: m.phrases,
		modules: m.modules,
		unitats: m.unitats,
		premiere: Math.min(...m.unitats),
		sens: m.sens,
		seul: m.seul,
		nb: m.phrases.length
	}));
}

/**
 * Ajoute à chaque mot son état (le plus avancé de ses phrases : un mot rencontré
 * dans une phrase sue est su) et une zone de recherche en français (le sens, quand il existe).
 * `etatDePhrase(id)` donne l'état d'une phrase.
 */
export function enrichirMots(mots, etatDePhrase) {
	return mots.map((m) => ({
		...m,
		id: m.cle,
		oc: m.forme,
		fr: m.sens.join(' ; '),
		etat: meilleurEtat(...m.phrases.map(etatDePhrase))
	}));
}

/**
 * Découpe un texte en morceaux { texte, ok } où ok marque les occurrences du mot (la clé),
 * mot entier seulement : « es » ne s'allume pas dans « vilatge ».
 */
export function surlignerMot(texte, cle) {
	const original = String(texte ?? '').normalize('NFC');
	const droit = original.replace(/[’‘ʼ]/g, "'"); // même longueur : les places restent les mêmes
	const morceaux = [];
	let curseur = 0;
	for (const m of droit.matchAll(MOT)) {
		const apres = droit[m.index + m[0].length];
		if (cleDe(m[0]) !== cle || (apres === "'" && ELISION.test(m[0]))) continue;
		if (m.index > curseur) morceaux.push({ texte: original.slice(curseur, m.index), ok: false });
		morceaux.push({ texte: m[0], ok: true });
		curseur = m.index + m[0].length;
	}
	if (curseur < original.length) morceaux.push({ texte: original.slice(curseur), ok: false });
	return morceaux;
}

/** Les phrases d'un mot, dans l'ordre où l'apprenant les rencontre. */
export function phrasesDuMot(mot, choses) {
	const ids = new Set(mot.phrases);
	return choses.filter((c) => ids.has(c.id));
}

/** Les mots qu'on rencontre avec celui-ci, les plus fréquents d'abord : de quoi comprendre où il vit. */
export function compagnons(mot, mots, choses, max = 8) {
	const parCle = new Map(mots.map((m) => [m.cle, m]));
	const compte = new Map();
	for (const p of phrasesDuMot(mot, choses)) {
		for (const cle of new Set(formesDe(p.oc).map(cleDe))) {
			if (cle !== mot.cle) compte.set(cle, (compte.get(cle) ?? 0) + 1);
		}
	}
	return [...compte.entries()]
		.sort((a, b) => b[1] - a[1] || (parCle.get(a[0])?.premiere ?? 0) - (parCle.get(b[0])?.premiere ?? 0))
		.slice(0, max)
		.map(([cle]) => parCle.get(cle))
		.filter(Boolean);
}
