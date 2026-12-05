#!/usr/bin/env node
// Vérifie les unités du nouveau parcours (app/src/lib/camin/unitat-N.js) :
// le format (modèle : unitat-1.js), la cohérence entre unités et quelques
// règles de la méthode (le son d'abord : une phrase s'écoute avant d'entrer
// dans un jeu). Sans dépendance : lançable partout où Node est là.
//
//   node scripts/verificar-unitat.mjs                 toutes les unités
//   node scripts/verificar-unitat.mjs src/lib/camin/unitat-2.js
//   node scripts/verificar-unitat.mjs --mots unitat-2.js   les mots occitans, à passer à
//                                                        verificar-oc.mjs
//
// Contrat écrit le 2026-12-05 (commandes à Vibe, revisions/2026-12-05-parcours-vibe/).
import { readdirSync } from 'node:fs';
import { resolve, basename, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const DOSSIER = resolve(ICI, '../src/lib/camin');
const TIPES = ['escotar', 'carta', 'causida', 'vertat', 'parelhs', 'dialòg', 'traucs'];
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const num = (f) => Number(basename(f).match(/(\d+)/)[1]);
const args = process.argv.slice(2);
const modeMots = args.includes('--mots');
const tous = readdirSync(DOSSIER)
	.filter((f) => /^unitat-\d+\.js$/.test(f))
	.map((f) => resolve(DOSSIER, f))
	.sort((a, b) => num(a) - num(b));
const demandes = args.filter((a) => !a.startsWith('--')).map((a) => (/[\\/]/.test(a) ? resolve(a) : resolve(DOSSIER, a)));
const aVerifier = demandes.length ? demandes : tous;

const chaine = (v) => typeof v === 'string' && v.trim().length > 0;
const tableau = (v) => Array.isArray(v) && v.length > 0;

async function charger(f) {
	const mod = await import(pathToFileURL(f).href);
	const n = num(f);
	return { f, n, u: mod[`UNITAT_${n}`], mod };
}

// Toutes les chaînes d'un objet, avec leur chemin (pour les règles de texte).
function* chaines(v, chemin) {
	if (typeof v === 'string') yield [chemin, v];
	else if (Array.isArray(v)) for (let i = 0; i < v.length; i++) yield* chaines(v[i], `${chemin}[${i}]`);
	else if (v && typeof v === 'object') for (const [k, w] of Object.entries(v)) yield* chaines(w, `${chemin}.${k}`);
}

function verifier({ n, u, mod }, connues) {
	const err = [];
	const e = (chemin, msg) => err.push(`${chemin} : ${msg}`);
	if (!u) return [`export UNITAT_${n} manquant`];
	if (u.n !== n) e('n', `vaut ${u.n}, attendu ${n} (nom du fichier)`);
	for (const k of ['fr', 'scena']) if (!chaine(u[k])) e(k, 'texte manquant');
	if (u.oc !== null && !chaine(u.oc)) e('oc', 'titre occitan, ou null quand la vue d’ensemble n’en donne pas');

	const frases = u.frases ?? {};
	const ids = Object.keys(frases);
	if (!ids.length) e('frases', 'aucune phrase');
	for (const id of ids) {
		const p = frases[id];
		if (!ID.test(id)) e(`frases.${id}`, 'identifiant en minuscules, chiffres et tirets seulement');
		if (!chaine(p?.oc) || !chaine(p?.fr)) e(`frases.${id}`, 'oc et fr obligatoires');
		const deja = connues.get(id);
		if (deja && (deja.oc !== p.oc || deja.fr !== p.fr))
			e(`frases.${id}`, `déjà déclarée dans l'unité ${deja.n} avec un autre texte (« ${deja.oc} » / « ${deja.fr} ») : même identifiant = même phrase`);
	}
	const estFrasa = (id, chemin) => {
		if (!frases[id]) e(chemin, `« ${id} » n'est pas dans frases`);
	};

	const bilan = u.bilan ?? [];
	if (!tableau(bilan)) e('bilan', 'liste vide');
	if (new Set(bilan).size !== bilan.length) e('bilan', 'doublon');
	bilan.forEach((id, i) => estFrasa(id, `bilan[${i}]`));

	const d = u.defi;
	if (!d || !Array.isArray(d.marches) || d.marches.length !== 2) e('defi', 'deux marches attendues');
	else {
		d.marches.forEach((m, i) => {
			const c = `defi.marches[${i}]`;
			for (const k of ['id', 'nivel', 'oc', 'texte']) if (!chaine(m[k])) e(c, `${k} manquant`);
			estFrasa(m.frasa, `${c}.frasa`);
			if (frases[m.frasa] && frases[m.frasa].oc !== m.oc) e(`${c}.oc`, `diffère de frases.${m.frasa}.oc`);
		});
		if (!d.marches.some((m) => m.id === d.parDefaut)) e('defi.parDefaut', 'ne désigne aucune marche');
	}

	const libres = u.libres ?? {};
	const expl = u.explicacions ?? {};
	for (const id of bilan) if (!expl[id]) e(`explicacions.${id}`, 'manquante (chaque phrase du bilan a son « D’où ça vient ? »)');
	for (const [id, x] of Object.entries(expl)) {
		const c = `explicacions.${id}`;
		estFrasa(id, c);
		if (!tableau(x?.lignes)) e(c, 'lignes vides');
		const notas = x?.notas ?? {};
		(x?.lignes ?? []).forEach((l, i) => {
			if (!chaine(l?.texte)) e(`${c}.lignes[${i}]`, 'texte manquant');
			if (l?.nota !== undefined && !notas[l.nota]) e(`${c}.lignes[${i}]`, `nota ${l.nota} absente de notas`);
		});
		for (const [k, refs] of Object.entries(notas))
			(refs ?? []).forEach((r, i) => {
				if (!libres[r?.livre]) e(`${c}.notas.${k}[${i}]`, `livre « ${r?.livre} » absent de libres`);
				if (!chaine(r?.page)) e(`${c}.notas.${k}[${i}]`, 'page manquante');
			});
	}

	const personatges = u.personatges ?? mod.PERSONATGES ?? {};
	const lecons = u.lecons ?? [];
	if (lecons.length < 4 || lecons.length > 6) e('lecons', `${lecons.length} leçons, attendu 4 à 6 (une scène en 4 à 6 petites leçons)`);

	// Le son d'abord : une phrase de l'unité s'écoute (escotar) avant d'entrer
	// dans un jeu ; une phrase déjà déclarée par une unité précédente peut revenir.
	const entendues = new Set(ids.filter((id) => connues.has(id)));
	const ecoutees = new Set();
	const entendue = (id, chemin) => {
		estFrasa(id, chemin);
		if (frases[id] && !entendues.has(id)) e(chemin, `« ${id} » arrive dans un jeu avant d'avoir été écoutée (escotar)`);
	};
	const choses = (et, c) => {
		if (!tableau(et.choses)) return e(`${c}.choses`, 'liste vide');
		et.choses.forEach((id, i) => entendue(id, `${c}.choses[${i}]`));
	};

	lecons.forEach((l, i) => {
		const cl = `lecons[${i}]`;
		if (l.n !== i + 1) e(`${cl}.n`, `vaut ${l.n}, attendu ${i + 1}`);
		if (!chaine(l.fr)) e(`${cl}.fr`, 'titre manquant');
		if (!tableau(l.etapes)) return e(`${cl}.etapes`, 'aucune étape');
		l.etapes.forEach((et, j) => {
			const c = `${cl}.etapes[${j}] (${et?.tipe})`;
			if (!TIPES.includes(et?.tipe)) return e(c, `type inconnu ; permis : ${TIPES.join(', ')}`);
			switch (et.tipe) {
				case 'escotar':
					estFrasa(et.frasa, `${c}.frasa`);
					entendues.add(et.frasa);
					ecoutees.add(et.frasa);
					break;
				case 'carta':
					if (!chaine(et.titol)) e(c, 'titol manquant');
					if (!tableau(et.paras) || !et.paras.every(chaine)) e(c, 'paras vides');
					if (et.frasaLien !== undefined) estFrasa(et.frasaLien, `${c}.frasaLien`);
					break;
				case 'causida': {
					if (!chaine(et.question)) e(c, 'question manquante');
					const o = et.opcions ?? [];
					if (o.length < 2) e(c, 'au moins deux réponses');
					if (o.filter((x) => x.just === true).length !== 1) e(c, 'exactement une réponse juste');
					o.forEach((x, k) => {
						if (!chaine(x.oc)) e(`${c}.opcions[${k}]`, 'oc manquant');
						if (!chaine(x.explic)) e(`${c}.opcions[${k}]`, 'explic manquante (chaque réponse, juste ou fausse, est expliquée)');
					});
					if (new Set(o.map((x) => x.oc)).size !== o.length) e(c, 'deux réponses identiques');
					choses(et, c);
					break;
				}
				case 'vertat':
					if (!chaine(et.afirmacion)) e(c, 'afirmacion manquante');
					if (typeof et.responsa !== 'boolean') e(c, 'responsa : true ou false');
					if (!chaine(et.explic)) e(c, 'explic manquante');
					choses(et, c);
					break;
				case 'parelhs': {
					const p = et.parelhs ?? [];
					if (p.length < 3) e(c, 'au moins trois paires');
					p.forEach((x, k) => {
						if (!chaine(x.oc) || !chaine(x.fr)) e(`${c}.parelhs[${k}]`, 'oc et fr obligatoires');
					});
					if (new Set(p.map((x) => x.oc)).size !== p.length || new Set(p.map((x) => x.fr)).size !== p.length)
						e(c, 'deux paires ont le même occitan ou le même français : le jeu serait ambigu');
					choses(et, c);
					break;
				}
				case 'dialòg':
				case 'traucs': {
					const r = et.replicas ?? [];
					if (r.length < 2) e(c, 'au moins deux répliques');
					const traucs = [];
					r.forEach((x, k) => {
						const cr = `${c}.replicas[${k}]`;
						if (!personatges[x.qui]) e(cr, `qui « ${x.qui} » absent de personatges`);
						if (et.tipe === 'dialòg') {
							if (!chaine(x.oc) || !chaine(x.fr)) e(cr, 'oc et fr obligatoires');
						} else {
							if (!tableau(x.parts)) e(cr, 'parts vides');
							(x.parts ?? []).forEach((pt) => {
								if (pt && typeof pt === 'object') {
									if (!chaine(pt.trauc)) e(cr, 'trauc vide');
									else traucs.push(pt.trauc);
								} else if (!chaine(pt)) e(cr, 'morceau vide');
							});
						}
					});
					if (et.tipe === 'traucs') {
						if (!traucs.length) e(c, 'aucun trou');
						const t = et['tèulas'] ?? [];
						for (const x of traucs) {
							if (!t.includes(x)) e(c, `la réponse « ${x} » manque dans tèulas`);
							if (!chaine(et.explics?.[x])) e(c, `explics sans explication pour « ${x} »`);
						}
						if (new Set(t).size !== t.length) e(c, 'tèulas : doublon');
						choses(et, c);
					}
					break;
				}
			}
		});
	});
	for (const id of bilan) if (frases[id] && !ecoutees.has(id)) e(`bilan`, `« ${id} » n'est jamais écoutée (aucun escotar) dans l'unité`);

	// Règles de texte : pas de tiret long, astérisques par paires (l'occitan
	// dans un texte français se met entre *…*), apostrophe typographique.
	for (const [c, s] of chaines(u, `UNITAT_${n}`)) {
		if (/[—–]/.test(s)) e(c, 'tiret long interdit');
		if ((s.match(/\*/g) ?? []).length % 2) e(c, 'astérisque sans sa paire');
		if (s.includes("'")) e(c, 'apostrophe droite : écrire ’');
	}
	return err;
}

// Les mots occitans d'une unité, pour verificar-oc.mjs.
function motsDe(u) {
	const oc = [];
	const fr = [];
	const fs = Object.values(u.frases ?? {});
	fs.forEach((p) => oc.push(p.oc));
	if (u.oc) oc.push(u.oc);
	for (const m of u.defi?.marches ?? []) oc.push(m.oc);
	for (const l of u.lecons ?? []) {
		if (l.oc) oc.push(l.oc);
		for (const et of l.etapes ?? []) {
			for (const x of et.opcions ?? []) oc.push(x.oc);
			for (const x of et.parelhs ?? []) oc.push(x.oc);
			for (const x of et.replicas ?? []) {
				if (x.oc) oc.push(x.oc);
				for (const pt of x.parts ?? []) oc.push(typeof pt === 'string' ? pt : pt.trauc);
			}
			for (const x of et['tèulas'] ?? []) oc.push(x);
		}
	}
	for (const [, s] of chaines(u, 'u')) fr.push(...(s.match(/\*([^*]+)\*/g) ?? []).map((x) => x.slice(1, -1)));
	const elisions = new Set(['m', 't', 's', 'd', 'l', 'n', 'qu']);
	const mots = new Set();
	for (const s of [...oc, ...fr])
		for (const brut of String(s).toLowerCase().split(/[\s’']+/)) {
			const w = brut.replace(/^[^\p{L}]+|[^\p{L}-]+$/gu, '').replace(/-+$/, '');
			if (w.length > 1 && !elisions.has(w) && /\p{L}/u.test(w)) mots.add(w);
		}
	return [...mots].sort();
}

const chargees = [];
for (const f of tous) chargees.push(await charger(f));
for (const f of demandes) if (!tous.includes(f)) chargees.push(await charger(f));

if (modeMots) {
	const mots = new Set();
	for (const c of chargees.filter((c) => aVerifier.includes(c.f))) if (c.u) motsDe(c.u).forEach((m) => mots.add(m));
	console.log([...mots].sort().join(' '));
	process.exit(0);
}

let erreurs = 0;
const connues = new Map(); // id -> { oc, fr, n } des unités précédentes
for (const c of chargees.sort((a, b) => a.n - b.n)) {
	if (aVerifier.includes(c.f)) {
		const err = verifier(c, connues);
		erreurs += err.length;
		const nom = basename(c.f);
		if (err.length) {
			console.log(`✗ ${nom} : ${err.length} problème(s)`);
			for (const x of err) console.log(`   - ${x}`);
		} else {
			const etapes = c.u.lecons.reduce((s, l) => s + l.etapes.length, 0);
			console.log(`✓ ${nom} : ${c.u.lecons.length} leçons, ${etapes} étapes, ${Object.keys(c.u.frases).length} phrases`);
		}
	}
	for (const [id, p] of Object.entries(c.u?.frases ?? {})) if (!connues.has(id)) connues.set(id, { oc: p.oc, fr: p.fr, n: c.n });
}
process.exit(erreurs ? 1 : 0);
