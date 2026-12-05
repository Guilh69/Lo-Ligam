import { describe, expect, it } from 'vitest';
import { estGagne, etatsDuClavier, evaluer, motDuJour, numeroDeJour, tuiles } from './mot-du-jour.js';

const etats = (secret, essai) => evaluer(secret, essai).map((c) => c.etat);

describe('tuiles', () => {
	it('range les digraphes dans une seule case', () => {
		expect(tuiles('solelh')).toEqual(['s', 'o', 'l', 'e', 'lh']);
		expect(tuiles('aucèl')).toEqual(['a', 'u', 'c', 'è', 'l']);
		expect(tuiles('tretze')).toEqual(['t', 'r', 'e', 'tz', 'e']);
		expect(tuiles('pichona')).toEqual(['p', 'i', 'ch', 'o', 'n', 'a']);
	});
	it('ne confond pas deux lettres qui se suivent par hasard', () => {
		expect(tuiles('lenga')).toEqual(['l', 'e', 'n', 'g', 'a']);
	});
	it('accepte le vide', () => {
		expect(tuiles('')).toEqual([]);
		expect(tuiles(undefined)).toEqual([]);
	});
});

describe('evaluer', () => {
	it('marque les cases justes, présentes et absentes', () => {
		expect(etats('lenga', 'lenga')).toEqual(['juste', 'juste', 'juste', 'juste', 'juste']);
		expect(etats('lenga', 'gnela')).toEqual(['present', 'present', 'present', 'present', 'juste']);
		expect(etats('lenga', 'ostal')).toEqual(['absent', 'absent', 'absent', 'present', 'present']);
	});
	it('ignore les accents de l’essai et révèle ceux du mot', () => {
		const r = evaluer('aucèl', 'aucel');
		expect(r.map((c) => c.etat)).toEqual(['juste', 'juste', 'juste', 'juste', 'juste']);
		expect(r[3].lettre).toBe('è');
		expect(estGagne(r)).toBe(true);
	});
	it('compte les lettres doublées comme Wordle', () => {
		// un seul « a » dans « paire » : les quatre autres « a » de l'essai sont absents
		expect(etats('paire', 'aaaaa')).toEqual(['absent', 'juste', 'absent', 'absent', 'absent']);
		// deux « e » dans « tretze » : les deux sont reconnus, à leur place
		expect(etats('tretze', 'eeeee')).toEqual(['absent', 'absent', 'juste', 'absent', 'juste']);
		// « amiga » a deux « a » : le troisième, en trop, reste absent
		expect(etats('amiga', 'aaxxx')).toEqual(['juste', 'present', 'absent', 'absent', 'absent']);
	});
	it('traite le digraphe comme une case', () => {
		// « l » seul n'est pas « lh » : la dernière case ne peut pas être juste
		expect(etats('solelh', 'lesol')).toEqual(['present', 'present', 'present', 'present', 'absent']);
		expect(etats('solelh', 'solelh')).toEqual(['juste', 'juste', 'juste', 'juste', 'juste']);
	});
	it('refuse un essai de la mauvaise longueur', () => {
		expect(() => evaluer('lenga', 'len')).toThrow(RangeError);
	});
});

describe('motDuJour', () => {
	const liste = ['lenga', 'solelh', 'taula', 'ostal', 'paire'];
	it('donne le même mot toute la journée', () => {
		expect(motDuJour(liste, new Date(2026, 11, 5, 7))).toBe(motDuJour(liste, new Date(2026, 11, 5, 23)));
	});
	it('change d’un jour à l’autre, sans sortir de la liste', () => {
		const vus = new Set();
		for (let j = 1; j <= 30; j += 1) vus.add(motDuJour(liste, new Date(2026, 11, j)));
		expect(vus.size).toBeGreaterThan(2);
		for (const m of vus) expect(liste).toContain(m);
	});
	it('numeroDeJour avance d’un par jour', () => {
		expect(numeroDeJour(new Date(2026, 11, 6)) - numeroDeJour(new Date(2026, 11, 5))).toBe(1);
	});
	it('rend null pour une liste vide', () => {
		expect(motDuJour([], new Date())).toBeNull();
	});
});

describe('etatsDuClavier', () => {
	it('garde le meilleur état de chaque lettre', () => {
		const clavier = etatsDuClavier([evaluer('lenga', 'gnela'), evaluer('lenga', 'lunga')]);
		expect(clavier.l).toBe('juste');
		expect(clavier.g).toBe('juste');
		expect(clavier.u).toBe('absent');
		expect(clavier.e).toBe('present');
	});
});
