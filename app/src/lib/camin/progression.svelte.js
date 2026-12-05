// L'état vivant du nouveau parcours : la progression gardée sur l'appareil
// (clé « lo-ligam-camin », format dans progression.js), lue dans le
// navigateur, jamais au rendu serveur, et robuste à un JSON abîmé ou à une
// mémoire du navigateur indisponible (navigation privée) : le parcours marche
// alors le temps de la page.
// Lot 2 (2026-12-05) : avec un compte, elle est aussi gardée dans le compte
// (table camin_progression, supabase/supabase-camin.sql), comme le carnet de
// révision (lib/carnet/carnet.svelte.js), avec les mêmes règles : à la
// connexion, l'appareil et le compte se rejoignent (rien ne se perd) ; à la
// déconnexion, l'appareil repart d'une progression vide (un autre élève peut
// s'en servir), la sienne reste à l'abri dans le compte ; une progression déjà
// rattachée à un autre compte ne se mélange pas. Sans réseau, rien ne bloque :
// le compte rattrape à la visite suivante.
import { browser } from '$app/env';
import { get } from 'svelte/store';
import { supabase } from '#lib/supabaseClient.js';
import { session, authReady } from '#lib/authStore.js';
import { CLE, progressionVide, relire, avecPorte, avecLeconFinie, avecDefi, avecSons, avecJour, fusionnerProgression, lignesChangees, unirAvecCompte } from './progression.js';
import { surNotation } from '#lib/carnet/carnet.svelte.js';
import { consoliderJours } from './serie.js';

const TABLE = 'camin_progression';
// au-delà, on décide avec ce que sait l'appareil (le compte rattrapera)
const ATTENTE_MAX = 4000;

export const progression = $state(progressionVide());
/** « pret » passe à vrai une fois la mémoire de l'appareil lue et, pour un compte, le compte rejoint (ou l'attente passée). */
export const lecture = $state({ pret: false });

function lire() {
	try {
		return relire(localStorage.getItem(CLE));
	} catch {
		return progressionVide();
	}
}

function ecrire() {
	try {
		localStorage.setItem(CLE, JSON.stringify($state.snapshot(progression)));
	} catch {
		/* mémoire du navigateur indisponible : la progression vit le temps de la page */
	}
}

function remplacer(suite) {
	progression.porte = suite.porte;
	progression.sons = suite.sons;
	progression.lecons = suite.lecons;
	progression.defis = suite.defis;
	progression.majs = suite.majs;
	progression.jours = suite.jours ?? [];
	progression.proprietaire = suite.proprietaire;
}

async function envoyer(lignes, uid) {
	if (!lignes.length) return true;
	// les jours d'étude (un mois par ligne) partent à part : si la base ne les accepte pas
	// encore (migration supabase-camin-jours.sql pas appliquée), les leçons et les défis arrivent quand même
	const jours = lignes.filter((l) => l.clau.startsWith('jours:'));
	const autres = lignes.filter((l) => !l.clau.startsWith('jours:'));
	let tout = true;
	if (autres.length) {
		const { error } = await supabase.from(TABLE).upsert(autres.map((l) => ({ user_id: uid, ...l })));
		tout = !error;
	}
	if (jours.length) {
		try {
			// les jours se rejoignent par union : on lit ce que le compte a déjà pour ces mois,
			// sinon le mois de cet appareil seul effacerait les jours notés ailleurs
			const { data, error: lecture } = await supabase.from(TABLE).select('clau, valor').eq('user_id', uid).in('clau', jours.map((l) => l.clau));
			if (lecture) return false;
			const unies = unirAvecCompte(jours, data);
			const { error } = await supabase.from(TABLE).upsert(unies.map((l) => ({ user_id: uid, ...l })));
			tout = tout && !error;
		} catch {
			return false;
		}
	}
	return tout;
}

