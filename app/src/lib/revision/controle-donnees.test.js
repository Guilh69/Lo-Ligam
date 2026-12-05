// Garde-fou : aucun mot occitan de la maquette ne sort de nulle part. Chacun doit
// se retrouver, accents compris, dans les modules ou dans les listes des jeux
// (donc avoir déjà passé l'API de lo Congrès).
import { describe, expect, it } from 'vitest';
import { choses } from '#lib/carnet/choses.js';
import { UNITATS } from '#lib/jocs/serp-mots.js';
import { TEMAS } from '#lib/jocs/paniers-mots.js';
import { controlerGroupes } from './quatre.js';
import { tuiles } from './mot-du-jour.js';
import { creerRusc } from './rusc.js';
import { DEFI, MOTS_DU_JOUR, QUATRE, RUSC } from './donnees.js';

const nettoyer = (s) => s.replace(/[!?.…«»,;:()]/g, '').trim().toLowerCase();
const POOL = new Set();
for (const c of choses) for (const m of nettoyer(c.oc).split(/\s+/)) POOL.add(m);
for (const u of UNITATS) for (const m of u.mots) POOL.add(nettoyer(m.mot));
for (const t of TEMAS) for (const m of t.mots) for (const x of nettoyer(m.oc).split(/\s+/)) POOL.add(x);

const absents = (mots) => mots.filter((m) => !POOL.has(m.toLowerCase()));

describe('les mots de la maquette viennent du site', () => {
	it('Lo Mot', () => {
		expect(absents(MOTS_DU_JOUR.map((m) => m.oc))).toEqual([]);
	});
	it('Las sèt letras', () => {
		expect(absents(RUSC.mots)).toEqual([]);
	});
	it('Quatre per quatre', () => {
		expect(absents(QUATRE.flatMap((g) => g.mots))).toEqual([]);
	});
	it('le défi', () => {
		expect(absents(DEFI)).toEqual([]);
	});
});

describe('les données de la maquette sont jouables', () => {
	it('chaque mot du jour tient en cinq cases', () => {
		for (const m of MOTS_DU_JOUR) expect(tuiles(m.oc)).toHaveLength(5);
	});
	it('la ruche accepte au moins huit mots, dont un tuti', () => {
		const r = creerRusc(RUSC);
		expect(r.mots.size).toBeGreaterThanOrEqual(8);
		expect(r.mots.has('fenestra')).toBe(true);
		for (const mot of r.mots.values()) expect(RUSC.fr[mot]).toBeTruthy();
	});
	it('les quatre familles sont bien formées', () => {
		expect(controlerGroupes(QUATRE)).toEqual([]);
	});
});
