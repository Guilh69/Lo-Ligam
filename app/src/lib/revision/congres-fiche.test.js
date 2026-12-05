import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { creditCongres, etatBasic, libelleVariete, lireCongres, MODE_CONGRES } from './congres-fiche.js';

const lire = (chemin) => readFileSync(resolve(process.cwd(), chemin), 'utf8');

describe('lireCongres', () => {
	const donnees = {
		resultats: [
			{ oc: 'ostal', fr: 'maison', var: 'lengadoc', font: 'basic' },
			{ oc: 'Maison (Q3947)', fr: 'maison', font: 'wikidata' },
			{ oc: 'ostau', fr: 'maison', var: 'gascon', font: 'basic' },
			{ oc: 'la maison', fr: 'la maison', font: 'revirada' }
		]
	};
	it('ne garde que lo Basic : les autres sources ne sont pas de lo Congrès', () => {
		expect(lireCongres(donnees).map((r) => r.oc)).toEqual(['ostal', 'ostau']);
	});
	it('nomme la variété', () => {
		expect(lireCongres(donnees)[0]).toEqual({ oc: 'ostal', fr: 'maison', variete: 'languedocien' });
		expect(libelleVariete(undefined)).toBe('');
		expect(libelleVariete('autre')).toBe('autre');
	});
	it('six lignes au plus : on retraite, on ne redonne pas la base', () => {
		const beaucoup = { resultats: Array.from({ length: 30 }, (_, i) => ({ oc: `m${i}`, fr: 'x', font: 'basic' })) };
		expect(lireCongres(beaucoup)).toHaveLength(6);
	});
	it('réponse vide ou cassée : aucune ligne, pas d\'erreur', () => {
		expect(lireCongres(null)).toEqual([]);
		expect(lireCongres({})).toEqual([]);
		expect(lireCongres({ resultats: [null, { font: 'basic' }] })).toEqual([]);
	});
	it("lit l'état de lo Basic", () => {
		expect(etatBasic({ estats: { basic: 'ok' } })).toBe('ok');
		expect(etatBasic({})).toBe('absent');
	});
});

describe('crédit et mode', () => {
	it('la source est nommée avec son année, sans logo', () => {
		expect(creditCongres(2026)).toBe('Source : Lo Congrès, 2026');
	});
	it("le seul mode ouvert aujourd'hui est « direct » : une copie attend l'accord écrit de lo Congrès", () => {
		expect(MODE_CONGRES).toBe('direct');
	});
});

describe("l'aperçu ne garde rien", () => {
	const code = lire('src/lib/revision/ApercuCongres.svelte').replace(/^\s*\/\/.*$/gm, '').replace(/<!--[\s\S]*?-->/g, '');
	it("n'écrit dans aucune mémoire (navigateur, base, cache)", () => {
		expect(code).not.toMatch(/localStorage|sessionStorage|indexedDB|caches\.|setItem|removeItem|\.clear\(|upsert|\.insert\(|\.from\(|\.rpc\(/);
	});
	it("n'appelle lo Congrès qu'à un clic, et demande de ne rien mettre en cache", () => {
		expect(code).toMatch(/onclick=\{demander\}/);
		// un seul appel au serveur du site, et c'est dans demander() (déclenchée par le clic)
		expect(code.match(/\bfetch\(/g)).toHaveLength(1);
		const demander = code.slice(code.indexOf('async function demander'), code.indexOf('</script>'));
		expect(demander).toContain('fetch(');
		expect(code).not.toMatch(/onMount/);
		expect(code).toMatch(/cache: 'no-store'/);
	});
	it('montre la source quand il montre des données', () => {
		expect(code).toContain('creditCongres(');
	});
});