// Rattache la progression au compte connecté, ou la détache à la déconnexion.
async function synchroniser(s) {
	const uid = s?.user?.id ?? null;
	if (!uid) {
		if (progression.proprietaire) {
			remplacer(progressionVide());
			ecrire();
		}
		return;
	}
	// Rattachée tout de suite, avant même de joindre le compte (relecture de
	// Rodrigo, 05-12) : hors ligne, la déconnexion videra quand même l'appareil,
	// et la personne suivante ne récupérera pas cette progression dans son
	// compte. Rattachée à un autre compte : on ne mélange pas, on repart de vide.
	if (progression.proprietaire !== uid) {
		if (progression.proprietaire) remplacer(progressionVide());
		progression.proprietaire = uid;
		ecrire();
	}
	try {
		const { data, error } = await supabase.from(TABLE).select('clau, valor, maj');
		if (error) return;
		// lue après la réponse : une leçon finie pendant l'attente n'est pas perdue
		const { progression: jointe, aEnvoyer } = fusionnerProgression($state.snapshot(progression), data);
		remplacer({ ...jointe, proprietaire: uid });
		ecrire();
		// si l'envoi échoue, la prochaine synchronisation renverra ce qui manque
		await envoyer(aEnvoyer, uid);
	} catch {
		/* réseau ou table absente : la progression reste sur l'appareil */
	}
}

let demarrage = null;

/**
 * À appeler par les pages, une fois montées (plusieurs appels : un seul
 * démarrage). Renvoie une promesse tenue quand `lecture.pret` passe à vrai :
 * la page du chemin l'attend avant d'envoyer une première visite à l'accueil
 * (sur un nouvel appareil, la progression du compte n'est pas encore là).
 */
export function demarrerProgression() {
	if (!browser) return Promise.resolve();
	if (demarrage) return demarrage;
	remplacer(lire());
	// chaque exercice noté au carnet de révision compte comme un jour d'étude (voir serie.js)
	surNotation(noterJour);
	demarrage = new Promise((tenir) => {
		const pret = () => {
			lecture.pret = true;
			tenir();
		};
		const minuterie = setTimeout(pret, ATTENTE_MAX);
		// une synchronisation à la fois, dans l'ordre des changements de session
		let file = Promise.resolve();
		const suivre = () =>
			session.subscribe((s) => {
				file = file.then(() => synchroniser(s));
				file.then(() => {
					clearTimeout(minuterie);
					pret();
				});
			});
		if (get(authReady)) suivre();
		else {
			const arreter = authReady.subscribe((ok) => {
				if (ok) {
					queueMicrotask(() => arreter());
					suivre();
				}
			});
		}
	});
	return demarrage;
}

// Un geste de l'élève : noté sur l'appareil, puis envoyé au compte s'il y est rattaché.
function appliquer(suite) {
	const avant = $state.snapshot(progression);
	remplacer(suite);
	ecrire();
	const uid = get(session)?.user?.id;
	if (uid && progression.proprietaire === uid) {
		envoyer(lignesChangees(avant, suite), uid).catch(() => {
			/* pas grave : la prochaine synchronisation renverra la ligne */
		});
	}
}

export const choisirPorte = (porte) => appliquer(avecPorte($state.snapshot(progression), porte));
export const terminerLecon = (unitat, lecon) => appliquer(avecLeconFinie($state.snapshot(progression), unitat, lecon));
export const noterDefi = (unitat, niveau, etat) => appliquer(avecDefi($state.snapshot(progression), unitat, niveau, etat));
export const reglerSons = (actif) => appliquer(avecSons($state.snapshot(progression), actif));

// Les jours d'étude (cumul et série douce, serie.js) vont au compte, un mois par
// ligne « jours:2026-12 » (supabase-camin-jours.sql) ; `appliquer` les envoie comme le reste.
/** Aujourd'hui compte comme un jour d'étude (une phrase vient d'être jugée, par exemple). */
export function noterJour() {
	const avant = $state.snapshot(progression);
	const suite = avecJour(avant);
	if (suite !== avant) appliquer(suite);
}
/** Fixe les jours d'étude que disent déjà les dates du carnet : ils ne se perdent plus quand une carte est revue. */
export function fixerJours(carnet) {
	const avant = $state.snapshot(progression);
	const suite = consoliderJours(avant, $state.snapshot(carnet));
	if (suite !== avant) appliquer(suite);
}
