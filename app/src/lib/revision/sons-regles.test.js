import { describe, expect, it } from 'vitest';
import {
	degreDeSerie,
	DEGRES_DES_NOTES,
	enDecibels,
	ESSENTIELS,
	frequenceDegre,
	gainDepuisVolume,
	REGLAGES_PAR_DEFAUT,
	relireReglages,
	SON_DE,
	sonPour
} from './sons-regles.js';

describe('frequenceDegre', () => {
	it('part de la note de base et monte', () => {
		expect(frequenceDegre(0)).toBeCloseTo(392, 5);
		expect(frequenceDegre(1)).toBeGreaterThan(frequenceDegre(0));
	});
	it('retrouve l’octave tous les cinq degrés', () => {
		expect(frequenceDegre(5)).toBeCloseTo(784, 5);
		expect(frequenceDegre(10)).toBeCloseTo(1568, 5);
	});
	it('accorde la note de base sur sol 4 comme le site, et le degré 5 sur sol 5', () => {
		expect(frequenceDegre(5, 392)).toBeCloseTo(783.99, 0);
	});
	it('ne descend pas sous la base', () => {
		expect(frequenceDegre(-3)).toBeCloseTo(392, 5);
	});
});

describe('degreDeSerie', () => {
	it('la première bonne réponse est le degré 0, puis ça monte et ça se tient', () => {
		expect([1, 2, 3, 4].map((n) => degreDeSerie(n))).toEqual([0, 1, 2, 3]);
		expect(degreDeSerie(99)).toBe(10);
		expect(degreDeSerie(0)).toBe(0);
	});
});

describe('gainDepuisVolume', () => {
	it('suit une courbe en carré, bornée', () => {
		expect(gainDepuisVolume(0)).toBe(0);
		expect(gainDepuisVolume(1)).toBe(1);
		expect(gainDepuisVolume(0.5)).toBeCloseTo(0.25, 5);
		expect(gainDepuisVolume(5)).toBe(1);
		expect(gainDepuisVolume('abc')).toBe(0);
	});
});

describe('relireReglages', () => {
	it('rend le réglage par défaut pour un texte abîmé ou vide', () => {
		expect(relireReglages(null)).toEqual(REGLAGES_PAR_DEFAUT);
		expect(relireReglages('pas du json')).toEqual(REGLAGES_PAR_DEFAUT);
		expect(relireReglages('42')).toEqual(REGLAGES_PAR_DEFAUT);
	});
	it('garde ce qui est valide et borne le volume', () => {
		expect(relireReglages('{"muet":true,"volume":3,"discret":true,"visuel":false}')).toEqual({
			muet: true,
			volume: 1,
			discret: true,
			visuel: false
		});
	});
	it('ne laisse passer ni texte ni objet à la place d’un volume', () => {
		expect(relireReglages('{"volume":"fort"}').volume).toBe(REGLAGES_PAR_DEFAUT.volume);
	});
});

describe('sonPour', () => {
	const r = (x) => ({ ...REGLAGES_PAR_DEFAUT, ...x });
	it('rend le son de l’événement', () => {
		expect(sonPour('toucher', r({}))).toBe('bois');
		expect(sonPour('fin', r({}))).toBe('cloche');
	});
	it('se tait en muet, à volume zéro, ou pour un événement inconnu', () => {
		expect(sonPour('fin', r({ muet: true }))).toBeNull();
		expect(sonPour('fin', r({ volume: 0 }))).toBeNull();
		expect(sonPour('inconnu', r({}))).toBeNull();
	});
	it('en discret, ne garde que les événements essentiels', () => {
		expect(sonPour('toucher', r({ discret: true }))).toBeNull();
		expect(sonPour('glisser', r({ discret: true }))).toBeNull();
		for (const e of ESSENTIELS) expect(sonPour(e, r({ discret: true }))).toBe(SON_DE[e]);
	});
	it('les événements essentiels existent tous', () => {
		for (const e of ESSENTIELS) expect(SON_DE[e]).toBeTruthy();
	});
});

describe('notes de la révision', () => {
	it('chaque note monte plus haut que la précédente', () => {
		const f = [1, 2, 3, 4].map((n) => frequenceDegre(DEGRES_DES_NOTES[n]));
		expect(f).toEqual([...f].sort((a, b) => a - b));
		expect(new Set(f).size).toBe(4);
	});
});

describe('enDecibels', () => {
	it('mesure en dB, plancher à -90', () => {
		expect(enDecibels(1)).toBeCloseTo(0, 5);
		expect(enDecibels(0.5)).toBeCloseTo(-6.02, 1);
		expect(enDecibels(0)).toBe(-90);
		expect(enDecibels(1e-9)).toBe(-90);
	});
});
