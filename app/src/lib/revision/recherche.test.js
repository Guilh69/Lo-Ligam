import { describe, expect, it } from 'vitest';
import { chercher, normaliser, surligner } from './recherche.js';

const MOTS = [
	{ oc: 'Cossí vas ?', fr: 'comment vas-tu ?' },
	{ oc: 'Òc !', fr: 'oui !' },
	{ oc: 'dètz-e-sèt', fr: 'dix-sept' },
	{ oc: 'solelh', fr: 'soleil' },
	{ oc: 'Adieu !', fr: 'salut ! (bonjour et au revoir)' }
];

describe('normaliser', () => {
	it('retire accents, ponctuation et majuscules', () => {
		expect(normaliser('Cossí vas ?')).toBe('cossi vas');
		expect(normaliser('Òc !')).toBe('oc');
		expect(normaliser('dètz-e-sèt')).toBe('detz e set');
		expect(normaliser('Plaça')).toBe('placa');
	});
	it('accepte le vide et les valeurs absentes', () => {
		expect(normaliser('')).toBe('');
		expect(normaliser(undefined)).toBe('');
		expect(normaliser(null)).toBe('');
	});
	it('déplie les ligatures', () => {
		expect(normaliser('cœur')).toBe('coeur');
	});
});

describe('chercher', () => {
	it('trouve sans accent, en occitan comme en français', () => {
		expect(chercher(MOTS, 'cossi')).toEqual([MOTS[0]]);
		expect(chercher(MOTS, 'oc')[0]).toBe(MOTS[1]);
		expect(chercher(MOTS, 'soleil')).toEqual([MOTS[3]]);
	});
	it('exige tous les mots tapés', () => {
		expect(chercher(MOTS, 'dix sept')).toEqual([MOTS[2]]);
		expect(chercher(MOTS, 'dix soleil')).toEqual([]);
	});
	it('classe le début de mot avant le milieu', () => {
		const liste = [
			{ oc: 'bonjorn', fr: 'bonjour' },
			{ oc: 'jorn', fr: 'jour' }
		];
		expect(chercher(liste, 'jo')[0].oc).toBe('jorn');
	});
	it('rend tout, dans l’ordre, pour une requête vide', () => {
		expect(chercher(MOTS, '  ')).toEqual(MOTS);
	});
	it('ne touche pas à la liste de départ', () => {
		const avant = [...MOTS];
		chercher(MOTS, 'oc');
		expect(MOTS).toEqual(avant);
	});
});

describe('surligner', () => {
	it('garde les accents du texte d’origine', () => {
		expect(surligner('Cossí vas ?', 'cossi')).toEqual([
			{ texte: 'Cossí', ok: true },
			{ texte: ' vas ?', ok: false }
		]);
	});
	it('marque plusieurs trouvailles et les fusionne si elles se touchent', () => {
		expect(surligner('vas vas', 'vas')).toEqual([
			{ texte: 'vas', ok: true },
			{ texte: ' ', ok: false },
			{ texte: 'vas', ok: true }
		]);
		expect(surligner('abc', 'ab bc')).toEqual([{ texte: 'abc', ok: true }]);
	});
	it('rend le texte entier quand rien n’est trouvé ou demandé', () => {
		expect(surligner('solelh', 'xyz')).toEqual([{ texte: 'solelh', ok: false }]);
		expect(surligner('solelh', '')).toEqual([{ texte: 'solelh', ok: false }]);
		expect(surligner('', 'a')).toEqual([]);
	});
	it('recolle toujours le texte d’origine', () => {
		for (const [t, r] of [['Òc !', 'oc'], ['dètz-e-sèt', 'set detz'], ['Cossí vas ?', 'vas']]) {
			expect(surligner(t, r).map((m) => m.texte).join('')).toBe(t);
		}
	});
});
