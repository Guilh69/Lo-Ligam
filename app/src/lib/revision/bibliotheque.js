// La bibliothèque des mots : ce qui se calcule sans écran (maquette « Réviser et
// jouer », 2026-12-05). Pure, testée à part.
//
// Les mots viennent des encadrés « À retenir » des modules (`carnet/choses.js`),
// la seule source. Ici, on leur ajoute ce que la bibliothèque affiche : l'unité,
// un état et des chiffres. Dans la maquette, l'état est simulé (on ne peut pas
// montrer une vraie progression à qui n'a rien appris) ; dans le vrai site, il
// viendrait du carnet (`etatCarte` de `carnet/regles.js`).

export const ETATS = ['nouvelle', 'en-cours', 'acquise'];

/** Les cartes du nouveau parcours s'écrivent « camin/<id> » dans le même carnet (`camin/progression.js`, PREFIXE_CARNET : un essai le vérifie). */
export const PREFIXE_PARCOURS = 'camin/';

/** Le plus avancé de plusieurs états d'un même mot (le mot peut avoir une carte ancienne et une carte du parcours). */
export const meilleurEtat = (...etats) => etats.reduce((a, b) => (ETATS.indexOf(b) > ETATS.indexOf(a) ? b : a), 'nouvelle');
export const LIBELLES = { nouvelle: 'Pas vu', 'en-cours': 'En cours', acquise: 'Su' };

/** Les textes des modules portent des *marques* d'accentuation : à l'écran de la maquette, on les retire. */
export const retirerMarques = (texte) => String(texte ?? '').replace(/\*/g, '');

/** Un nombre entre 0 et 1, toujours le même pour le même texte (pas de hasard : même page côté serveur et navigateur). */
export function empreinte(texte) {
	let h = 2166136261;
	for (let i = 0; i < texte.length; i += 1) {
		h ^= texte.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return ((h >>> 0) % 10000) / 10000;
}

/** L'unité d'un module : '3-2' donne 3. */
export const unitatDe = (modul) => Number(String(modul).split('-')[0]);

/**
 * L'état simulé d'un mot pour un élève qui en est à l'unité `frontiere` : les
 * unités d'avant sont presque toutes sues, celle d'avant la frontière en
 * partie, celle de la frontière en cours, les suivantes pas vues.
 */
export function etatSimule(chose, frontiere) {
	const u = unitatDe(chose.modul);
	const e = empreinte(chose.id);
	if (u > frontiere) return 'nouvelle';
	if (u === frontiere) return e < 0.1 ? 'acquise' : e < 0.7 ? 'en-cours' : 'nouvelle';
	if (u === frontiere - 1) return e < 0.55 ? 'acquise' : e < 0.95 ? 'en-cours' : 'nouvelle';
	return e < 0.82 ? 'acquise' : 'en-cours';
}

/** Les mots avec leur état et leur unité. `etatDe(chose)` donne l'état de chaque mot. */
export function enrichir(choses, etatDe) {
	return choses.map((c) => ({ ...c, unitat: unitatDe(c.modul), etat: etatDe(c) }));
}

/** Les chiffres de l'en-tête : total et part de chaque état. */
export function compter(mots) {
	const n = { nouvelle: 0, 'en-cours': 0, acquise: 0 };
	for (const m of mots) n[m.etat] += 1;
	return { total: mots.length, ...n };
}

/** Garde les mots de l'état et de l'unité demandés ('tout' ou 0 : pas de filtre). Un mot vu dans plusieurs unités (`unitats`) répond à chacune. */
export function filtrer(mots, { etat = 'tout', unitat = 0 } = {}) {
	return mots.filter((m) => (etat === 'tout' || m.etat === etat) && (!unitat || m.unitat === unitat || m.unitats?.includes(unitat)));
}

/** Les mots du même module qu'un mot, hors lui-même : ses voisins d'apprentissage. */
export const voisins = (mots, mot, max = 5) => mots.filter((m) => m.modul === mot.modul && m.id !== mot.id).slice(0, max);
