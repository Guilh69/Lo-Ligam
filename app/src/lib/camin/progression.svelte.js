// L'état vivant du nouveau parcours (lot 1, 2026-12-05) : la progression gardée
// sur l'appareil seulement (clé « lo-ligam-camin », format dans progression.js),
// lue dans le navigateur, jamais au rendu serveur, et robuste à un JSON abîmé
// ou à une mémoire du navigateur indisponible (navigation privée) : le parcours
// marche alors le temps de la page. Elle rejoindra le compte au lot 2.
import { browser } from '$app/env';
import { CLE, progressionVide, relire, avecPorte, avecLeconFinie, avecDefi, avecSons } from './progression.js';

export const progression = $state(progressionVide());
/** « pret » passe à vrai une fois la mémoire de l'appareil lue (avant, on ne sait pas : ne rien décider). */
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
}

/** À appeler par les pages, une fois montées. */
export function demarrerProgression() {
	if (!browser) return;
	remplacer(lire());
	lecture.pret = true;
}

function appliquer(suite) {
	remplacer(suite);
	ecrire();
}

export const choisirPorte = (porte) => appliquer(avecPorte($state.snapshot(progression), porte));
export const terminerLecon = (unitat, lecon) => appliquer(avecLeconFinie($state.snapshot(progression), unitat, lecon));
export const noterDefi = (unitat, niveau, etat) => appliquer(avecDefi($state.snapshot(progression), unitat, niveau, etat));
export const reglerSons = (actif) => appliquer(avecSons($state.snapshot(progression), actif));
