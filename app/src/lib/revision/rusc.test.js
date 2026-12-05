import { describe, expect, it } from 'vitest';
import { creerRusc, estTuti, MESSAGES, points, total, verifier } from './rusc.js';

const MOTS = ['ser', 'res', 'sèt', 'tres', 'trenta', 'setanta', 'entre', 'fenestra', 'ara', 'tanta'];
const rusc = () => creerRusc({ lettres: 'fenstra', centre: 'e', mots: MOTS });

describe('creerRusc', () => {
	it('ne garde que les mots qui tiennent dans la ruche et prennent le centre', () => {
		const r = rusc();
		expect([...r.mots.values()].sort()).toEqual(['entre', 'fenestra', 'res', 'ser', 'setanta', 'sèt', 'tres', 'trenta'].sort());
		expect(r.mots.has('ara')).toBe(false); // pas de « e » au centre
		expect(r.mots.has('tanta')).toBe(false);
	});
	it('refuse une ruche mal formée', () => {
		expect(() => creerRusc({ lettres: 'abcdef', mots: [] })).toThrow(RangeError);
		expect(() => creerRusc({ lettres: 'abcdefg', centre: 'z', mots: [] })).toThrow(RangeError);
	});
	it('sépare le centre des lettres autour', () => {
		const r = rusc();
		expect(r.centre).toBe('e');
		expect(r.autour).toHaveLength(6);
		expect(r.autour).not.toContain('e');
	});
});

describe('verifier', () => {
	it('accepte un mot sans ses accents et rend sa forme accentuée', () => {
		expect(verifier(rusc(), 'set')).toEqual({ ok: true, mot: 'sèt' });
		expect(verifier(rusc(), 'SÈT')).toEqual({ ok: true, mot: 'sèt' });
	});
	it('explique chaque refus', () => {
		const r = rusc();
		expect(verifier(r, 'se').raison).toBe('court');
		expect(verifier(r, 'caval').raison).toBe('lettre');
		expect(verifier(r, 'tanta').raison).toBe('centre');
		expect(verifier(r, 'nesta').raison).toBe('inconnu');
		expect(verifier(r, 'ser', ['ser']).raison).toBe('deja');
	});
	it('chaque raison a son message', () => {
		for (const raison of ['court', 'lettre', 'centre', 'inconnu', 'deja']) expect(MESSAGES[raison]).toBeTruthy();
	});
});

describe('points', () => {
	it('trois lettres : un point ; ensuite une lettre, un point', () => {
		const r = rusc();
		expect(points(r, 'ser')).toBe(1);
		expect(points(r, 'tres')).toBe(4);
		expect(points(r, 'trenta')).toBe(6);
	});
	it('le tuti ajoute sept points', () => {
		const r = rusc();
		expect(estTuti(r, 'fenestra')).toBe(true);
		expect(estTuti(r, 'trenta')).toBe(false);
		expect(points(r, 'fenestra')).toBe(8 + 7);
	});
	it('le total est la somme de tous les mots', () => {
		// ser 1 · res 1 · sèt 1 · tres 4 · entre 5 · trenta 6 · setanta 7 · fenestra 8 + 7
		expect(total(rusc())).toBe(1 + 1 + 1 + 4 + 5 + 6 + 7 + 15);
	});
});
