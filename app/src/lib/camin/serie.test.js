import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { carnetVide, noter } from '#lib/carnet/regles.js';
import { progressionVide, relire, avecJour, avecLeconFinie, avecDefi, fusionnerProgression, versLignes, jourBienForme, JOURS_MAX, joursDuMasque, lignesJours, masqueDuMois, unirAvecCompte } from './progression.js';
import { REPOS_PAR_SEMAINE, bilanDouceur, consoliderJours, joursEtude, serieDouce } from './serie.js';

// Des dates en heure locale (sans « Z ») : les règles comptent en jours locaux, comme le carnet.
// Décembre 2026 : lundi 7, mardi 8, mercredi 9, jeudi 10, vendredi 11 ; la semaine d'avant va du lundi 30 novembre au dimanche 6 décembre.
const le = (jour, heure = '10:00:00') => new Date(`${jour}T${heure}`);

describe('la série douce : jours de suite, repos offerts', () => {
	it('sans jour d’étude, pas de série', () => {
		expect(serieDouce([], le('2026-12-09'))).toBe(0);
		expect(serieDouce(undefined, le('2026-12-09'))).toBe(0);
	});
	it('compte les jours d’étude de suite, aujourd’hui compris', () => {
		expect(serieDouce(['2026-12-07', '2026-12-08', '2026-12-09'], le('2026-12-09'))).toBe(3);
		expect(serieDouce(['2026-12-09'], le('2026-12-09'))).toBe(1);
	});
	it('aujourd’hui, tant que la journée n’est pas faite, n’est pas un jour manqué', () => {
		expect(serieDouce(['2026-12-07', '2026-12-08'], le('2026-12-09', '08:00:00'))).toBe(2);
		expect(serieDouce(['2026-12-07', '2026-12-08'], le('2026-12-09', '23:30:00'))).toBe(2);
	});
	it('deux repos offerts par semaine : la série continue', () => {
		expect(REPOS_PAR_SEMAINE).toBe(2);
		// vendredi 4 étudié, samedi 5 et dimanche 6 de repos, puis lundi, mardi, mercredi
		const jours = ['2026-12-04', '2026-12-07', '2026-12-08', '2026-12-09'];
		expect(serieDouce(jours, le('2026-12-09'))).toBe(4);
		// et si aujourd'hui n'est pas encore fait
		expect(serieDouce(jours.slice(0, 3), le('2026-12-09'))).toBe(3);
	});
	it('le troisième jour sans étude dans la même semaine arrête la série', () => {
		// jeudi 3 étudié, vendredi 4, samedi 5, dimanche 6 sans étude : trois repos dans la semaine du 30 novembre
		const jours = ['2026-12-03', '2026-12-07', '2026-12-08', '2026-12-09'];
		expect(serieDouce(jours, le('2026-12-09'))).toBe(3);
	});
	it('une longue absence : plus de série, rien d’autre', () => {
		// dernier jour d'étude le lundi 7, on est vendredi 11 : jeudi, mercredi, mardi sont trois repos dans la même semaine
		expect(serieDouce(['2026-12-07'], le('2026-12-11'))).toBe(0);
		// deux jours d'absence seulement : la série tient
		expect(serieDouce(['2026-12-07', '2026-12-08'], le('2026-12-11'))).toBe(2);
		expect(serieDouce(['2026-11-01'], le('2026-12-09'))).toBe(0);
	});
	it('les repos se comptent par semaine, du lundi au dimanche, pas sur sept jours glissants', () => {
		// dimanche 6 (repos), lundi 7 étudié, mardi 8 (repos), mercredi 9 (repos) : la semaine du 7 a deux repos, la série tient
		expect(serieDouce(['2026-12-05', '2026-12-07'], le('2026-12-10'))).toBe(2);
		// vendredi 11 : mardi 8, mercredi 9, jeudi 10 sont trois repos de la même semaine
		expect(serieDouce(['2026-12-05', '2026-12-07'], le('2026-12-11'))).toBe(0);
	});
	it('ne dépend pas de l’heure à laquelle on regarde', () => {
		const jours = ['2026-12-08', '2026-12-09'];
		for (const h of ['00:00:01', '12:00:00', '23:59:59']) expect(serieDouce(jours, le('2026-12-09', h))).toBe(2);
	});
});

