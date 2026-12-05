// Le rapport tient debout : chaque renvoi existe, aucun identifiant n'est en
// double, chaque décision a de vrais choix, la feuille de route ne cite que des
// propositions écrites, et chaque renvoi « Ref » de la page figure dans les sources.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COMPARATIF, DECISIONS, EXISTANT, FAMILLES, LIMITES, NIVEAUX, PRINCIPES, PROPOSITIONS, RESUME, ROADMAP, SOURCES } from './rapport.js';

const ids = (liste) => liste.map((x) => x.id);
const sources = new Set(ids(SOURCES));

describe('identifiants', () => {
	it('chaque liste a des identifiants uniques', () => {
		for (const liste of [SOURCES, PROPOSITIONS, PRINCIPES, DECISIONS]) expect(new Set(ids(liste)).size).toBe(liste.length);
	});
	it('une proposition commence par la lettre de sa famille', () => {
		for (const p of PROPOSITIONS) expect(Object.keys(FAMILLES)).toContain(p.id[0]);
	});
});

describe('sources', () => {
	it('chaque source a un niveau connu et dit ce qu’on en retient', () => {
		for (const s of SOURCES) {
			expect(Object.keys(NIVEAUX)).toContain(s.niveau);
			expect(s.retenu.length).toBeGreaterThan(10);
			if (s.url) expect(s.url).toMatch(/^https:\/\//);
		}
	});
	it('les renvois des principes et du comparatif existent', () => {
		for (const x of [...PRINCIPES, ...COMPARATIF]) for (const r of x.refs) expect(sources.has(r), `${r} cité par ${JSON.stringify(x).slice(0, 40)}`).toBe(true);
	});
	it('aucune source n’est citée sans raison : chacune sert quelque part', () => {
		const citees = new Set([...PRINCIPES, ...COMPARATIF].flatMap((x) => x.refs));
		const page = lirePage();
		for (const id of ids(SOURCES)) expect(citees.has(id) || page.includes(`"${id}"`) || page.includes(`'${id}'`), id).toBe(true);
	});
});

describe('feuille de route et décisions', () => {
	const propositions = new Set(ids(PROPOSITIONS));
	it('la feuille de route ne cite que des propositions écrites', () => {
		for (const ph of ROADMAP) {
			expect(ph.items.length).toBeGreaterThan(0);
			for (const i of ph.items) expect(propositions.has(i), `${ph.phase} : ${i}`).toBe(true);
			expect(ph.modele).toBeTruthy();
			expect(ph.effort).toBeTruthy();
		}
	});
	it('chaque décision a au moins deux choix, chacun avec ce qu’il change', () => {
		for (const d of DECISIONS) {
			expect(d.options.length).toBeGreaterThanOrEqual(2);
			for (const o of d.options) expect(o.effet.length).toBeGreaterThan(10);
		}
	});
});

describe('textes publics', () => {
	const tout = JSON.stringify({ RESUME, EXISTANT, PRINCIPES, COMPARATIF, PROPOSITIONS, ROADMAP, DECISIONS, LIMITES, SOURCES });
	it('pas de tirets longs (règle des textes destinés au public)', () => {
		expect(tout).not.toMatch(/[—–]/);
	});
	it('les limites sont dites', () => {
		expect(LIMITES.length).toBeGreaterThanOrEqual(5);
	});
});

describe('la page', () => {
	it('chaque renvoi « Ref » de la page figure dans les sources', () => {
		const page = lirePage();
		const utilises = [...page.matchAll(/<Ref\s+id="([^"]+)"/g)].map((m) => m[1]);
		for (const id of utilises) expect(sources.has(id), id).toBe(true);
	});
});

// vitest se lance depuis `app/` : le chemin part de là (l'URL de jsdom ne plaît pas à `fs`)
function lirePage() {
	return readFileSync(resolve(process.cwd(), 'src/routes/ensag/revision/+page.svelte'), 'utf8');
}
