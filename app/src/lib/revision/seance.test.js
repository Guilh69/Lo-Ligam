import { describe, expect, it } from 'vitest';
import {
	ajouter,
	apercu,
	dues,
	estTetu,
	formaterDelai,
	JOURS,
	MINUTES,
	noter,
	noteDepuis,
	nouvelleCarte,
	prevision,
	prochaineEcheance,
	Rating,
	RYTHMES,
	SEUIL_LENT,
	SEUIL_RAPIDE
} from './seance.js';

const T0 = new Date(2026, 11, 5, 10, 0, 0);

describe('apercu et noter', () => {
	it('donne quatre délais qui vont en croissant', () => {
		const a = apercu(nouvelleCarte(T0), T0);
		const delais = [1, 2, 3, 4].map((n) => a[n].delai);
		expect(delais).toEqual([...delais].sort((x, y) => x - y));
		expect(a[1].delai).toBeLessThan(a[4].delai);
	});
	it('une carte nouvelle réussie revient d’abord en minutes (étapes d’apprentissage)', () => {
		const a = apercu(nouvelleCarte(T0), T0);
		expect(a[Rating.Good].delai).toBeLessThan(JOURS(1));
		expect(a[Rating.Easy].delai).toBeGreaterThanOrEqual(JOURS(1));
	});
	it('noter rend la carte du délai annoncé', () => {
		const c = nouvelleCarte(T0);
		const annonce = apercu(c, T0)[Rating.Good].due;
		expect(noter(c, Rating.Good, T0).due).toEqual(annonce);
	});
	it('un rythme plus soutenu rapproche les révisions', () => {
		const ok = noter(noter(nouvelleCarte(T0), Rating.Easy, T0), Rating.Good, ajouter(T0, JOURS(8)));
		const rev = (retention) => apercu(ok, ajouter(T0, JOURS(20)), retention)[Rating.Good].delai;
		expect(rev(RYTHMES.soutenu.retention)).toBeLessThan(rev(RYTHMES.tranquille.retention));
	});
	it('ne change pas la carte de départ', () => {
		const c = nouvelleCarte(T0);
		const avant = JSON.stringify(c);
		noter(c, Rating.Good, T0);
		apercu(c, T0);
		expect(JSON.stringify(c)).toBe(avant);
	});
});

describe('formaterDelai', () => {
	it('choisit l’unité qui parle', () => {
		expect(formaterDelai(20 * 1000)).toBe('< 1 min');
		expect(formaterDelai(MINUTES(10))).toBe('10 min');
		expect(formaterDelai(MINUTES(150))).toBe('3 h');
		expect(formaterDelai(JOURS(8))).toBe('8 j');
		expect(formaterDelai(JOURS(60))).toBe('2 mois');
		expect(formaterDelai(JOURS(400))).toBe('1,1 an');
	});
});

describe('noteDepuis', () => {
	it('un raté est toujours « À revoir »', () => {
		expect(noteDepuis({ juste: false, ms: 500, production: true })).toBe(Rating.Again);
	});
	it('un coup de pouce ou une réponse lente donnent « Difficile »', () => {
		expect(noteDepuis({ juste: true, ms: 1000, aide: true })).toBe(Rating.Hard);
		expect(noteDepuis({ juste: true, ms: SEUIL_LENT + 1 })).toBe(Rating.Hard);
	});
	it('« Facile » est réservé à la production rapide', () => {
		expect(noteDepuis({ juste: true, ms: SEUIL_RAPIDE, production: true })).toBe(Rating.Easy);
		expect(noteDepuis({ juste: true, ms: SEUIL_RAPIDE, production: false })).toBe(Rating.Good);
	});
	it('le reste est « Bien »', () => {
		expect(noteDepuis({ juste: true, ms: 6000 })).toBe(Rating.Good);
	});
	it("sans la vitesse (règle de l'unité 1 : pas de chrono), seuls l'exactitude et le coup de pouce comptent", () => {
		expect(noteDepuis({ juste: true, ms: SEUIL_LENT + 1, avecVitesse: false })).toBe(Rating.Good);
		expect(noteDepuis({ juste: true, ms: 100, production: true, avecVitesse: false })).toBe(Rating.Good);
		expect(noteDepuis({ juste: true, ms: 100, aide: true, avecVitesse: false })).toBe(Rating.Hard);
		expect(noteDepuis({ juste: false, ms: 100, avecVitesse: false })).toBe(Rating.Again);
	});
});

describe('dues, prochaineEcheance, prevision', () => {
	const paquet = () => {
		const a = nouvelleCarte(T0); // due maintenant
		const b = noter(nouvelleCarte(T0), Rating.Easy, T0); // dans 8 jours
		const c = noter(nouvelleCarte(T0), Rating.Good, T0); // dans 10 minutes
		return { a, b, c };
	};
	it('liste ce qui est dû, le plus en retard d’abord', () => {
		expect(dues(paquet(), T0)).toEqual(['a']);
		expect(dues(paquet(), ajouter(T0, MINUTES(11)))).toEqual(['a', 'c']);
		expect(dues(paquet(), ajouter(T0, JOURS(9)))).toEqual(['a', 'c', 'b']);
	});
	it('dit quand reviendra la prochaine carte', () => {
		expect(prochaineEcheance({})).toBeNull();
		expect(prochaineEcheance(paquet())).toEqual(T0);
	});
	it('compte les cartes par jour, les retards dans le premier jour', () => {
		const p = prevision(paquet(), T0, 14);
		expect(p).toHaveLength(14);
		expect(p[0]).toBe(2); // a (maintenant) et c (dans 10 minutes, le même jour)
		expect(p[8]).toBe(1); // b, dans 8 jours
		expect(p.reduce((s, n) => s + n, 0)).toBe(3);
		const plusTard = prevision(paquet(), ajouter(T0, JOURS(2)), 14);
		expect(plusTard[0]).toBe(2); // a et c sont maintenant en retard : ils comptent aujourd'hui
	});
});

describe('estTetu', () => {
	it('se déclenche au seuil', () => {
		expect(estTetu({ lapses: 2 })).toBe(false);
		expect(estTetu({ lapses: 3 })).toBe(true);
		expect(estTetu({ lapses: 7 }, 8)).toBe(false);
	});
});
