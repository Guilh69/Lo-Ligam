// La progression du nouveau parcours (lot 1, 2026-12-05) : des fonctions pures,
// sans navigateur ni base, testées à part (camin.test.js). L'état vivant
// (gardé sur l'appareil) est dans progression.svelte.js.
//
// Progression sur l'appareil seulement (décision du 24-10 : sans compte, tout
// reste dans le navigateur) ; elle rejoindra le compte au lot 2, d'où un format
// simple à fusionner :
//   { version: 1,
//     porte: null | 'parli' | …,               la porte choisie à l'accueil
//     sons: true | false,                      les sons d'interface
//     lecons: { '1.2': '2026-12-05T08:00:00.000Z' },   leçon finie → date
//     defis:  { '1': { niveau: 'mot', etat: 'tente' | 'passe', date } } }
import { CONTENUS, contenuDe } from './escenas.js';
import { aRevoir, jourLocal } from '#lib/carnet/regles.js';

export const VERSION = 1;
export const CLE = 'lo-ligam-camin';
export const PORTES = ['parli', 'familha', 'arribat', 'pais', 'curios'];
export const ETATS_DEFI = ['tente', 'passe'];
export const PREFIXE_CARNET = 'camin/';

export function progressionVide() {
	return { version: VERSION, porte: null, sons: true, lecons: {}, defis: {} };
}

const estTexteDate = (v) => typeof v === 'string' && !Number.isNaN(Date.parse(v));
const estObjet = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Relit une progression gardée ; tout ce qui n'a pas la bonne forme est ignoré. */
export function relire(texte) {
	try {
		const c = JSON.parse(texte);
		if (!estObjet(c) || c.version !== VERSION) return progressionVide();
		const p = progressionVide();
		if (PORTES.includes(c.porte)) p.porte = c.porte;
		if (typeof c.sons === 'boolean') p.sons = c.sons;
		if (estObjet(c.lecons)) {
			for (const [cle, date] of Object.entries(c.lecons)) if (/^\d+\.\d+$/.test(cle) && estTexteDate(date)) p.lecons[cle] = date;
		}
		if (estObjet(c.defis)) {
			for (const [u, d] of Object.entries(c.defis)) {
				if (/^\d+$/.test(u) && estObjet(d) && ETATS_DEFI.includes(d.etat) && typeof d.niveau === 'string' && estTexteDate(d.date)) {
					p.defis[u] = { niveau: d.niveau, etat: d.etat, date: d.date };
				}
			}
		}
		return p;
	} catch {
		/* texte abîmé : on repart d'une progression vide */
	}
	return progressionVide();
}

export const cleLecon = (unitat, lecon) => `${unitat}.${lecon}`;

/** Une adresse /aprene/<unitat>/<leçon> : l'unité a du contenu et la leçon existe. */
export function leconValide(unitat, lecon) {
	if (!/^\d+$/.test(String(unitat)) || !/^\d+$/.test(String(lecon))) return false;
	const u = contenuDe(Number(unitat));
	return !!u && Number(lecon) >= 1 && Number(lecon) <= u.lecons.length;
}

export const unitatValide = (unitat) => /^\d+$/.test(String(unitat)) && !!contenuDe(Number(unitat));

/** Première visite : l'appareil n'a ni porte choisie ni leçon faite. */
export function premiereVisite(p) {
	return !p.porte && Object.keys(p.lecons).length === 0;
}

export const leconFaite = (p, unitat, lecon) => !!p.lecons[cleLecon(unitat, lecon)];

export function leconsFaites(p, unitat) {
	const u = contenuDe(unitat);
	if (!u) return 0;
	return u.lecons.filter((l) => leconFaite(p, unitat, l.n)).length;
}

export function unitFinie(p, unitat) {
	const u = contenuDe(unitat);
	return !!u && leconsFaites(p, unitat) === u.lecons.length;
}

/** La leçon à reprendre dans l'unité : la première pas faite, ou null si l'unité est finie. */
export function leconAReprendre(p, unitat) {
	const u = contenuDe(unitat);
	if (!u) return null;
	return u.lecons.find((l) => !leconFaite(p, unitat, l.n))?.n ?? null;
}

/** Les unités qui ont du contenu, dans l'ordre. */
const unitesOuvertes = () =>
	Object.keys(CONTENUS)
		.map(Number)
		.sort((a, b) => a - b);

/**
 * La grande carte « Tu en étais là » :
 *  - 'debut'   : rien n'est fait, « Pour commencer », leçon 1.1 ;
 *  - 'reprise' : une leçon à reprendre, avec l'avancement (leçons faites sur total) ;
 *  - 'bilan'   : toutes les unités ouvertes sont finies, la carte mène au bilan.
 */
