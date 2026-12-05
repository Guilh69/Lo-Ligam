// La progression du nouveau parcours (lot 1, 2026-12-05) : des fonctions pures,
// sans navigateur ni base, testées à part (camin.test.js). L'état vivant
// (gardé sur l'appareil) est dans progression.svelte.js.
//
// Sans compte, la progression reste sur l'appareil (décision du 24-10) ; avec
// un compte, elle y est aussi gardée (lot 2, table camin_progression, une
// ligne par élément : voir « Le compte » plus bas). Le format de l'appareil :
//   { version: 1,
//     porte: null | 'parli' | …,               la porte choisie à l'accueil
//     sons: true | false,                      les sons d'interface
//     lecons: { '1.2': '2026-12-05T08:00:00.000Z' },   leçon finie → date
//     defis:  { '1': { niveau: 'mot', etat: 'tente' | 'passe', date } },
//     majs:   { porte?: date, sons?: date },   quand la porte, les sons ont changé
//     jours:  ['2026-12-05', …],               les jours d'étude (jour local), voir serie.js
//     proprietaire: null | id du compte }      le compte auquel elle est rattachée
// (« majs » et « proprietaire » sont arrivés avec le lot 2, « jours » avec le
// cumul du 2026-12-05 : une progression plus ancienne qui ne les a pas se
// relit sans peine. Les jours vont aussi au compte, un mois par ligne : voir
// « Les jours d'étude au compte » plus bas.)
import { CONTENUS, contenuDe } from './escenas.js';
import { aRevoir, jourLocal } from '#lib/carnet/regles.js';

export const VERSION = 1;
export const CLE = 'lo-ligam-camin';
export const PORTES = ['parli', 'familha', 'arribat', 'pais', 'curios'];
export const ETATS_DEFI = ['tente', 'passe'];
export const PREFIXE_CARNET = 'camin/';

export function progressionVide() {
	return { version: VERSION, porte: null, sons: true, lecons: {}, defis: {}, majs: {}, jours: [], proprietaire: null };
}

// --- Les jours d'étude (cumul et série douce, décision D5 du 2026-12-05)

/** Plus de dix ans de jours : la liste ne grossit pas sans fin. */
export const JOURS_MAX = 3700;

