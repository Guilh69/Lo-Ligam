import { describe, expect, it } from 'vitest';
import { chargerChoses } from './donnees.js';
import { cleDe, compagnons, enrichirMots, formesDe, indexerMots, phrasesDuMot, surlignerMot } from './mots.js';

describe('formesDe : les mots d\'une phrase occitane', () => {
	it('retire la ponctuation et garde l\'ordre', () => {
		expect(formesDe('Cossí vas ?')).toEqual(['Cossí', 'vas']);
		expect(formesDe('Òc !')).toEqual(['Òc']);
	});
	it("l'élision tient à son mot (apostrophe droite ou typographique)", () => {
		expect(formesDe("l'ostal")).toEqual(['ostal']);
		expect(formesDe('M’apèli… ')).toEqual(['apèli']);
		expect(formesDe('Quant as d’ans ?')).toEqual(['Quant', 'as', 'ans']);
		expect(formesDe("qu'es aquò")).toEqual(['es', 'aquò']);
	});
	it('les points de suspension et le séparateur « · » ne sont pas des mots', () => {
		expect(formesDe('Soi de… · Es de…')).toEqual(['Soi', 'de', 'Es', 'de']);
		expect(formesDe('Ieu, …')).toEqual(['Ieu']);
		expect(formesDe('un quilò de...')).toEqual(['un', 'quilò', 'de']);
	});
	it("un nombre composé reste un seul mot, comme le point médian de l'écriture inclusive", () => {
		expect(formesDe('dètz-e-sèt')).toEqual(['dètz-e-sèt']);
		expect(formesDe('amic·a')).toEqual(['amic·a']);
		expect(formesDe('a - b')).toEqual(['a', 'b']);
	});
	it('texte vide ou absent : aucun mot', () => {
		expect(formesDe('')).toEqual([]);
		expect(formesDe(undefined)).toEqual([]);
	});
});

const CHOSES = [
	{ id: 'a', oc: 'Cossí vas ?', fr: 'Comment vas-tu ?', modul: '1-1' },
	{ id: 'b', oc: 'sèt', fr: 'sept', modul: '2-1' },
	{ id: 'c', oc: 'Vau plan.', fr: 'Je vais bien.', modul: '1-2' },
	{ id: 'd', oc: 'Cossí es la vila ?', fr: 'Comment est la ville ?', modul: '3-1' },
	{ id: 'e', oc: 'set', fr: 'soif', modul: '3-2' },
	{ id: 'f', oc: 'plan', fr: 'bien', modul: '3-2' }
];

describe('indexerMots', () => {
	const mots = indexerMots(CHOSES);
	const de = (cle) => mots.find((m) => m.cle === cle);

	it('un mot par forme, sans doublon, majuscule ou non', () => {
		expect(new Set(mots.map((m) => m.cle)).size).toBe(mots.length);
		expect(de('cossí').phrases).toEqual(['a', 'd']);
		expect(de('cossí').nb).toBe(2);
	});
	it('garde les accents : « sèt » (sept) et « set » (soif) sont deux mots', () => {
		expect(de('sèt').sens).toEqual(['sept']);
		expect(de('set').sens).toEqual(['soif']);
	});
	it("ne donne un sens que si une phrase d'un seul mot le porte", () => {
		expect(de('plan').sens).toEqual(['bien']);
		expect(de('plan').seul).toBe(true);
		expect(de('vas').sens).toEqual([]);
		expect(de('vas').seul).toBe(false);
	});
	it('dit où le mot apparaît, dans l\'ordre de rencontre', () => {
		expect(de('plan').modules).toEqual(['1-2', '3-2']);
		expect(de('plan').unitats).toEqual([1, 3]);
		expect(de('plan').premiere).toBe(1);
	});
	it("montre la minuscule si le mot s'est écrit ainsi, sinon la forme écrite", () => {
		expect(de('plan').forme).toBe('plan');
		expect(de('cossí').forme).toBe('Cossí');
	});
	it('cleDe passe en minuscules sans toucher aux accents', () => {
		expect(cleDe('Cossí')).toBe('cossí');
		expect(cleDe('Òc')).toBe('òc');
	});
});