describe('les jours d’étude : notés au geste, plus ceux que disent les dates gardées', () => {
	it('une leçon finie et un défi notent le jour', () => {
		const p = avecLeconFinie(progressionVide(), 1, 1, le('2026-12-07'));
		expect(p.jours).toEqual(['2026-12-07']);
		expect(avecDefi(p, 1, 'mot', 'tente', le('2026-12-08')).jours).toEqual(['2026-12-07', '2026-12-08']);
	});
	it('un jour déjà noté ne change rien (même objet, sans doublon)', () => {
		const p = avecJour(progressionVide(), le('2026-12-07'));
		expect(avecJour(p, le('2026-12-07', '23:00:00'))).toBe(p);
	});
	it('les dates des leçons, des défis et des dernières révisions disent des jours', () => {
		const carnet = carnetVide();
		noter(carnet, ['camin/1.1.1'], 'reconnais', true, le('2026-12-04'));
		const p = { ...progressionVide(), lecons: { '1.1': le('2026-12-05').toISOString() }, defis: { 1: { niveau: 'mot', etat: 'passe', date: le('2026-12-06').toISOString() } } };
		expect(joursEtude(p, carnet, le('2026-12-10'))).toEqual(['2026-12-04', '2026-12-05', '2026-12-06']);
	});
	it('fixés dans la progression, les jours ne se perdent plus quand une carte est revue', () => {
		const carnet = carnetVide();
		noter(carnet, ['camin/1.1.1'], 'reconnais', true, le('2026-12-04'));
		const fixee = consoliderJours(progressionVide(), carnet, le('2026-12-05'));
		expect(fixee.jours).toEqual(['2026-12-04']);
		// la carte est revue plus tard : sa dernière révision change de jour
		noter(carnet, ['camin/1.1.1'], 'reconnais', true, le('2026-12-09'));
		expect(joursEtude(fixee, carnet, le('2026-12-10'))).toEqual(['2026-12-04', '2026-12-09']);
		expect(joursEtude(fixee, carnet, le('2026-12-10')).length).toBeGreaterThanOrEqual(fixee.jours.length);
	});
	it('consolider ne change rien quand tout y est déjà (même objet)', () => {
		const carnet = carnetVide();
		noter(carnet, ['camin/1.1.1'], 'reconnais', true, le('2026-12-04'));
		const fixee = consoliderJours(progressionVide(), carnet);
		expect(consoliderJours(fixee, carnet)).toBe(fixee);
		expect(consoliderJours(progressionVide(), carnetVide())).toEqual(progressionVide());
	});
	it('la liste est bornée, sans doublon, et ce qui est mal formé est ignoré', () => {
		expect(jourBienForme('2026-12-05')).toBe(true);
		for (const j of ['2026-02-31', '2026-13-01', '2019-12-05', '2100-01-01', '26-12-05', 'demain', 5, null]) expect(jourBienForme(j), String(j)).toBe(false);
		const p = relire(JSON.stringify({ ...progressionVide(), jours: ['2026-12-09', '2026-12-07', '2026-12-07', '2026-02-31', 'abc', 5] }));
		expect(p.jours).toEqual(['2026-12-07', '2026-12-09']);
		const trop = Array.from({ length: JOURS_MAX + 50 }, (_, i) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10)).filter((j) => j < '2100');
		expect(relire(JSON.stringify({ ...progressionVide(), jours: trop })).jours.length).toBeLessThanOrEqual(JOURS_MAX);
	});
	it('une leçon refaite ou un défi retenté écrasent leur date : le jour de l’ancienne reste noté', () => {
		const p1 = avecLeconFinie(progressionVide(), 1, 1, le('2026-12-01'));
		const p2 = avecLeconFinie(p1, 1, 1, le('2026-12-04'));
		expect(p2.lecons['1.1']).toBe(le('2026-12-04').toISOString());
		expect(p2.jours).toEqual(['2026-12-01', '2026-12-04']);
		const d2 = avecDefi(avecDefi(progressionVide(), 1, 'mot', 'tente', le('2026-12-02')), 1, 'mot', 'passe', le('2026-12-05'));
		expect(d2.jours).toEqual(['2026-12-02', '2026-12-05']);
	});
	it('un jour après aujourd’hui (horloge en avance) ne compte pas et ne cache pas une absence', () => {
		const p = { ...progressionVide(), jours: ['2026-12-07', '2027-03-01'] };
		expect(joursEtude(p, carnetVide(), le('2026-12-20'))).toEqual(['2026-12-07']);
		expect(bilanDouceur(p, carnetVide(), le('2026-12-20'))).toMatchObject({ jours: 1, absence: 13 });
		// fixé dans la progression, le faux jour s'en va
		expect(consoliderJours(p, carnetVide(), le('2026-12-20')).jours).toEqual(['2026-12-07']);
	});
	it('une progression d’avant le cumul se relit sans jours', () => {
		const ancienne = { version: 1, porte: 'parli', sons: true, lecons: {}, defis: {}, majs: {}, proprietaire: null };
		expect(relire(JSON.stringify(ancienne)).jours).toEqual([]);
	});
});

