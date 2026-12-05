import { describe, it, expect } from 'vitest';
import { UNITATS, CONTENUS, PÒRTAS, contenuDe, phraseDe, explicationDe } from './escenas.js';
import { UNITAT_1, FRASES, BILAN, EXPLICACIONS, PERSONATGES, DEFI } from './unitat-1.js';
import { carnetVide, noter } from '#lib/carnet/regles.js';
import { morceaux, sansMarques, T } from './textes.js';
import { sonFrasa } from './son.js';
import {
	progressionVide,
	relire,
	premiereVisite,
	leconFaite,
	leconsFaites,
	unitFinie,
	leconAReprendre,
	carteReprise,
	etatScene,
	adresseSuivante,
	leconValide,
	unitatValide,
	avecPorte,
	avecLeconFinie,
	avecDefi,
	avecSons,
	defiDe,
	ecartJours,
	libelleRetour,
	libelleVue,
	phrasesDuCarnet,
	versLignes,
	fusionnerProgression,
	lignesChangees,
	CLE,
	VERSION
} from './progression.js';

const TIPES = ['escotar', 'carta', 'causida', 'vertat', 'parelhs', 'dialòg', 'traucs'];
const IDS = Object.keys(FRASES);

// tout le texte de l'unité, pour les contrôles de style
function textesDe(valeur, sortie = []) {
	if (typeof valeur === 'string') sortie.push(valeur);
	else if (Array.isArray(valeur)) valeur.forEach((v) => textesDe(v, sortie));
	else if (valeur && typeof valeur === 'object') Object.values(valeur).forEach((v) => textesDe(v, sortie));
	return sortie;
}

