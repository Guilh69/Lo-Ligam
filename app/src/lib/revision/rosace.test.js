import { describe, expect, it } from 'vitest';
import { ecartMinimal, plusProche, rosace } from './rosace.js';

describe('rosace', () => {
	it('rend n points, tous dans le disque', () => {
		const pts = rosace(260, 100);
		expect(pts).toHaveLength(260);
		for (const p of pts) expect(Math.hypot(p.x, p.y)).toBeLessThanOrEqual(100);
	});
	it('est stable : mêmes entrées, mêmes places', () => {
		expect(rosace(40, 80)).toEqual(rosace(40, 80));
	});
	it('ne superpose jamais deux points et les espace à peu près pareil', () => {
		const pts = rosace(260, 100);
		const pas = 100 / Math.sqrt(260);
		expect(ecartMinimal(pts)).toBeGreaterThan(pas * 0.7);
	});
	it('plusProche rend le point visé, ou -1 hors de portée', () => {
		const pts = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 0, y: 10 }];
		expect(plusProche(pts, 1, 1)).toBe(0);
		expect(plusProche(pts, 9, -1)).toBe(1);
		expect(plusProche(pts, 50, 50, 5)).toBe(-1);
		expect(plusProche([], 0, 0)).toBe(-1);
	});
	it('accepte zéro et un point', () => {
		expect(rosace(0)).toEqual([]);
		expect(rosace(1)).toHaveLength(1);
	});
});