describe('les jours d’étude au compte : un mois par ligne, rejoints par union', () => {
	const UID = '0b9e4f7a-1c2d-4e5f-8a9b-0c1d2e3f4a5b';
	const MAJ = '2026-12-10T08:00:00+00:00';
	const ligne = (clau, valor, maj = MAJ) => ({ clau, valor, maj });
	const avec = (...jours) => jours.reduce((p, j) => avecJour(p, le(j)), progressionVide());

	it('les bits : un jour par bit, le 31 est le dernier (2^31 - 1 au plus)', () => {
		expect(masqueDuMois(['2026-12-05'], '2026-12')).toBe(16);
		expect(masqueDuMois(['2026-12-01', '2026-12-05'], '2026-12')).toBe(17);
		expect(masqueDuMois(['2026-12-31'], '2026-12')).toBe(1073741824);
		const tous = Array.from({ length: 31 }, (_, i) => `2026-12-${String(i + 1).padStart(2, '0')}`);
		expect(masqueDuMois(tous, '2026-12')).toBe(2147483647);
		expect(joursDuMasque('2026-12', 2147483647)).toEqual(tous);
		// les jours d'un autre mois ou mal formés ne comptent pas
		expect(masqueDuMois(['2026-11-30', '2026-12-32', 'abc'], '2026-12')).toBe(0);
	});
	it('aller et retour : chaque jour de chaque mois se retrouve', () => {
		for (const mois of ['2026-02', '2026-12', '2027-01']) {
			for (let d = 1; d <= 28; d++) {
				const jour = `${mois}-${String(d).padStart(2, '0')}`;
				expect(joursDuMasque(mois, masqueDuMois([jour], mois)), jour).toEqual([jour]);
			}
		}
		// un « 30 février » n'existe pas : le bit ne donne aucun jour
		expect(joursDuMasque('2026-02', 1 << 29)).toEqual([]);
	});
	it('une ligne par mois qui a un jour, avec un nombre entier et une date qu’accepte la base', () => {
		expect(lignesJours(['2026-12-05', '2026-12-07', '2027-01-31'])).toEqual([
			{ clau: 'jours:2026-12', valor: 80, maj: '2026-12-07T12:00:00.000Z' },
			{ clau: 'jours:2027-01', valor: 1073741824, maj: '2027-01-31T12:00:00.000Z' }
		]);
		expect(lignesJours([])).toEqual([]);
		expect(lignesJours(['abc', '2026-02-31'])).toEqual([]);
		const l = versLignes(avec('2026-12-05'));
		expect(l.map((x) => x.clau)).toEqual(['jours:2026-12']);
	});
	// Les fichiers SQL sont hors de app/ : absents de l'image Docker du déploiement (contexte ./app), où seul le reste des essais tourne.
	const SQL_JOURS = resolve(process.cwd(), '../supabase/supabase-camin-jours.sql');
	it.skipIf(!existsSync(SQL_JOURS))('les lignes respectent exactement la règle de la base (supabase-camin-jours.sql)', () => {
		const sql = readFileSync(SQL_JOURS, 'utf8');
		const regle = new RegExp(sql.match(/clau ~ '([^']+)'/)[1]);
		const base = readFileSync(resolve(process.cwd(), '../supabase/supabase-camin.sql'), 'utf8');
		expect(new RegExp(base.match(/clau ~ '([^']+)'/)[1]).source).toBe(regle.source);
		for (const l of lignesJours(['2020-01-01', '2026-12-05', '2099-12-31'])) {
			expect(regle.test(l.clau), l.clau).toBe(true);
			expect(Number.isInteger(l.valor) && l.valor >= 1 && l.valor <= 2147483647).toBe(true);
			expect(l.valor).toBeLessThanOrEqual(2147483647);
		}
		for (const mauvaise of ['jours:2026-13', 'jours:2026-00', 'jours:1999-12', 'jours:2100-01', 'jours:2026-12;x', 'jours:26-12']) expect(regle.test(mauvaise), mauvaise).toBe(false);
		// les anciennes clés restent permises
		for (const bonne of ['porte', 'sons', 'lecon:1.1', 'lecon:49.20', 'defi:49']) expect(regle.test(bonne), bonne).toBe(true);
		// et une seule instruction : la table n'est jamais sans contrôle
		expect(sql.match(/^alter table/gim)).toHaveLength(1);
	});
	it('le compte rend les jours : après une déconnexion, ou sur un autre appareil, le cumul revient', () => {
		const avantDeconnexion = avec('2026-12-03', '2026-12-04', '2026-12-05');
		const lignes = versLignes(avantDeconnexion).map((l) => ({ ...l, maj: MAJ }));
		// l'appareil repart de vide (déconnexion, autre appareil) : le compte rend les trois jours
		const { progression, aEnvoyer } = fusionnerProgression(progressionVide(), lignes);
		expect(progression.jours).toEqual(['2026-12-03', '2026-12-04', '2026-12-05']);
		expect(aEnvoyer).toEqual([]);
		expect(bilanDouceur(progression, carnetVide(), le('2026-12-05', '20:00:00'))).toMatchObject({ jours: 3, serie: 3 });
	});
	it('deux appareils : les jours s’additionnent par union, la date ne décide pas', () => {
		const ici = avec('2026-12-05', '2026-12-07');
		// le compte a le 1er et le 5 décembre (écrits PLUS TARD que les jours d'ici : une date récente n'efface rien)
		const { progression, aEnvoyer } = fusionnerProgression(ici, [ligne('jours:2026-12', 17, '2099-01-01T00:00:00+00:00')], le('2026-12-10'));
		expect(progression.jours).toEqual(['2026-12-01', '2026-12-05', '2026-12-07']);
		expect(aEnvoyer).toEqual([{ clau: 'jours:2026-12', valor: 81, maj: '2026-12-07T12:00:00.000Z' }]);
	});
	it('le compte a déjà tous les jours de l’appareil : rien ne repart', () => {
		const ici = avec('2026-12-05');
		const { progression, aEnvoyer } = fusionnerProgression(ici, [ligne('jours:2026-12', 49)], le('2026-12-10'));
		expect(aEnvoyer).toEqual([]);
		expect(progression.jours).toEqual(['2026-12-01', '2026-12-05', '2026-12-06']);
	});
	it('les dates que le compte vient de remplacer par de plus récentes gardent leur jour, et partent au compte', () => {
		const ici = avecLeconFinie(progressionVide(), 1, 1, le('2026-12-01'));
		const compte = [{ clau: 'lecon:1.1', valor: le('2026-12-04').toISOString(), maj: le('2026-12-04').toISOString() }];
		const { progression, aEnvoyer } = fusionnerProgression(ici, compte, le('2026-12-05'));
		expect(progression.jours).toContain('2026-12-01');
		expect(aEnvoyer.map((l) => l.clau)).toEqual(['jours:2026-12']);
	});
	it('les lignes de jours abîmées du compte sont ignorées', () => {
		const abimees = [
			ligne('jours:2026-13', 5),
			ligne('jours:2026-12', 0),
			ligne('jours:2026-12', 1.5),
			ligne('jours:2026-12', 2147483648),
			ligne('jours:2026-12', '17'),
			ligne('jours:2026-12', [17]),
			ligne('jours:1999-12', 5),
			ligne('jours:2026-12', 5, 'jamais')
		];
		expect(fusionnerProgression(progressionVide(), abimees).progression.jours).toEqual([]);
		expect(fusionnerProgression(progressionVide(), [ligne('jours:2026-12', 5)]).progression.jours).toEqual(['2026-12-01', '2026-12-03']);
	});
	it('un jour après aujourd’hui, venu du compte ou de l’appareil, n’entre pas dans la progression', () => {
		const compte = [ligne('jours:2099-12', 5), ligne('jours:2026-12', 17)];
		const { progression } = fusionnerProgression(avec('2026-12-05', '2027-03-01'), compte, le('2026-12-10'));
		expect(progression.jours).toEqual(['2026-12-01', '2026-12-05']);
	});
	it('avant d’envoyer un mois, on l’unit à celui du compte : un appareil en retard n’efface rien', () => {
		// cet appareil ne connaît que le 5 (16) ; le compte a déjà le 1er et le 6 (33) : on envoie leur union (49)
		const [l] = unirAvecCompte([{ clau: 'jours:2026-12', valor: 16, maj: '2026-12-05T12:00:00.000Z' }], [{ clau: 'jours:2026-12', valor: 33 }]);
		expect(l.valor).toBe(49);
		expect(l.maj).toBe('2026-12-06T12:00:00.000Z');
		// un mois que le compte n'a pas, ou une réponse abîmée : le mois de l'appareil part tel quel
		expect(unirAvecCompte([{ clau: 'jours:2026-12', valor: 16, maj: '2026-12-05T12:00:00.000Z' }], [])[0].valor).toBe(16);
		expect(unirAvecCompte([{ clau: 'jours:2026-12', valor: 16, maj: '2026-12-05T12:00:00.000Z' }], [{ clau: 'jours:2026-12', valor: 'x' }, null])[0].valor).toBe(16);
		// les autres lignes ne bougent pas
		const lecon = { clau: 'lecon:1.1', valor: 'x', maj: MAJ };
		expect(unirAvecCompte([lecon], [])).toEqual([lecon]);
	});
	it('un jour étudié ne repart jamais en arrière : après chaque rencontre avec le compte, le cumul ne baisse pas', () => {
		let appareil = avec('2026-12-01', '2026-12-02');
		let compte = [];
		const unir = () => {
			const { progression, aEnvoyer } = fusionnerProgression(appareil, compte, le('2026-12-20'));
			for (const l of aEnvoyer) compte = [...compte.filter((c) => c.clau !== l.clau), { ...l, maj: MAJ }];
			return progression;
		};
		appareil = unir();
		expect(appareil.jours).toHaveLength(2);
		// une déconnexion vide l'appareil, le compte garde tout, la reconnexion rend tout
		appareil = progressionVide();
		appareil = unir();
		expect(appareil.jours).toEqual(['2026-12-01', '2026-12-02']);
		// un autre appareil note un jour ; celui-ci en note un autre ; ils se rejoignent
		const autre = fusionnerProgression(avecJour(progressionVide(), le('2026-12-09')), compte, le('2026-12-20'));
		for (const l of autre.aEnvoyer) compte = [...compte.filter((c) => c.clau !== l.clau), { ...l, maj: MAJ }];
		appareil = unir();
		expect(appareil.jours).toEqual(['2026-12-01', '2026-12-02', '2026-12-09']);
	});
});

describe('le bilan du carnet du jour : des chiffres qui ne font que monter', () => {
	const carnet = () => {
		const c = carnetVide();
		noter(c, ['camin/1.1.1'], 'reconnais', true, le('2026-12-07'));
		noter(c, ['camin/1.1.2'], 'reconnais', false, le('2026-12-08'));
		return c;
	};
	it('compte les jours, les phrases du carnet et la série', () => {
		const b = bilanDouceur(progressionVide(), carnet(), le('2026-12-08', '20:00:00'));
		expect(b).toMatchObject({ jours: 2, phrases: 2, serie: 2, absence: 0 });
	});
	it('une série d’un jour seul ne s’affiche pas', () => {
		const c = carnetVide();
		noter(c, ['camin/1.1.1'], 'reconnais', true, le('2026-12-08'));
		expect(bilanDouceur(progressionVide(), c, le('2026-12-08'))).toMatchObject({ jours: 1, serie: 0 });
	});
	it('après une série cassée, rien ne dit qu’elle s’est arrêtée : le cumul reste, la série s’efface', () => {
		const avant = bilanDouceur(progressionVide(), carnet(), le('2026-12-08'));
		const apres = bilanDouceur(progressionVide(), carnet(), le('2026-12-30'));
		expect(avant.serie).toBe(2);
		expect(apres).toMatchObject({ jours: 2, phrases: 2, serie: 0 });
		expect(Object.keys(apres).sort()).toEqual(['absence', 'jours', 'phrases', 'serie']);
	});
	it('dit les jours d’absence, pour accueillir sans reproche', () => {
		expect(bilanDouceur(progressionVide(), carnet(), le('2026-12-08')).absence).toBe(0);
		expect(bilanDouceur(progressionVide(), carnet(), le('2026-12-09')).absence).toBe(1);
		expect(bilanDouceur(progressionVide(), carnet(), le('2026-12-20')).absence).toBe(12);
		expect(bilanDouceur(progressionVide(), carnetVide(), le('2026-12-20'))).toEqual({ jours: 0, phrases: 0, serie: 0, absence: 0 });
	});
	it('le cumul ne baisse jamais : plus on étudie, plus il monte, jour après jour', () => {
		const c = carnetVide();
		let p = progressionVide();
		let avant = { jours: 0, phrases: 0 };
		for (const jour of ['2026-12-01', '2026-12-02', '2026-12-05', '2026-12-20', '2027-01-15']) {
			noter(c, [`camin/1.1.${avant.phrases + 1}`], 'reconnais', jour !== '2026-12-05', le(jour));
			p = consoliderJours(avecJour(p, le(jour)), c, le(jour, '21:00:00'));
			const b = bilanDouceur(p, c, le(jour, '21:00:00'));
			expect(b.jours).toBeGreaterThanOrEqual(avant.jours);
			expect(b.phrases).toBeGreaterThanOrEqual(avant.phrases);
			avant = b;
		}
		expect(avant).toMatchObject({ jours: 5, phrases: 5 });
	});
});

describe('l’écran : que des gains', () => {
	const ecran = readFileSync(resolve(process.cwd(), 'src/lib/camin/Revision.svelte'), 'utf8');
	it('aucun mot qui culpabilise ni compte des erreurs', () => {
		for (const mot of [/perdu/i, /\bretard\b/i, /\braté/i, /\béchec/i, /\bvies?\b/i, /classement/i, /pourcentage/i])expect(ecran, String(mot)).not.toMatch(mot);
	});
	it('les phrases revues comptent les deux réponses, jamais les erreurs seules', () => {
		expect(ecran).toMatch(/Object\.keys\(jutjats\)\.length/);
		expect(ecran).not.toMatch(/=== 'tornar'\)\.length|filter\([^)]*tornar/);
	});
	it('chaque exercice noté au carnet note le jour : le parcours s’abonne à la notation', () => {
		const lire = (f) => readFileSync(resolve(process.cwd(), f), 'utf8');
		expect(lire('src/lib/carnet/carnet.svelte.js')).toMatch(/export function surNotation/);
		expect(lire('src/lib/carnet/carnet.svelte.js')).toMatch(/for \(const f of apresNotation\)/);
		expect(lire('src/lib/camin/progression.svelte.js')).toMatch(/surNotation\(noterJour\)/);
	});
	it('le bilan est une liste (un lecteur d’écran lit trois éléments, pas une seule phrase)', () => {
		expect(ecran).toMatch(/<ul class="ap-petit bilan"/);
		expect(ecran).not.toMatch(/<span><b>/);
	});
	it('la série n’est montrée que quand elle monte, et le texte d’absence reste un accueil', () => {
		expect(ecran).toMatch(/bilan\.serie > 0/);
		expect(ecran).toMatch(/Content de te revoir/);
	});
});