describe('les douze scènes', () => {
	it('douze scènes numérotées de 1 à 12, les 6 et 12 sans titre occitan', () => {
		expect(UNITATS).toHaveLength(12);
		expect(UNITATS.map((u) => u.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
		expect(UNITATS.filter((u) => !u.oc).map((u) => u.n)).toEqual([6, 12]);
		for (const u of UNITATS) expect(u.fr, `scène ${u.n}`).toBeTruthy();
	});

	it('seule l’unité 1 a du contenu', () => {
		expect(Object.keys(CONTENUS)).toEqual(['1']);
		expect(contenuDe(1)).toBe(UNITAT_1);
		expect(contenuDe(2)).toBeNull();
	});

	it('cinq portes, identifiants uniques, le test de placement gardé pour plus tard', () => {
		expect(PÒRTAS).toHaveLength(5);
		expect(new Set(PÒRTAS.map((p) => p.id)).size).toBe(5);
		const parli = PÒRTAS.find((p) => p.id === 'parli');
		expect(parli.test).toBe(true);
		expect(parli.texte).toHaveLength(1);
		expect(parli.texte.join(' ')).not.toMatch(/test/i);
	});
});

describe('l’unité 1 : les données', () => {
	it('neuf phrases aux identifiants uniques, chacune avec son occitan et son français', () => {
		expect(IDS).toHaveLength(9);
		expect(new Set(IDS).size).toBe(9);
		for (const id of IDS) {
			expect(FRASES[id].oc, id).toBeTruthy();
			expect(FRASES[id].fr, id).toBeTruthy();
		}
	});

	it('le bilan cite les neuf phrases, une fois chacune ; chaque phrase a ses lignes d’explication', () => {
		expect([...BILAN].sort()).toEqual([...IDS].sort());
		expect(Object.keys(EXPLICACIONS).sort()).toEqual([...IDS].sort());
		for (const id of IDS) expect(EXPLICACIONS[id].lignes.length, id).toBeGreaterThan(0);
	});

	it('un appel de note renvoie à une source qui existe, et un seul appel par note', () => {
		for (const [id, e] of Object.entries(EXPLICACIONS)) {
			const appels = e.lignes.filter((l) => l.nota).map((l) => l.nota);
			expect(new Set(appels).size, id).toBe(appels.length);
			for (const n of appels) expect(e.notas[n], `${id} note ${n}`).toBeTruthy();
			for (const n of Object.keys(e.notas)) expect(appels, `${id} note ${n} sans appel`).toContain(Number(n));
		}
		expect(EXPLICACIONS.adieu.lignes.filter((l) => l.nota)).toHaveLength(1);
	});

	it('quatre leçons numérotées de 1 à 4, chacune avec des étapes', () => {
		expect(UNITAT_1.lecons.map((l) => l.n)).toEqual([1, 2, 3, 4]);
		for (const l of UNITAT_1.lecons) expect(l.etapes.length, `leçon ${l.n}`).toBeGreaterThan(3);
	});

	it('chaque type d’étape est connu', () => {
		for (const l of UNITAT_1.lecons) for (const e of l.etapes) expect(TIPES, `leçon ${l.n} : ${e.tipe}`).toContain(e.tipe);
	});

	it('chaque phrase citée existe', () => {
		for (const l of UNITAT_1.lecons)
			for (const e of l.etapes) {
				if (e.frasa) expect(IDS, e.frasa).toContain(e.frasa);
				if (e.frasaLien) expect(IDS, e.frasaLien).toContain(e.frasaLien);
				for (const c of e.choses ?? []) expect(IDS, c).toContain(c);
			}
		// chaque occitan d'une paire, d'une réponse ou d'une réplique est l'occitan d'une phrase de l'unité
		const ocs = Object.values(FRASES).map((f) => f.oc);
		for (const l of UNITAT_1.lecons)
			for (const e of l.etapes) {
				for (const p of e.parelhs ?? []) expect(ocs, p.oc).toContain(p.oc);
				for (const o of e.opcions ?? []) expect(ocs, o.oc).toContain(o.oc);
				for (const t of e.tèulas ?? []) expect(ocs, t).toContain(t);
			}
		for (const m of DEFI.marches) expect(ocs, m.oc).toContain(m.oc);
	});

	it('les étapes de jeu portent leurs « choses » pour le carnet', () => {
		for (const l of UNITAT_1.lecons)
			for (const e of l.etapes) {
				if (['causida', 'vertat', 'parelhs', 'traucs'].includes(e.tipe)) expect(e.choses?.length, `leçon ${l.n} : ${e.tipe}`).toBeGreaterThan(0);
			}
	});

	it('chaque question à choix a exactement une bonne réponse, expliquée', () => {
		for (const l of UNITAT_1.lecons)
			for (const e of l.etapes.filter((x) => x.tipe === 'causida')) {
				expect(e.opcions.filter((o) => o.just), e.question).toHaveLength(1);
				for (const o of e.opcions) expect(o.explic, o.oc).toBeTruthy();
			}
	});

	it('les trous de la scène ont leur mot parmi les réponses et leur explication', () => {
		const e = UNITAT_1.lecons[3].etapes.find((x) => x.tipe === 'traucs');
		const mots = e.replicas.flatMap((r) => r.parts.filter((p) => typeof p === 'object').map((p) => p.trauc));
		expect(mots).toEqual(['Adieu-siatz !', 'A deman !']);
		for (const m of mots) {
			expect(e.tèulas).toContain(m);
			expect(e.explics[m]).toBeTruthy();
		}
		expect(e.tèulas.length).toBeGreaterThan(mots.length);
	});

	it('les répliques n’ont que des rôles connus, sans prénom (ni Yasmine)', () => {
		expect(Object.values(PERSONATGES).map((p) => p.nom)).toEqual(['La voisine', 'Toi']);
		for (const l of UNITAT_1.lecons)
			for (const e of l.etapes) for (const r of e.replicas ?? []) expect(Object.keys(PERSONATGES), r.qui).toContain(r.qui);
		expect(textesDe(UNITAT_1).join(' ')).not.toMatch(/Yasmine|Loís/);
	});

	it('le défi a deux marches, « Un petit mot » par défaut', () => {
		expect(DEFI.marches.map((m) => m.nivel)).toEqual(['Un petit mot', 'Une expression']);
		expect(DEFI.marches.find((m) => m.id === DEFI.parDefaut).nivel).toBe('Un petit mot');
	});

	it('aucun tiret long dans les textes', () => {
		for (const t of textesDe([UNITAT_1, PÒRTAS, UNITATS, T])) expect(t).not.toMatch(/[—–]/);
	});

	it('les astérisques sont par paires (l’occitan marqué est toujours fermé)', () => {
		for (const t of textesDe([UNITAT_1.lecons, EXPLICACIONS, DEFI])) expect((t.match(/\*/g) ?? []).length % 2, t).toBe(0);
	});
});

describe('textes : morceaux et libellés', () => {
	it('coupe le texte autour de l’occitan marqué', () => {
		expect(morceaux('*Adieu !* se dit seulement quand on ne se reverra plus.')).toEqual([
			{ t: 'Adieu !', oc: true },
			{ t: ' se dit seulement quand on ne se reverra plus.', oc: false }
		]);
		expect(morceaux('On te demande *Cossí anatz ?* Tu réponds :').map((m) => m.oc)).toEqual([false, true, false]);
		expect(morceaux('Rien de marqué')).toEqual([{ t: 'Rien de marqué', oc: false }]);
		expect(morceaux('')).toEqual([]);
		expect(morceaux(null)).toEqual([]);
	});

	it('un astérisque seul ne fait pas un morceau d’occitan', () => {
		expect(morceaux('a*b')).toEqual([
			{ t: 'a', oc: false },
			{ t: 'b', oc: false }
		]);
	});

	it('sansMarques met l’occitan entre guillemets', () => {
		expect(sansMarques('Pour un ami : *Adieu !*')).toBe('Pour un ami : « Adieu ! »');
	});

	it('chaque libellé a au moins son français', () => {
		for (const [k, v] of Object.entries(T)) expect(v.fr, k).toBeTruthy();
	});
});

describe('le son', () => {
	it('sans enregistrement, la phrase n’a pas de son (le bouton dit « Son à venir »)', () => {
		for (const id of IDS) {
			const s = sonFrasa(id);
			expect(s === null || typeof s === 'string', id).toBe(true);
		}
		expect(sonFrasa('inconnue')).toBeNull();
	});
});

describe('progression : l’état de départ et le stockage', () => {
	it('une progression vide a la forme attendue', () => {
		expect(progressionVide()).toEqual({ version: VERSION, porte: null, sons: true, lecons: {}, defis: {}, majs: {}, jours: [], proprietaire: null });
		expect(CLE).toBe('lo-ligam-camin');
	});

	it('première visite : ni porte ni leçon ; une porte ou une leçon la termine', () => {
		const p = progressionVide();
		expect(premiereVisite(p)).toBe(true);
		expect(premiereVisite(avecPorte(p, 'familha'))).toBe(false);
		expect(premiereVisite(avecLeconFinie(p, 1, 1))).toBe(false);
	});

	it('une porte inconnue est refusée', () => {
		const p = progressionVide();
		expect(avecPorte(p, 'nimportequoi')).toBe(p);
	});

	it('relit une progression bien formée, et ignore le reste', () => {
		const p = avecDefi(avecLeconFinie(avecPorte(progressionVide(), 'arribat'), 1, 2, new Date('2026-12-05T08:00:00Z')), 1, 'mot', 'tente', new Date('2026-12-06T08:00:00Z'));
		expect(relire(JSON.stringify(p))).toEqual(p);
	});

	it('un JSON abîmé, vide ou d’une autre forme donne une progression vide', () => {
		for (const t of [null, undefined, '', '{', 'pas du json', '[]', '42', 'null', '{"version":2}', '{"version":1', '"texte"']) expect(relire(t), String(t)).toEqual(progressionVide());
	});

	it('champs abîmés ignorés un à un, le reste est gardé', () => {
		const t = JSON.stringify({
			version: 1,
			porte: 'inconnue',
			sons: 'oui',
			lecons: { '1.1': '2026-12-05T08:00:00Z', 'x.y': '2026-12-05T08:00:00Z', '1.2': 'pas une date', '1.3': 5 },
			defis: { 1: { niveau: 'mot', etat: 'gagne', date: '2026-12-05T08:00:00Z' }, 2: { niveau: 'mot', etat: 'passe', date: '2026-12-05T08:00:00Z' }, abc: {} }
		});
		const p = relire(t);
		expect(p.porte).toBeNull();
		expect(p.sons).toBe(true);
		expect(Object.keys(p.lecons)).toEqual(['1.1']);
		expect(Object.keys(p.defis)).toEqual(['2']);
	});
});

describe('progression : leçons, unité, reprise', () => {
	const faire = (p, ...lecons) => lecons.reduce((acc, n) => avecLeconFinie(acc, 1, n), p);

	it('une leçon finie se retient avec sa date, sans toucher l’ancienne progression', () => {
		const p0 = progressionVide();
		const p1 = avecLeconFinie(p0, 1, 1, new Date('2026-12-05T08:00:00Z'));
		expect(leconFaite(p1, 1, 1)).toBe(true);
		expect(p1.lecons['1.1']).toBe('2026-12-05T08:00:00.000Z');
		expect(leconFaite(p0, 1, 1)).toBe(false);
		expect(leconsFaites(p1, 1)).toBe(1);
	});

	it('une leçon qui n’existe pas n’est pas enregistrée', () => {
		const p = progressionVide();
		expect(avecLeconFinie(p, 1, 9)).toBe(p);
		expect(avecLeconFinie(p, 2, 1)).toBe(p);
	});

	it('la leçon à reprendre est la première pas faite ; unité finie : aucune', () => {
		expect(leconAReprendre(progressionVide(), 1)).toBe(1);
		expect(leconAReprendre(faire(progressionVide(), 1, 2), 1)).toBe(3);
		expect(leconAReprendre(faire(progressionVide(), 2), 1)).toBe(1);
		expect(leconAReprendre(faire(progressionVide(), 1, 2, 3, 4), 1)).toBeNull();
		expect(leconAReprendre(progressionVide(), 2)).toBeNull();
	});

	it('l’unité est finie quand les quatre leçons le sont', () => {
		expect(unitFinie(faire(progressionVide(), 1, 2, 3), 1)).toBe(false);
		expect(unitFinie(faire(progressionVide(), 1, 2, 3, 4), 1)).toBe(true);
		expect(unitFinie(faire(progressionVide(), 1, 2, 3, 4), 2)).toBe(false);
	});

	it('la carte « Tu en étais là » : début, reprise avec l’avancement, bilan', () => {
		expect(carteReprise(progressionVide())).toEqual({ mode: 'debut', unitat: 1, lecon: 1, faites: 0, total: 4 });
		expect(carteReprise(avecPorte(progressionVide(), 'pais'))).toMatchObject({ mode: 'debut', lecon: 1 });
		expect(carteReprise(faire(progressionVide(), 1, 2))).toEqual({ mode: 'reprise', unitat: 1, lecon: 3, faites: 2, total: 4 });
		expect(carteReprise(faire(progressionVide(), 1, 2, 3, 4))).toEqual({ mode: 'bilan', unitat: 1, lecon: null, faites: 4, total: 4 });
	});

	it('la grille : l’unité 1 s’ouvre, finie quand elle l’est ; les autres sont pour bientôt', () => {
		expect(etatScene(progressionVide(), 1)).toBe('ara');
		expect(etatScene(faire(progressionVide(), 1, 2, 3, 4), 1)).toBe('fach');
		for (let n = 2; n <= 12; n++) expect(etatScene(progressionVide(), n), `scène ${n}`).toBe('clavat');
	});

	it('« Continuer » mène à la leçon suivante, puis au bilan', () => {
		expect(adresseSuivante(1, 1)).toBe('/aprene/1/2');
		expect(adresseSuivante(1, 3)).toBe('/aprene/1/4');
		expect(adresseSuivante(1, 4)).toBe('/aprene/1/bilanc');
		expect(adresseSuivante(7, 1)).toBe('/aprene');
	});

	it('les adresses : seules l’unité 1 et ses quatre leçons existent', () => {
		expect(leconValide('1', '1')).toBe(true);
		expect(leconValide('1', '4')).toBe(true);
		for (const [u, l] of [['1', '0'], ['1', '5'], ['2', '1'], ['x', '1'], ['1', 'bilanc'], ['1', '1.5'], ['', '']]) expect(leconValide(u, l), `${u}/${l}`).toBe(false);
		expect(unitatValide('1')).toBe(true);
		expect(unitatValide('2')).toBe(false);
		expect(unitatValide('abc')).toBe(false);
	});
});

describe('progression : le défi et les sons', () => {
	it('le défi se retient par unité, tenté ou passé, avec son niveau', () => {
		let p = avecDefi(progressionVide(), 1, 'expression', 'passe', new Date('2026-12-05T10:00:00Z'));
		expect(defiDe(p, 1)).toEqual({ niveau: 'expression', etat: 'passe', date: '2026-12-05T10:00:00.000Z' });
		p = avecDefi(p, 1, 'mot', 'tente');
		expect(defiDe(p, 1)).toMatchObject({ niveau: 'mot', etat: 'tente' });
		expect(defiDe(progressionVide(), 1)).toBeNull();
	});

	it('un défi mal formé ou d’une unité inconnue est refusé', () => {
		const p = progressionVide();
		expect(avecDefi(p, 1, 'mot', 'gagne')).toBe(p);
		expect(avecDefi(p, 5, 'mot', 'tente')).toBe(p);
		expect(avecDefi(p, 1, 3, 'tente')).toBe(p);
	});

	it('les sons d’interface se coupent et se remettent', () => {
		const p = avecSons(progressionVide(), false);
		expect(p.sons).toBe(false);
		expect(avecSons(p, true).sons).toBe(true);
		expect(relire(JSON.stringify(p)).sons).toBe(false);
	});
});

describe('progression : le compte (lot 2)', () => {
	const UID = '0b9e4f7a-1c2d-4e5f-8a9b-0c1d2e3f4a5b';
	const J1 = new Date('2026-12-05T08:00:00Z');
	const J2 = new Date('2026-12-06T08:00:00Z');
	// une ligne telle que la base la renvoie (date au format de Postgres)
	const ligne = (clau, valor, maj) => ({ clau, valor, maj: new Date(maj).toISOString().replace('.000Z', '+00:00') });

	it('la porte et les sons gardent la date de leur changement ; relus tels quels', () => {
		const p = avecSons(avecPorte(progressionVide(), 'pais', J1), false, J2);
		expect(p.majs).toEqual({ porte: J1.toISOString(), sons: J2.toISOString() });
		expect(relire(JSON.stringify({ ...p, proprietaire: UID }))).toEqual({ ...p, proprietaire: UID });
	});

	it('une progression du lot 1 (sans dates de changement ni propriétaire) se relit', () => {
		const t = JSON.stringify({ version: 1, porte: 'curios', sons: true, lecons: { '1.1': '2026-12-05T08:00:00.000Z' }, defis: {} });
		const p = relire(t);
		expect(p.porte).toBe('curios');
		expect(p.majs).toEqual({});
		expect(p.proprietaire).toBeNull();
	});

	it('un propriétaire qui n’est pas un identifiant de compte est ignoré', () => {
		expect(relire(JSON.stringify({ version: 1, proprietaire: 'moi' })).proprietaire).toBeNull();
	});

	it('en lignes : porte, sons s’ils ont changé, leçons, défis ; rien que la base refuserait', () => {
		let p = avecLeconFinie(avecPorte(progressionVide(), 'parli', J1), 1, 2, J2);
		p = avecDefi(p, 1, 'mot', 'passe', J2);
		expect(versLignes(p)).toEqual([
			{ clau: 'porte', valor: 'parli', maj: J1.toISOString() },
			{ clau: 'lecon:1.2', valor: J2.toISOString(), maj: J2.toISOString() },
			{ clau: 'defi:1', valor: { niveau: 'mot', etat: 'passe', date: J2.toISOString() }, maj: J2.toISOString() },
			// les jours d'étude : une ligne par mois, un bit par jour (le 6 décembre : le bit 5, soit 32)
			{ clau: 'jours:2026-12', valor: 32, maj: '2026-12-06T12:00:00.000Z' }
		]);
		// les sons restés comme au départ ne partent pas ; une clé hors des règles de la base non plus
		expect(versLignes(progressionVide())).toEqual([]);
		expect(versLignes({ ...progressionVide(), lecons: { '0.1': J1.toISOString(), '100.1': J1.toISOString() } })).toEqual([]);
	});

	it('une porte notée avant le lot 2 cède devant celle du compte', () => {
		const ici = relire(JSON.stringify({ version: 1, porte: 'curios', sons: true, lecons: {}, defis: {} }));
		const { progression, aEnvoyer } = fusionnerProgression(ici, [ligne('porte', 'familha', J1)]);
		expect(progression.porte).toBe('familha');
		expect(aEnvoyer).toEqual([]);
	});

	it('un appareil sans compte rejoint un compte vide : tout part au compte', () => {
		const ici = avecLeconFinie(avecPorte(progressionVide(), 'arribat', J1), 1, 1, J1);
		const { progression, aEnvoyer } = fusionnerProgression(ici, []);
		expect(progression.lecons).toEqual(ici.lecons);
		expect(progression.porte).toBe('arribat');
		expect(aEnvoyer.map((l) => l.clau)).toEqual(['porte', 'lecon:1.1', 'jours:2026-12']);
	});

	it('deux appareils : les leçons s’additionnent, la porte la plus récente gagne', () => {
		const ici = avecLeconFinie(avecPorte(progressionVide(), 'pais', J2), 1, 3, J2);
		const compte = [ligne('porte', 'parli', J1), ligne('lecon:1.1', J1.toISOString(), J1), ligne('lecon:1.2', J1.toISOString(), J1), ligne('sons', false, J1)];
		const { progression, aEnvoyer } = fusionnerProgression(ici, compte);
		expect(Object.keys(progression.lecons).sort()).toEqual(['1.1', '1.2', '1.3']);
		expect(progression.porte).toBe('pais');
		expect(progression.sons).toBe(false);
		expect(aEnvoyer.map((l) => l.clau).sort()).toEqual(['jours:2026-12', 'lecon:1.3', 'porte']);
	});

	it('à égalité, rien ne repart : le compte a déjà la ligne', () => {
		const ici = avecLeconFinie(progressionVide(), 1, 1, J1);
		const { aEnvoyer } = fusionnerProgression(ici, [ligne('lecon:1.1', J1.toISOString(), J1), ligne('jours:2026-12', 16, J1)]);
		expect(aEnvoyer).toEqual([]);
		// le compte n'a pas encore les jours : seuls les jours partent, pas la leçon
		expect(fusionnerProgression(ici, [ligne('lecon:1.1', J1.toISOString(), J1)]).aEnvoyer.map((l) => l.clau)).toEqual(['jours:2026-12']);
	});

	it('les lignes abîmées du compte sont ignorées une à une', () => {
		const compte = [
			ligne('porte', 'inconnue', J1),
			ligne('sons', 'oui', J1),
			ligne('lecon:1.1', 'pas une date', J1),
			ligne('lecon:x', J1.toISOString(), J1),
			ligne('defi:1', { niveau: 'mot', etat: 'gagne', date: J1.toISOString() }, J1),
			{ clau: 'lecon:1.2', valor: J1.toISOString(), maj: 'jamais' },
			null,
			ligne('lecon:1.3', J1.toISOString(), J1)
		];
		const { progression } = fusionnerProgression(progressionVide(), compte);
		expect(progression.porte).toBeNull();
		expect(progression.sons).toBe(true);
		expect(Object.keys(progression.lecons)).toEqual(['1.3']);
		expect(progression.defis).toEqual({});
		expect(fusionnerProgression(progressionVide(), null).progression).toEqual(progressionVide());
	});

	it('dates : seulement le format ISO, entre 2020 et 2100 (la base refuserait le reste)', () => {
		const t = JSON.stringify({ version: 1, porte: null, sons: true, lecons: { '1.1': '1', '1.2': 'Dec 5 2026', '1.3': '1999-12-05T08:00:00Z', '1.4': '2026-12-05T08:00:00Z' }, defis: {} });
		expect(Object.keys(relire(t).lecons)).toEqual(['1.4']);
		const d = JSON.stringify({ version: 1, lecons: {}, defis: { 1: { niveau: 'Expression', etat: 'passe', date: '2026-12-05T08:00:00Z' }, 2: { niveau: 'mot', etat: 'passe', date: '2026-12-05T08:00:00Z' } } });
		expect(Object.keys(relire(d).defis)).toEqual(['2']);
	});

	it('en lignes, les dates partent au format ISO complet', () => {
		const p = { ...progressionVide(), lecons: { '1.1': '2026-12-05T08:00:00Z' } };
		expect(versLignes(p)).toEqual([{ clau: 'lecon:1.1', valor: '2026-12-05T08:00:00.000Z', maj: '2026-12-05T08:00:00.000Z' }]);
	});

	it('une date du compte dans le futur (horloge mal réglée) est ramenée à maintenant', () => {
		const futur = [ligne('porte', 'parli', new Date('2099-01-01T00:00:00Z'))];
		// la porte de l'appareil, plus ancienne que maintenant : le compte garde la main
		expect(fusionnerProgression(avecPorte(progressionVide(), 'pais', J1), futur, J2).progression.porte).toBe('parli');
		// la date de 2099 ne s'installe pas sur l'appareil : le geste suivant passera devant
		const { progression } = fusionnerProgression(progressionVide(), futur, J2);
		expect(progression.majs.porte).toBe(J2.toISOString());
		const geste = avecPorte(progression, 'pais', new Date(J2.getTime() + 60000));
		expect(lignesChangees(progression, geste)).toEqual([{ clau: 'porte', valor: 'pais', maj: new Date(J2.getTime() + 60000).toISOString() }]);
	});

	it('après un geste, seule la ligne touchée part au compte (et le mois du jour d’étude)', () => {
		const avant = avecLeconFinie(avecPorte(progressionVide(), 'parli', J1), 1, 1, J1);
		expect(lignesChangees(avant, avecLeconFinie(avant, 1, 2, J2)).map((l) => l.clau)).toEqual(['lecon:1.2', 'jours:2026-12']);
		expect(lignesChangees(avant, avecSons(avant, false, J2)).map((l) => l.clau)).toEqual(['sons']);
		expect(lignesChangees(avant, avant)).toEqual([]);
	});
});

describe('le carnet du jour : dates et phrases', () => {
	const midi = new Date(2026, 11, 5, 12, 0, 0);

	it('compte les jours du calendrier local', () => {
		expect(ecartJours(new Date(2026, 11, 5, 23, 59), new Date(2026, 11, 5, 0, 1))).toBe(0);
		expect(ecartJours(new Date(2026, 11, 6, 0, 1), new Date(2026, 11, 5, 23, 59))).toBe(1);
		expect(ecartJours(new Date(2026, 11, 14, 8), midi)).toBe(9);
	});

	it('dit quand une phrase reviendra', () => {
		expect(libelleRetour(new Date(2026, 11, 6, 9).toISOString(), midi)).toBe('demain');
		expect(libelleRetour(new Date(2026, 11, 14, 9).toISOString(), midi)).toBe('dans 9 jours');
		expect(libelleRetour(new Date(2026, 11, 5, 9).toISOString(), midi)).toBe('à revoir aujourd’hui');
		expect(libelleRetour(new Date(2026, 11, 5, 18).toISOString(), midi)).toBe('plus tard aujourd’hui');
		expect(libelleRetour(new Date(2026, 11, 1, 9).toISOString(), midi)).toBe('à revoir aujourd’hui');
	});

	it('dit quand une phrase a été vue', () => {
		expect(libelleVue(new Date(2026, 11, 5, 8).toISOString(), midi)).toBe('vue aujourd’hui');
		expect(libelleVue(new Date(2026, 11, 4, 20).toISOString(), midi)).toBe('vue hier');
		expect(libelleVue(new Date(2026, 11, 1, 8).toISOString(), midi)).toBe('vue il y a 4 jours');
		expect(libelleVue(null, midi)).toBe('pas encore revue');
	});

	it('un carnet vide n’a rien à revoir ni à faire revenir', () => {
		expect(phrasesDuCarnet(carnetVide(), midi)).toEqual({ aRevoir: [], reviendront: [] });
	});

	it('seules les phrases « camin/… » entrent ; une phrase réussie reviendra, elle n’est pas à revoir', () => {
		const c = carnetVide();
		noter(c, ['camin/adieu', 'camin/merce', 'bonjorn'], 'reconnais', true, midi);
		const r = phrasesDuCarnet(c, midi);
		expect(r.aRevoir).toEqual([]);
		expect(r.reviendront.map((x) => x.id).sort()).toEqual(['adieu', 'merce']);
		for (const x of r.reviendront) {
			expect(x.due).toBeTruthy();
			expect(x.derniere).toBeTruthy();
		}
	});

	it('plus tard, la phrase est à revoir ; les plus en retard d’abord', () => {
		const c = carnetVide();
		noter(c, ['camin/adieu'], 'reconnais', true, midi);
		noter(c, ['camin/merce'], 'reconnais', false, midi);
		const dans30 = new Date(2027, 0, 5, 12);
		const r = phrasesDuCarnet(c, dans30);
		expect(r.aRevoir.map((x) => x.id).sort()).toEqual(['adieu', 'merce']);
		expect(r.reviendront).toEqual([]);
		expect(new Date(r.aRevoir[0].due) <= new Date(r.aRevoir[1].due)).toBe(true);
	});

	it('une phrase échouée revient avant une phrase réussie', () => {
		const c = carnetVide();
		noter(c, ['camin/adieu'], 'reconnais', true, midi);
		noter(c, ['camin/merce'], 'reconnais', false, midi);
		const r = phrasesDuCarnet(c, midi);
		const tout = [...r.aRevoir, ...r.reviendront];
		expect(tout.find((x) => x.id === 'merce').due <= tout.find((x) => x.id === 'adieu').due).toBe(true);
	});
});

describe('retrouver une phrase par son identifiant', () => {
	it('phraseDe rend la phrase et son unité ; une inconnue donne null', () => {
		expect(phraseDe('merce')).toMatchObject({ id: 'merce', oc: 'Mercé', fr: 'Merci', unitat: 1 });
		expect(phraseDe('toString')).toBeNull();
		expect(phraseDe('inconnue')).toBeNull();
	});

	it('explicationDe rend les lignes et les livres ; chaque phrase a la sienne', () => {
		for (const id of BILAN) expect(explicationDe(id)?.lignes.length, id).toBeGreaterThan(0);
		const e = explicationDe('adieu');
		expect(e.libres.insolit).toBeTruthy();
		expect(explicationDe('hasOwnProperty')).toBeNull();
	});

	it('chaque marche du défi renvoie à une phrase qui existe', () => {
		for (const m of DEFI.marches) expect(phraseDe(m.frasa), m.id).not.toBeNull();
	});
});
