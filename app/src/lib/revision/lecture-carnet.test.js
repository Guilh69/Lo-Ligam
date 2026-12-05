// La bibliothèque lit le carnet gardé dans le navigateur, sans jamais le démarrer :
// démarrer le carnet lancerait la synchronisation, qui écrit dans le compte.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { etatCarte, relire } from '#lib/carnet/regles.js';
import { PREFIXE_CARNET } from '#lib/camin/progression.js';
import { meilleurEtat, PREFIXE_PARCOURS } from './bibliotheque.js';

const lire = (chemin) => readFileSync(resolve(process.cwd(), chemin), 'utf8');

describe('la bibliothèque lit le carnet sans y écrire', () => {
	// le code seul : les commentaires ont le droit de nommer ce qu'on évite
	const biblio = lire('src/lib/revision/Bibliotheque.svelte').replace(/^\s*\/\/.*$/gm, '');
	it("n'appelle pas la synchronisation du carnet", () => {
		expect(biblio).not.toMatch(/demarrer[A-Z]/);
		expect(biblio).not.toContain('carnet.svelte.js');
	});
	it("n'écrit nulle part (ni mémoire du navigateur, ni base)", () => {
		expect(biblio).not.toMatch(/setItem|removeItem|\.clear\(|upsert|supabase|localStorage\s*(\[|\.\w+\s*=[^=])/);
		// la seule lecture permise : getItem
		expect((biblio.match(/localStorage\.\w+/g) ?? []).every((m) => m === 'localStorage.getItem')).toBe(true);
	});
	it("passe l'identifiant du mot (pas le mot entier) à etatCarte", () => {
		expect(biblio).toMatch(/etatReel\(carnetReel, c\.id,/);
		expect(biblio).toMatch(/etatReel\(carnetReel, PREFIXE_PARCOURS \+ c\.id,/);
	});
	it('un carnet gardé donne le bon état à chaque mot', () => {
		const fsrs = (state) => ({ state, due: '2026-12-06T00:00:00.000Z', lapses: 0 });
		const texte = JSON.stringify({
			version: 1,
			proprietaire: null,
			cartes: { 'adieu:reconnais': { fsrs: fsrs(2), jours: [], acquise: '2026-12-05', maj: '2026-12-05T00:00:00.000Z' }, 'bonjorn:reconnais': { fsrs: fsrs(1), jours: [], acquise: null, maj: '2026-12-05T00:00:00.000Z' } }
		});
		const carnet = relire(texte);
		expect(etatCarte(carnet, 'adieu', 'reconnais')).toBe('acquise');
		expect(etatCarte(carnet, 'bonjorn', 'reconnais')).toBe('en-cours');
		expect(etatCarte(carnet, 'bon-ser', 'reconnais')).toBe('nouvelle');
	});
	it('le préfixe des cartes du parcours est celui du parcours', () => {
		expect(PREFIXE_PARCOURS).toBe(PREFIXE_CARNET);
	});
	it('le mot garde son état le plus avancé (carte ancienne ou carte du parcours)', () => {
		expect(meilleurEtat('nouvelle', 'nouvelle')).toBe('nouvelle');
		expect(meilleurEtat('nouvelle', 'en-cours')).toBe('en-cours');
		expect(meilleurEtat('acquise', 'en-cours')).toBe('acquise');
	});
	it('lit la même clé que le carnet du site', () => {
		const cle = lire('src/lib/carnet/carnet.svelte.js').match(/const CLE = '([^']+)'/)?.[1];
		expect(cle).toBeTruthy();
		expect(biblio).toContain(`const CLE_CARNET = '${cle}'`);
	});
});