export function carteReprise(p) {
	const ouvertes = unitesOuvertes();
	for (const unitat of ouvertes) {
		const lecon = leconAReprendre(p, unitat);
		if (lecon === null) continue;
		const faites = leconsFaites(p, unitat);
		const total = contenuDe(unitat).lecons.length;
		const mode = faites === 0 && Object.keys(p.lecons).length === 0 ? 'debut' : 'reprise';
		return { mode, unitat, lecon, faites, total };
	}
	const unitat = ouvertes[ouvertes.length - 1];
	return { mode: 'bilan', unitat, lecon: null, faites: contenuDe(unitat).lecons.length, total: contenuDe(unitat).lecons.length };
}

/** L'état d'une scène dans la grille : 'fach' (finie), 'ara' (ouverte, à jouer), 'clavat' (bientôt). */
export function etatScene(p, n) {
	if (!contenuDe(n)) return 'clavat';
	return unitFinie(p, n) ? 'fach' : 'ara';
}

/** Où va « Continuer » après la leçon donnée : la leçon suivante, ou le bilan de l'unité. */
export function adresseSuivante(unitat, lecon) {
	const u = contenuDe(Number(unitat));
	if (!u) return '/aprene';
	return Number(lecon) < u.lecons.length ? `/aprene/${unitat}/${Number(lecon) + 1}` : `/aprene/${unitat}/bilanc`;
}

// --- Les changements d'état : chacun renvoie une nouvelle progression, l'ancienne
// n'est pas touchée. La date arrive en paramètre (testable) ; l'appelant donne « maintenant ».

export function avecPorte(p, porte) {
	return PORTES.includes(porte) ? { ...p, porte } : p;
}

export function avecLeconFinie(p, unitat, lecon, date = new Date()) {
	if (!leconValide(unitat, lecon)) return p;
	return { ...p, lecons: { ...p.lecons, [cleLecon(unitat, lecon)]: new Date(date).toISOString() } };
}

export function avecDefi(p, unitat, niveau, etat, date = new Date()) {
	if (!unitatValide(unitat) || !ETATS_DEFI.includes(etat) || typeof niveau !== 'string') return p;
	return { ...p, defis: { ...p.defis, [String(unitat)]: { niveau, etat, date: new Date(date).toISOString() } } };
}

export const avecSons = (p, actif) => ({ ...p, sons: !!actif });

export const defiDe = (p, unitat) => p.defis[String(unitat)] ?? null;

// --- Le carnet du jour : les phrases du nouveau parcours dans le carnet de révision

/** Jours entiers (calendrier local) de `a` à `b` : 0 le même jour, 1 le lendemain. */
export function ecartJours(a, b) {
	const t = (d) => {
		const [y, m, j] = jourLocal(d).split('-').map(Number);
		return Date.UTC(y, m - 1, j);
	};
	return Math.round((t(a) - t(b)) / 86400000);
}

/** « demain », « dans 9 jours », « aujourd'hui » : quand une phrase reviendra. */
export function libelleRetour(due, now = new Date()) {
	const d = new Date(due);
	const n = ecartJours(d, now);
	if (n <= 0) return d <= now ? 'à revoir aujourd’hui' : 'plus tard aujourd’hui';
	if (n === 1) return 'demain';
	return `dans ${n} jours`;
}

/** « vue hier », « vue il y a 4 jours » : quand la phrase a été vue pour la dernière fois. */
export function libelleVue(derniere, now = new Date()) {
	if (!derniere) return 'pas encore revue';
	const n = ecartJours(now, new Date(derniere));
	if (n <= 0) return 'vue aujourd’hui';
	if (n === 1) return 'vue hier';
	return `vue il y a ${n} jours`;
}

const idPhrase = (idCarte) => {
	const chose = idCarte.split(':')[0];
	return chose.startsWith(PREFIXE_CARNET) ? chose.slice(PREFIXE_CARNET.length) : null;
};

/**
 * Les phrases du nouveau parcours dans le carnet, seulement les identifiants
 * « camin/… » : celles à revoir (échéance passée, les plus en retard d'abord),
 * et celles qui reviendront (déjà vues, pas à revoir aujourd'hui, par date de retour).
 * Chaque phrase : { id, due, derniere } (dates en texte ISO).
 */
export function phrasesDuCarnet(carnet, now = new Date()) {
	const echues = new Set(aRevoir(carnet, now));
	const vues = new Map();
	for (const [idCarte, carte] of Object.entries(carnet.cartes ?? {})) {
		const id = idPhrase(idCarte);
		if (!id) continue;
		const item = { id, due: carte.fsrs.due, derniere: carte.fsrs.last_review ?? null, echue: echues.has(idCarte) };
		const avant = vues.get(id);
		// une phrase aux deux cartes : celle qui revient le plus tôt compte
		if (!avant || new Date(item.due) < new Date(avant.due)) vues.set(id, { ...item, echue: item.echue || !!avant?.echue });
		else if (item.echue) avant.echue = true;
	}
	const tri = (a, b) => new Date(a.due) - new Date(b.due);
	const toutes = [...vues.values()].sort(tri);
	return {
		aRevoir: toutes.filter((x) => x.echue).map(({ echue, ...x }) => x),
		reviendront: toutes.filter((x) => !x.echue).map(({ echue, ...x }) => x)
	};
}
