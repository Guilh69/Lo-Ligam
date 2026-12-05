// Un mot prend, dans la bibliothèque, l'état de sa phrase la plus avancée dans le vrai carnet.
import { describe, expect, it } from 'vitest';
import { etatCarte, relire } from '#lib/carnet/regles.js';
import { enrichir, meilleurEtat, PREFIXE_PARCOURS } from './bibliotheque.js';
import { chargerChoses } from './donnees.js';
import { enrichirMots, indexerMots } from './mots.js';

const fsrs = (state) => ({ state, due: '2026-12-06T00:00:00.000Z', lapses: 0 });
const carte = (state) => ({ fsrs: fsrs(state), jours: [], acquise: state === 2 ? '2026-12-05' : null, maj: '2026-12-05T00:00:00.000Z' });

describe('l\'état des mots vient du carnet réel', () => {
	it('un mot est su dès qu\'une de ses phrases est sue, en cours si une est en cours', async () => {
		const { choses } = await chargerChoses();
		// deux phrases qui partagent un mot : l'une sue (carte ancienne), l'autre en cours (carte du parcours)
		const phrasesAvecPlan = choses.filter((c) => /\bplan\b/i.test(c.oc));
		expect(phrasesAvecPlan.length).toBeGreaterThan(1);
		const [a, b] = phrasesAvecPlan;
		const carnet = relire(
			JSON.stringify({ version: 1, proprietaire: null, cartes: { [`${a.id}:reconnais`]: carte(2), [`${PREFIXE_PARCOURS}${b.id}:reconnais`]: carte(1) } })
		);
		const phrases = enrichir(choses, (c) => meilleurEtat(etatCarte(carnet, c.id, 'reconnais'), etatCarte(carnet, PREFIXE_PARCOURS + c.id, 'reconnais')));
		const parId = new Map(phrases.map((p) => [p.id, p.etat]));
		const mots = enrichirMots(indexerMots(choses), (id) => parId.get(id) ?? 'nouvelle');
		expect(mots.find((m) => m.cle === 'plan').etat).toBe('acquise');
		// un mot qui n'apparaît dans aucune de ces deux phrases reste pas vu
		const autre = mots.find((m) => !m.phrases.includes(a.id) && !m.phrases.includes(b.id));
		expect(autre.etat).toBe('nouvelle');
	});
	it('un carnet vide laisse tous les mots « pas vu »', async () => {
		const { choses } = await chargerChoses();
		const carnet = relire(null);
		const mots = enrichirMots(indexerMots(choses), (id) => etatCarte(carnet, id, 'reconnais'));
		expect(mots.every((m) => m.etat === 'nouvelle')).toBe(true);
	});
});
