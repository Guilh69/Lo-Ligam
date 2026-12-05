import { describe, expect, it } from 'vitest';
import { controlerGroupes, grille, verifierSelection } from './quatre.js';

const GROUPES = [
	{ nom: 'la famille proche', mots: ['paire', 'maire', 'fraire', 'sòrre'] },
	{ nom: 'les nombres', mots: ['tres', 'quatre', 'cinc', 'dètz'] },
	{ nom: 'les couleurs', mots: ['blanc', 'roge', 'blau', 'negre'] },
	{ nom: 'les bêtes', mots: ['caval', 'can', 'galina', 'aucèl'] }
];

describe('controlerGroupes', () => {
	it('accepte quatre familles de quatre', () => {
		expect(controlerGroupes(GROUPES)).toEqual([]);
	});
	it('signale les groupes mal formés et les doublons', () => {
		expect(controlerGroupes(GROUPES.slice(0, 3))).toHaveLength(1);
		const double = structuredClone(GROUPES);
		double[1].mots[0] = 'paire';
		expect(controlerGroupes(double).join(' ')).toContain('paire');
		const court = structuredClone(GROUPES);
		court[0].mots.pop();
		expect(controlerGroupes(court).join(' ')).toContain('il en faut quatre');
	});
});

describe('verifierSelection', () => {
	it('reconnaît une famille complète', () => {
		expect(verifierSelection(GROUPES, ['tres', 'cinc', 'quatre', 'dètz']).groupe.nom).toBe('les nombres');
	});
	it('dit « presque » quand trois mots vont ensemble', () => {
		expect(verifierSelection(GROUPES, ['paire', 'maire', 'fraire', 'can']).etat).toBe('presque');
	});
	it('dit « faux » sinon', () => {
		expect(verifierSelection(GROUPES, ['paire', 'tres', 'blanc', 'can']).etat).toBe('faux');
		expect(verifierSelection(GROUPES, ['paire', 'maire', 'tres', 'blanc']).etat).toBe('faux');
	});
	it('attend quatre mots', () => {
		expect(verifierSelection(GROUPES, ['paire', 'maire']).etat).toBe('incomplet');
	});
});

describe('grille', () => {
	it('contient les seize mots, une fois chacun, en désordre stable', () => {
		const g = grille(GROUPES);
		expect(g).toHaveLength(16);
		expect(new Set(g).size).toBe(16);
		expect(grille(GROUPES)).toEqual(g);
		expect(g.slice(0, 4)).not.toEqual(GROUPES[0].mots);
	});
});