describe('enrichirMots, phrasesDuMot, compagnons', () => {
	const mots = indexerMots(CHOSES);
	const etats = { a: 'nouvelle', b: 'acquise', c: 'en-cours', d: 'nouvelle', e: 'nouvelle', f: 'nouvelle' };
	const riches = enrichirMots(mots, (id) => etats[id]);
	const de = (cle) => riches.find((m) => m.cle === cle);

	it("l'état d'un mot est celui de sa phrase la plus avancée", () => {
		expect(de('sèt').etat).toBe('acquise');
		expect(de('plan').etat).toBe('en-cours'); // vue dans « Vau plan » (en cours), seule « plan » pas vue
		expect(de('cossí').etat).toBe('nouvelle');
	});
	it('prépare les champs de la recherche (oc, fr)', () => {
		expect(de('sèt')).toMatchObject({ id: 'sèt', oc: 'sèt', fr: 'sept' });
		expect(de('vas').fr).toBe('');
	});
	it("rend les phrases d'un mot dans l'ordre des modules", () => {
		expect(phrasesDuMot(mots.find((m) => m.cle === 'cossí'), CHOSES).map((c) => c.id)).toEqual(['a', 'd']);
	});
	it('les compagnons : les mots vus dans les mêmes phrases, sans lui-même', () => {
		const c = compagnons(mots.find((m) => m.cle === 'cossí'), mots, CHOSES);
		const cles = c.map((m) => m.cle);
		expect(cles).not.toContain('cossí');
		expect(cles).toEqual(expect.arrayContaining(['vas', 'es', 'la', 'vila']));
		expect(compagnons(mots.find((m) => m.cle === 'cossí'), mots, CHOSES, 2)).toHaveLength(2);
	});
});

describe('surlignerMot : le mot entier, jamais un bout de mot', () => {
	const marques = (texte, cle) => surlignerMot(texte, cle).filter((p) => p.ok).map((p) => p.texte);
	it("allume le mot, pas ses lettres dans d'autres mots", () => {
		expect(marques('Loís es del vilatge.', 'es')).toEqual(['es']);
		expect(marques('Es de… · Loís es del vilatge.', 'es')).toEqual(['Es', 'es']);
	});
	it('les morceaux, remis bout à bout, redonnent le texte', () => {
		const t = 'Quant as d’ans ? · Ai… ans.';
		expect(surlignerMot(t, 'ans').map((p) => p.texte).join('')).toBe(t);
		expect(marques(t, 'ans')).toEqual(['ans', 'ans']);
	});
	it("« sèt » ne s'allume pas pour « set » (les accents comptent)", () => {
		expect(marques('set e sèt', 'sèt')).toEqual(['sèt']);
	});
	it('texte vide : rien', () => {
		expect(surlignerMot('', 'es')).toEqual([]);
	});
});

describe('les vrais modules', () => {
	it("chaque mot de chaque phrase est dans l'index, et chaque mot a ses phrases", async () => {
		const { choses } = await chargerChoses();
		const mots = indexerMots(choses);
		const index = new Set(mots.map((m) => m.cle));
		for (const c of choses) {
			for (const f of formesDe(c.oc)) expect(index.has(cleDe(f)), `${f} (${c.id})`).toBe(true);
		}
		const ids = new Set(choses.map((c) => c.id));
		for (const m of mots) {
			expect(m.phrases.length).toBeGreaterThan(0);
			expect(m.phrases.every((id) => ids.has(id))).toBe(true);
		}
	});
	it('toute phrase d\'un seul mot donne son sens à ce mot', async () => {
		const { choses } = await chargerChoses();
		const mots = indexerMots(choses);
		for (const c of choses.filter((x) => formesDe(x.oc).length === 1)) {
			const m = mots.find((x) => x.cle === cleDe(formesDe(c.oc)[0]));
			expect(m.sens, c.oc).toContain(c.fr.trim());
		}
	});
	it('le compte reste dans l\'ordre de grandeur annoncé (≈ 440 mots pour 260 phrases)', async () => {
		const { choses } = await chargerChoses();
		const n = indexerMots(choses).length;
		expect(n).toBeGreaterThan(300);
		expect(n).toBeLessThan(700);
	});
});