/** Un jour local « 2026-12-05 » bien formé, entre 2020 et 2099, qui existe au calendrier. */
export function jourBienForme(j) {
	if (typeof j !== 'string' || !/^20[2-9]\d-\d{2}-\d{2}$/.test(j)) return false;
	const [y, m, d] = j.split('-').map(Number);
	const t = new Date(Date.UTC(y, m - 1, d));
	return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

/** Des listes de jours rejointes : sans doublon, dans l'ordre, ce qui est mal formé est ignoré. */
export const fusionJours = (...listes) => [...new Set(listes.flat().filter(jourBienForme))].sort().slice(-JOURS_MAX);

/** Note qu'on a étudié ce jour-là (le même objet si le jour y est déjà). */
export function avecJour(p, date = new Date()) {
	const jour = jourLocal(date);
	return (p.jours ?? []).includes(jour) ? p : { ...p, jours: fusionJours(p.jours ?? [], [jour]) };
}

/** Les jours que disent les dates des leçons finies et des défis (une date illisible est ignorée). */
export function joursDesDates(p) {
	const dates = [...Object.values(p?.lecons ?? {}), ...Object.values(p?.defis ?? {}).map((d) => d?.date)];
	return dates.filter(estTexteDate).map((d) => jourLocal(d));
}

const ID_COMPTE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// les bornes de la base (supabase-camin.sql) : unités 1 à 49, leçons 1 à 20
const CLE_UNITAT = /^([1-9]|[1-4]\d)$/;
const CLE_LECON = /^([1-9]|[1-4]\d)\.([1-9]|1\d|20)$/;
// une date au format ISO (celui du site et de la base), entre 2020 et 2100 :
// la base refuserait le reste (« 1 », « Dec 5 »), et tout l'envoi avec
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/;
const DATE_MIN = Date.UTC(2020, 0, 1);
const DATE_MAX = Date.UTC(2100, 0, 1);

function estTexteDate(v) {
	if (typeof v !== 'string' || !ISO.test(v)) return false;
	const t = Date.parse(v);
	return t >= DATE_MIN && t < DATE_MAX;
}
const estObjet = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
// le niveau d'un défi vient du code (« mot », « expression ») : court, sans accents
const defiBienForme = (d) => estObjet(d) && ETATS_DEFI.includes(d.etat) && typeof d.niveau === 'string' && /^[a-z-]{1,20}$/.test(d.niveau) && estTexteDate(d.date);

/** Relit une progression gardée ; tout ce qui n'a pas la bonne forme est ignoré. */
export function relire(texte) {
	try {
		const c = JSON.parse(texte);
		if (!estObjet(c) || c.version !== VERSION) return progressionVide();
		const p = progressionVide();
		if (PORTES.includes(c.porte)) p.porte = c.porte;
		if (typeof c.sons === 'boolean') p.sons = c.sons;
		if (estObjet(c.lecons)) {
			for (const [cle, date] of Object.entries(c.lecons)) if (CLE_LECON.test(cle) && estTexteDate(date)) p.lecons[cle] = date;
		}
		if (estObjet(c.defis)) {
			for (const [u, d] of Object.entries(c.defis)) if (CLE_UNITAT.test(u) && defiBienForme(d)) p.defis[u] = { niveau: d.niveau, etat: d.etat, date: d.date };
		}
		if (estObjet(c.majs)) {
			for (const k of ['porte', 'sons']) if (estTexteDate(c.majs[k])) p.majs[k] = c.majs[k];
		}
		if (Array.isArray(c.jours)) p.jours = fusionJours(c.jours);
		if (typeof c.proprietaire === 'string' && ID_COMPTE.test(c.proprietaire)) p.proprietaire = c.proprietaire;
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

export function avecPorte(p, porte, date = new Date()) {
	return PORTES.includes(porte) ? { ...p, porte, majs: { ...p.majs, porte: new Date(date).toISOString() } } : p;
}

export function avecLeconFinie(p, unitat, lecon, date = new Date()) {
	if (!leconValide(unitat, lecon)) return p;
	// la leçon refaite écrase sa date : le jour de l'ancienne reste noté
	const ancienne = p.lecons?.[cleLecon(unitat, lecon)];
	const suite = { ...p, lecons: { ...p.lecons, [cleLecon(unitat, lecon)]: new Date(date).toISOString() } };
	return avecJour(estTexteDate(ancienne) ? avecJour(suite, ancienne) : suite, date);
}

export function avecDefi(p, unitat, niveau, etat, date = new Date()) {
	if (!unitatValide(unitat) || !ETATS_DEFI.includes(etat) || typeof niveau !== 'string') return p;
	// le défi retenté écrase sa date : le jour de l'ancien reste noté
	const ancien = p.defis?.[String(unitat)]?.date;
	const suite = { ...p, defis: { ...p.defis, [String(unitat)]: { niveau, etat, date: new Date(date).toISOString() } } };
	return avecJour(estTexteDate(ancien) ? avecJour(suite, ancien) : suite, date);
}

export const avecSons = (p, actif, date = new Date()) => ({ ...p, sons: !!actif, majs: { ...p.majs, sons: new Date(date).toISOString() } });

export const defiDe = (p, unitat) => p.defis[String(unitat)] ?? null;

// --- Le compte (lot 2, 2026-12-05) : la progression en lignes de la table
// camin_progression (supabase/supabase-camin.sql), une par élément :
//   porte → "parli", sons → false, lecon:1.2 → date, defi:1 → { niveau, etat, date } ;
// « maj » dit quand l'élément a changé. L'appareil et le compte se rejoignent
// clé par clé, le plus récent gagne (comme le carnet de révision). Rien ne
// s'efface : une leçon faite reste faite.

// une porte notée avant le lot 2 n'a pas de date : elle cède devant celle du compte
// (la plus ancienne date que la base et le site acceptent)
const DEBUT = new Date(DATE_MIN).toISOString();
const versDate = (v) => new Date(v).toISOString();

/** Les lignes de la table pour une progression : [{ clau, valor, maj }], seulement des lignes que la base accepte. */
export function versLignes(p) {
	const lignes = [];
	if (PORTES.includes(p.porte)) lignes.push({ clau: 'porte', valor: p.porte, maj: estTexteDate(p.majs?.porte) ? versDate(p.majs.porte) : DEBUT });
	if (estTexteDate(p.majs?.sons)) lignes.push({ clau: 'sons', valor: !!p.sons, maj: versDate(p.majs.sons) });
	for (const [cle, date] of Object.entries(p.lecons ?? {})) if (CLE_LECON.test(cle) && estTexteDate(date)) lignes.push({ clau: `lecon:${cle}`, valor: versDate(date), maj: versDate(date) });
	for (const [u, d] of Object.entries(p.defis ?? {})) if (CLE_UNITAT.test(u) && defiBienForme(d)) lignes.push({ clau: `defi:${u}`, valor: { niveau: d.niveau, etat: d.etat, date: versDate(d.date) }, maj: versDate(d.date) });
	lignes.push(...lignesJours(p.jours));
	return lignes;
}

// --- Les jours d'étude au compte (2026-12-05, migration supabase-camin-jours.sql) :
// une ligne par mois, « jours:2026-12 », dont la valeur est un nombre entier où le
// bit du jour j (de 0 à 30) dit « étudié le jour j + 1 » : 12 lignes par an, 4 à 10
// octets chacune. Contrairement aux autres éléments, les jours ne s'écrasent
// pas : deux appareils qui ont noté chacun leurs jours se rejoignent par UNION
// (un jour étudié reste étudié, sur le compte comme sur chaque appareil).
const MOIS = /^20[2-9]\d-(0[1-9]|1[0-2])$/;
const MASQUE_MAX = 2147483647; // 2^31 - 1 : les 31 bits d'un mois

/** Le nombre dont les bits disent les jours étudiés du mois (« 2026-12 »). */
export function masqueDuMois(jours, mois) {
	let masque = 0;
	for (const j of jours ?? []) if (jourBienForme(j) && j.startsWith(`${mois}-`)) masque |= 1 << (Number(j.slice(8, 10)) - 1);
	return masque;
}

/** Les jours (« 2026-12-05 ») que dit le nombre d'un mois. */
export function joursDuMasque(mois, masque) {
	const jours = [];
	for (let b = 0; b < 31; b++) if (masque & (1 << b)) jours.push(`${mois}-${String(b + 1).padStart(2, '0')}`);
	return jours.filter(jourBienForme);
}

/** Une ligne de la table pour un mois : sa date de changement est son dernier jour étudié (même contenu, même ligne). */
function ligneJours(mois, masque) {
	const dernier = joursDuMasque(mois, masque).at(-1);
	return { clau: `jours:${mois}`, valor: masque, maj: `${dernier}T12:00:00.000Z` };
}

/** Les lignes des jours d'étude, une par mois qui a au moins un jour. */
export function lignesJours(jours) {
	const mois = [...new Set(fusionJours(jours).map((j) => j.slice(0, 7)))];
	return mois.map((m) => ligneJours(m, masqueDuMois(jours, m))).filter((l) => l.valor > 0);
}

const estLigneJours = (l) => typeof l?.clau === 'string' && l.clau.startsWith('jours:');
const masqueValable = (v) => Number.isInteger(v) && v >= 1 && v <= MASQUE_MAX;

/**
 * Avant d'envoyer des lignes de jours, les unit à ce que le compte a déjà pour
 * ces mois : envoyer le mois de cet appareil seul effacerait les jours notés
 * ailleurs. `lignesCompte` : les lignes lues dans le compte pour ces mois.
 */
export function unirAvecCompte(lignes, lignesCompte) {
	const compte = new Map((Array.isArray(lignesCompte) ? lignesCompte : []).filter((c) => estLigneJours(c) && masqueValable(c.valor)).map((c) => [c.clau, c.valor]));
	return lignes.map((l) => {
		if (!estLigneJours(l)) return l;
		const mois = l.clau.slice(6);
		if (!MOIS.test(mois) || !masqueValable(l.valor)) return l;
		return ligneJours(mois, l.valor | (compte.get(l.clau) ?? 0));
	});
}

/**
 * Relit les lignes venues du compte : { clau: { clau, valor, maj } } ; ce qui
 * n'a pas la bonne forme est ignoré. Une date de changement dans le futur
 * (horloge d'un appareil mal réglée) est ramenée à maintenant : sinon cet
 * appareil gagnerait pour toujours.
 */
function relireLignes(lignes, maintenant) {
	const bonnes = {};
	for (const l of Array.isArray(lignes) ? lignes : []) {
		if (!estObjet(l) || typeof l.clau !== 'string' || !estTexteDate(l.maj)) continue;
		const { clau, valor } = l;
		const [genre, cle] = clau.split(':');
		const valable =
			(clau === 'porte' && PORTES.includes(valor)) ||
			(clau === 'sons' && typeof valor === 'boolean') ||
			(genre === 'lecon' && CLE_LECON.test(cle ?? '') && estTexteDate(valor)) ||
			(genre === 'defi' && CLE_UNITAT.test(cle ?? '') && defiBienForme(valor)) ||
			(genre === 'jours' && MOIS.test(cle ?? '') && masqueValable(valor));
		if (valable) bonnes[clau] = { clau, valor, maj: versDate(Math.min(Date.parse(l.maj), +maintenant)) };
	}
	return bonnes;
}

function depuisLignes(lignes) {
	const p = progressionVide();
	for (const { clau, valor, maj } of Object.values(lignes)) {
		const [genre, cle] = clau.split(':');
		if (clau === 'porte' || clau === 'sons') {
			p[clau] = valor;
			p.majs[clau] = maj;
		} else if (genre === 'lecon') p.lecons[cle] = valor;
		else if (genre === 'jours') p.jours = fusionJours(p.jours, joursDuMasque(cle, valor));
		else p.defis[cle] = { niveau: valor.niveau, etat: valor.etat, date: valor.date };
	}
	return p;
}

/**
 * Rejoint la progression de l'appareil et les lignes lues dans le compte, clé
 * par clé : la plus récente gagne (à égalité, celle du compte). Renvoie la
 * progression rejointe (sans propriétaire : c'est à l'appelant de le dire) et
 * les lignes que le compte n'a pas, ou a plus anciennes, à lui envoyer.
 */
export function fusionnerProgression(p, lignes, maintenant = new Date()) {
	const compte = relireLignes(lignes, maintenant);
	const jointes = { ...compte };
	const aEnvoyer = [];
	// les jours que disent les dates de l'appareil, que le compte peut remplacer par de plus récentes, restent notés
	const local = { ...p, jours: fusionJours(p.jours ?? [], joursDesDates(p)) };
	for (const l of versLignes(local)) {
		const c = compte[l.clau];
		if (estLigneJours(l)) {
			// les jours se rejoignent par union, la date ne décide pas
			const union = l.valor | (c?.valor ?? 0);
			if (union !== (c?.valor ?? 0)) {
				const ligne = ligneJours(l.clau.slice(6), union);
				jointes[l.clau] = ligne;
				aEnvoyer.push(ligne);
			}
		} else if (!c || new Date(l.maj) > new Date(c.maj)) {
			jointes[l.clau] = l;
			aEnvoyer.push(l);
		}
	}
	const progression = depuisLignes(jointes);
	// un jour après aujourd'hui (horloge en avance, ligne du compte trafiquée) n'est pas un jour d'étude
	progression.jours = progression.jours.filter((j) => j <= jourLocal(maintenant));
	return { progression, aEnvoyer };
}

/** Les lignes qui ont changé d'une progression à l'autre (à envoyer au compte après un geste). */
export function lignesChangees(avant, apres) {
	const vues = new Map(versLignes(avant).map((l) => [l.clau, JSON.stringify(l)]));
	return versLignes(apres).filter((l) => vues.get(l.clau) !== JSON.stringify(l));
}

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
