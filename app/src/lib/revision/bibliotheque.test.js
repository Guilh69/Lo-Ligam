import { describe, expect, it } from 'vitest';
import { compter, empreinte, enrichir, etatSimule, filtrer, retirerMarques, unitatDe, voisins } from './bibliotheque.js';

describe('retirerMarques', () => {
	it('retire les astérisques des modules, rien d’autre', () => {
		expect(retirerMarques('réponse à *Cossí vas ?*')).toBe('réponse à Cossí vas ?');
		expect(retirerMarques('bonjorn')).toBe('bonjorn');
		expect(retirerMarques(undefined)).toBe('');
	});
});

const choses = Array.from({ length: 400 }, (_, i) => ({ id: `mot-${i}`, oc: `mot ${i}`, fr: `mot ${i}`, modul: `${(i % 8) + 1}-${(i % 4) + 1}` }));

describe('empreinte', () => {
	it('est stable et comprise entre 0 et 1', () => {
		expect(empreinte('bonjorn')).toBe(empreinte('bonjorn'));
		for (const t of ['a', 'bonjorn', 'cossi-vas', '']) {
			expect(empreinte(t)).toBeGreaterThanOrEqual(0);
			expect(empreinte(t)).toBeLessThan(1);
		}
	});
	it('varie d’un mot à l’autre', () => {
		expect(new Set(choses.map((c) => empreinte(c.id))).size).toBeGreaterThan(300);
	});
});

describe('unitatDe', () => {
	it('lit l’unité dans la clé du module', () => {
		expect(unitatDe('3-2')).toBe(3);
		expect(unitatDe('1-1')).toBe(1);
	});
});

describe('etatSimule', () => {
	const mots = (f) => enrichir(choses, (c) => etatSimule(c, f));
	it('les unités après la frontière ne sont pas vues, aucune exception', () => {
		for (const m of mots(3).filter((x) => x.unitat > 3)) expect(m.etat).toBe('nouvelle');
	});
	it('les unités très en amont sont presque toutes sues, aucune « pas vue »', () => {
		const loin = mots(6).filter((x) => x.unitat <= 3);
		expect(loin.every((m) => m.etat !== 'nouvelle')).toBe(true);
		expect(loin.filter((m) => m.etat === 'acquise').length / loin.length).toBeGreaterThan(0.7);
	});
	it('la frontière 1 donne un état plausible : un peu de tout dans l’unité 1, rien après', () => {
		const c = compter(mots(1));
		expect(c.nouvelle).toBeGreaterThan(c.total / 2);
		expect(c['en-cours']).toBeGreaterThan(0);
	});
	it('est stable', () => {
		expect(mots(4).map((m) => m.etat)).toEqual(mots(4).map((m) => m.etat));
	});
});

describe('compter et filtrer', () => {
	const mots = enrichir(choses, (c) => etatSimule(c, 4));
	it('les parts font le total', () => {
		const c = compter(mots);
		expect(c.nouvelle + c['en-cours'] + c.acquise).toBe(c.total);
		expect(c.total).toBe(400);
	});
	it('filtre par état et par unité, séparément ou ensemble', () => {
		expect(filtrer(mots)).toHaveLength(400);
		expect(filtrer(mots, { etat: 'acquise' }).every((m) => m.etat === 'acquise')).toBe(true);
		expect(filtrer(mots, { unitat: 2 }).every((m) => m.unitat === 2)).toBe(true);
		// un mot vu dans plusieurs unités répond à chacune
		const vus = [{ unitat: 1, unitats: [1, 3], etat: 'nouvelle' }, { unitat: 2, unitats: [2], etat: 'nouvelle' }];
		expect(filtrer(vus, { unitat: 3 })).toHaveLength(1);
		expect(filtrer(vus, { unitat: 2 })).toHaveLength(1);
		const les2 = filtrer(mots, { etat: 'en-cours', unitat: 2 });
		expect(les2.every((m) => m.etat === 'en-cours' && m.unitat === 2)).toBe(true);
	});
});

describe('voisins', () => {
	it('rend les mots du même module, sans le mot lui-même, en nombre limité', () => {
		const mots = enrichir(choses, () => 'nouvelle');
		const v = voisins(mots, mots[0], 3);
		expect(v).toHaveLength(3);
		expect(v.every((m) => m.modul === mots[0].modul && m.id !== mots[0].id)).toBe(true);
	});
});
