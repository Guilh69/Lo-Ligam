// Le moteur sonore proposé (maquette « Réviser et jouer », 2026-12-05).
//
// Il remplace, s'il est adopté, les fonctions séparées de `lesson/sounds.js`
// par une seule voie :
// - UN contexte audio pour toute la page, créé au premier geste de la personne
//   (les navigateurs l'exigent) ;
// - UNE chaîne de sortie : réglage de volume, puis un compresseur qui évite la
//   saturation quand deux sons se chevauchent ;
// - UN seul tampon de bruit, fabriqué une fois (`playTick` en fabrique un
//   nouveau à chaque appel) ;
// - des réglages gardés (muet, volume, discret) qui valent pour tout le site ;
// - un équivalent visuel de chaque son (`dernier`) : le son n'est jamais le seul
//   porteur d'une information ;
// - sur iPhone, `navigator.audioSession.type = 'playback'` : sans lui, le
//   commutateur « silencieux » coupe tous les sons de la page.
// Aucun fichier à charger : tout est synthétisé (sobriété).
// Les règles pures (échelle, volume, quel son pour quel événement) sont dans
// `sons-regles.js`, testées à part ; ici, seulement ce qui touche au navigateur.
import { browser } from '$app/env';
import {
	DEGRES_DES_NOTES,
	REGLAGES_PAR_DEFAUT,
	degreDeSerie,
	frequenceDegre,
	gainDepuisVolume,
	relireReglages,
	sonPour
} from './sons-regles.js';

const CLE = 'lo-ligam-sons-essai';

/** Les réglages, réactifs : une page qui les lit se met à jour quand on les change. */
export const reglages = $state({ ...REGLAGES_PAR_DEFAUT });
/** Le dernier événement sonore (même quand le son est coupé) : sert à l'équivalent visuel. */
export const dernier = $state({ evenement: null, n: 0 });

let ctx = null;
let master = null;
let analyseur = null;
let bruit = null;
const tampon = new Float32Array(1024);

function creer() {
	const AC = window.AudioContext || window.webkitAudioContext;
	if (!AC) return false;
	ctx = new AC({ latencyHint: 'interactive' });
	master = ctx.createGain();
	const compresseur = ctx.createDynamicsCompressor();
	compresseur.threshold.value = -18;
	compresseur.knee.value = 24;
	compresseur.ratio.value = 4;
	compresseur.attack.value = 0.003;
	compresseur.release.value = 0.2;
	analyseur = ctx.createAnalyser();
	analyseur.fftSize = 1024;
	master.connect(compresseur);
	compresseur.connect(ctx.destination);
	compresseur.connect(analyseur);
	// deux secondes de bruit blanc, partagées par tous les sons et toutes les ambiances
	bruit = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
	const donnees = bruit.getChannelData(0);
	for (let i = 0; i < donnees.length; i += 1) donnees[i] = Math.random() * 2 - 1;
	volume();
	return true;
}

function volume() {
	if (!ctx) return;
	const g = gainDepuisVolume(reglages.volume) * (reglages.discret ? 0.55 : 1);
	master.gain.setTargetAtTime(g, ctx.currentTime, 0.02);
}

/**
 * À appeler dans un geste de la personne (clic, touche). Crée le contexte audio
 * au premier appel, le réveille s'il dort, et demande à iOS de ne pas couper le
 * son quand le commutateur « silencieux » est actif.
 */
export function debloquer() {
	if (!browser) return null;
	try {
		if (!ctx && !creer()) return null;
		if (ctx.state === 'suspended') ctx.resume();
		if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
		return ctx;
	} catch {
		return null; // Web Audio indisponible : tout continue sans son
	}
}

/** Relit les réglages gardés (à appeler une fois, côté navigateur). */
export function chargerReglages() {
	if (!browser) return;
	try {
		Object.assign(reglages, relireReglages(localStorage.getItem(CLE)));
	} catch {
		/* mémoire du navigateur indisponible : réglages par défaut */
	}
	volume();
}

// Les réglages se relisent tout seuls au premier son : un jeu monté seul respecte le « son coupé ».
let reglagesLus = false;
function assurerReglages() {
	if (reglagesLus || !browser) return;
	reglagesLus = true;
	chargerReglages();
}

/** Change un ou plusieurs réglages, les garde, les applique tout de suite. */
export function regler(partie) {
	Object.assign(reglages, partie);
	try {
		localStorage.setItem(CLE, JSON.stringify($state.snapshot(reglages)));
	} catch {
		/* pas grave */
	}
	volume();
	if (reglages.muet || reglages.volume <= 0) for (const nom of [...ambiances.keys()]) ambiance(nom, false);
}

// ── Les briques : un bruit filtré, un ton ─────────────────────────────────
const MIN = 0.0001;

function enveloppe(param, t, attaque, duree, pic) {
	param.setValueAtTime(MIN, t);
	param.exponentialRampToValueAtTime(pic, t + attaque);
	param.exponentialRampToValueAtTime(MIN, t + duree);
}

function bruitFiltre(c, sortie, t, { duree, type = 'bandpass', f0, f1 = f0, Q = 0.8, pic = 0.2, attaque = 0.01 }) {
	const source = c.createBufferSource();
	source.buffer = bruit;
	const filtre = c.createBiquadFilter();
	filtre.type = type;
	filtre.Q.value = Q;
	filtre.frequency.setValueAtTime(f0, t);
	if (f1 !== f0) filtre.frequency.exponentialRampToValueAtTime(f1, t + duree);
	const gain = c.createGain();
	enveloppe(gain.gain, t, attaque, duree, pic);
	source.connect(filtre).connect(gain).connect(sortie);
	source.start(t, Math.random() * 1.5);
	source.stop(t + duree + 0.03);
}

function ton(c, sortie, t, { f, f1 = f, type = 'sine', duree, pic, attaque = 0.008, filtre = 0 }) {
	const o = c.createOscillator();
	o.type = type;
	o.frequency.setValueAtTime(f, t);
	if (f1 !== f) o.frequency.exponentialRampToValueAtTime(f1, t + duree);
	const gain = c.createGain();
	enveloppe(gain.gain, t, attaque, duree, pic);
	o.connect(gain);
	let fin = gain;
	if (filtre) {
		const lp = c.createBiquadFilter();
		lp.type = 'lowpass';
		lp.frequency.value = filtre;
		gain.connect(lp);
		fin = lp;
	}
	fin.connect(sortie);
	o.start(t);
	o.stop(t + duree + 0.03);
}

// ── La palette : un son par geste ─────────────────────────────────────────
// Esprit : du papier, du bois, de la céramique, une cloche. Rien d'électronique,
// rien d'aigu qui agresse, jamais de buzzer. Chaque recette dure moins d'une seconde
// (sauf la cloche) et ne dépasse pas -12 dBFS avant le compresseur.
const RECETTES = {
	// choisir, toucher : un petit coup de bois
	bois(c, s, t) {
		ton(c, s, t, { f: 620, f1: 540, duree: 0.09, pic: 0.22, attaque: 0.002 });
		bruitFiltre(c, s, t, { duree: 0.03, f0: 2400, Q: 2, pic: 0.08, attaque: 0.002 });
	},
	// faire glisser une pièce : un frottement de papier
	papier(c, s, t) {
		bruitFiltre(c, s, t, { duree: 0.16, f0: 1400, f1: 3200, Q: 0.6, pic: 0.1, attaque: 0.04 });
	},
	// poser une pièce : un papier qui tombe à plat
	pose(c, s, t) {
		bruitFiltre(c, s, t, { duree: 0.07, type: 'lowpass', f0: 1800, f1: 300, Q: 0.5, pic: 0.22, attaque: 0.002 });
		ton(c, s, t, { f: 150, f1: 90, duree: 0.09, pic: 0.12, attaque: 0.002 });
	},
	// retourner une carte : un froissement, puis la pose
	retourner(c, s, t) {
		bruitFiltre(c, s, t, { duree: 0.12, f0: 900, f1: 3800, Q: 0.7, pic: 0.12, attaque: 0.03 });
		RECETTES.pose(c, s, t + 0.11);
	},
	// valider : un tintement de céramique, deux harmoniques qui ne sont pas des multiples
	ceramique(c, s, t) {
		ton(c, s, t, { f: 1320, duree: 0.45, pic: 0.12, attaque: 0.003 });
		ton(c, s, t, { f: 1320 * 2.76, duree: 0.18, pic: 0.05, attaque: 0.003 });
	},
	// une bonne réponse : la note de l'échelle (le degré monte à chaque bonne réponse d'affilée)
	nota(c, s, t, degre = 0) {
		ton(c, s, t, { f: frequenceDegre(degre), type: 'triangle', duree: 0.5, pic: 0.15, attaque: 0.012, filtre: 3200 });
	},
	// une faute : une note grave et courte, qui retombe un peu. Rien de punitif.
	faute(c, s, t) {
		ton(c, s, t, { f: 196, f1: 165, type: 'triangle', duree: 0.28, pic: 0.14, attaque: 0.01, filtre: 900 });
	},
	// une réussite : la cloche (sol 6 et son octave grave)
	cloche(c, s, t) {
		ton(c, s, t, { f: 1567.98, duree: 1.1, pic: 0.28, attaque: 0.02, filtre: 2600 });
		ton(c, s, t, { f: 783.99, duree: 1.0, pic: 0.08, attaque: 0.02, filtre: 2600 });
	},
	// un mot devient su : la cloche, puis trois petites notes qui se posent comme des feuilles
	acquis(c, s, t) {
		RECETTES.cloche(c, s, t);
		[2093, 2637, 3136].forEach((f, i) => ton(c, s, t + 0.09 * (i + 1), { f, duree: 0.4, pic: 0.05, attaque: 0.004 }));
	},
	// les quatre notes de la révision : quatre hauteurs, pour que chaque bouton ait sa voix
	'note-1'(c, s, t) {
		ton(c, s, t, { f: 220, f1: 196, type: 'triangle', duree: 0.3, pic: 0.14, attaque: 0.01, filtre: 900 });
	},
	'note-2'(c, s, t) {
		ton(c, s, t, { f: frequenceDegre(DEGRES_DES_NOTES[2], 261.63), type: 'triangle', duree: 0.3, pic: 0.14, attaque: 0.01, filtre: 2000 });
	},
	'note-3'(c, s, t) {
		ton(c, s, t, { f: frequenceDegre(DEGRES_DES_NOTES[3], 261.63), type: 'triangle', duree: 0.4, pic: 0.15, attaque: 0.01, filtre: 3000 });
	},
	'note-4'(c, s, t) {
		const f = frequenceDegre(DEGRES_DES_NOTES[4], 261.63);
		ton(c, s, t, { f, type: 'triangle', duree: 0.5, pic: 0.15, attaque: 0.01, filtre: 3400 });
		ton(c, s, t + 0.07, { f: f * 1.5, type: 'sine', duree: 0.5, pic: 0.07, attaque: 0.01 });
	},
	// le feu de l'ostal : quelques craquements au hasard
	braises(c, s, t) {
		for (let i = 0; i < 14; i += 1) {
			const d = 0.015 + Math.random() * 0.04;
			bruitFiltre(c, s, t + Math.random() * 1.3, {
				duree: d,
				f0: 900 + Math.random() * 2600,
				Q: 1.5,
				pic: 0.03 + Math.random() * 0.09,
				attaque: 0.002
			});
		}
	}
};

/** Joue un son de la palette par son nom, sans passer par un événement (pour l'atelier). */
export function jouerSon(nom, arg = 0) {
	assurerReglages();
	if (!RECETTES[nom] || reglages.muet || reglages.volume <= 0) return false;
	const c = debloquer();
	if (!c) return false;
	try {
		RECETTES[nom](c, master, c.currentTime + 0.005, arg);
		return true;
	} catch {
		return false;
	}
}

/**
 * Le point d'entrée des pages : un événement de l'interface. Joue son son si les
 * réglages le permettent, et note toujours l'événement dans `dernier`, pour que
 * l'écran puisse le montrer (pulsation) quand le son est coupé ou discret.
 * `arg` : le degré de l'échelle pour 'juste' (voir degreDeSerie).
 */
export function jouer(evenement, arg = 0) {
	assurerReglages();
	dernier.evenement = evenement;
	dernier.n += 1;
	const nom = sonPour(evenement, reglages);
	if (nom) jouerSon(nom, arg);
}

/** Une bonne réponse, la n-ième d'affilée. */
export const jouerSerie = (n) => jouer('juste', degreDeSerie(n));

// ── Les ambiances : un fond sonore discret, éteint par défaut ──────────────
const ambiances = new Map();
const NIVEAU = { cigales: 0.07, vent: 0.1, fontaine: 0.06 };

function boucleDeBruit(c) {
	const s = c.createBufferSource();
	s.buffer = bruit;
	s.loop = true;
	s.start(0, Math.random() * 1.5);
	return s;
}

function lfo(c, f, profondeur, cible) {
	const o = c.createOscillator();
	o.frequency.value = f;
	const g = c.createGain();
	g.gain.value = profondeur;
	o.connect(g).connect(cible);
	o.start();
	return o;
}

const CONSTRUCTEURS = {
	// trois cigales qui chantent, se taisent, reprennent : du bruit étroit autour de 4 kHz, haché
	cigales(c, sortie) {
		const arrets = [];
		for (let i = 0; i < 3; i += 1) {
			const src = boucleDeBruit(c);
			const f = c.createBiquadFilter();
			f.type = 'bandpass';
			f.frequency.value = 4100 + i * 380;
			f.Q.value = 9;
			const hache = c.createGain();
			hache.gain.value = 0.5;
			const phrase = c.createGain();
			phrase.gain.value = 0.6;
			src.connect(f).connect(hache).connect(phrase).connect(sortie);
			arrets.push(src, lfo(c, 36 + i * 4, 0.5, hache.gain), lfo(c, 0.13 + i * 0.05, 0.45, phrase.gain));
		}
		return () => arrets.forEach((n) => n.stop());
	},
	// du vent dans les feuilles : un souffle grave qui respire lentement
	vent(c, sortie) {
		const src = boucleDeBruit(c);
		const f = c.createBiquadFilter();
		f.type = 'lowpass';
		f.frequency.value = 420;
		const g = c.createGain();
		g.gain.value = 0.6;
		src.connect(f).connect(g).connect(sortie);
		const l1 = lfo(c, 0.08, 0.35, g.gain);
		const l2 = lfo(c, 0.05, 150, f.frequency);
		return () => [src, l1, l2].forEach((n) => n.stop());
	},
	// une fontaine : un bruit clair, qui clapote
	fontaine(c, sortie) {
		const src = boucleDeBruit(c);
		const h = c.createBiquadFilter();
		h.type = 'highpass';
		h.frequency.value = 2400;
		const b = c.createBiquadFilter();
		b.type = 'bandpass';
		b.frequency.value = 4800;
		b.Q.value = 0.5;
		const g = c.createGain();
		g.gain.value = 0.7;
		src.connect(h).connect(b).connect(g).connect(sortie);
		const l1 = lfo(c, 7, 0.18, g.gain);
		const l2 = lfo(c, 11.3, 0.12, g.gain);
		return () => [src, l1, l2].forEach((n) => n.stop());
	}
};

export const AMBIANCES = Object.keys(CONSTRUCTEURS);

/** Allume ou éteint une ambiance (fondu de deux secondes). Éteintes d'office si le son est coupé. */
export function ambiance(nom, actif) {
	if (!browser || !CONSTRUCTEURS[nom]) return;
	if (!actif) {
		const arreter = ambiances.get(nom);
		ambiances.delete(nom);
		arreter?.();
		return;
	}
	if (ambiances.has(nom) || reglages.muet || reglages.volume <= 0) return;
	const c = debloquer();
	if (!c) return;
	const sortie = c.createGain();
	sortie.gain.setValueAtTime(MIN, c.currentTime);
	sortie.gain.exponentialRampToValueAtTime(NIVEAU[nom], c.currentTime + 2);
	sortie.connect(master);
	const arretNoeuds = CONSTRUCTEURS[nom](c, sortie);
	ambiances.set(nom, () => {
		sortie.gain.cancelScheduledValues(c.currentTime);
		sortie.gain.setTargetAtTime(MIN, c.currentTime, 0.5);
		setTimeout(() => {
			try {
				arretNoeuds();
				sortie.disconnect();
			} catch {
				/* déjà arrêtée */
			}
		}, 2500);
	});
}

// ── La mesure et l'état : preuve que le son sort, et sur quoi il s'appuie ──
/** Le pic de la sortie à cet instant (0 à 1) : sert à l'afficheur et à la vérification. */
export function pic() {
	if (!analyseur) return 0;
	analyseur.getFloatTimeDomainData(tampon);
	let m = 0;
	for (let i = 0; i < tampon.length; i += 1) m = Math.max(m, Math.abs(tampon[i]));
	return m;
}

/** L'onde de sortie, pour la dessiner (1024 valeurs de -1 à 1) ; null tant que rien n'a été joué. */
export function onde() {
	if (!analyseur) return null;
	analyseur.getFloatTimeDomainData(tampon);
	return tampon;
}

/** Ce que ce navigateur sait faire, pour l'afficher honnêtement dans l'atelier. */
export function capacites() {
	if (!browser) return {};
	return {
		contexte: ctx ? ctx.state : 'pas encore créé',
		sessionAudio: 'audioSession' in navigator ? navigator.audioSession.type : null,
		vibration: typeof navigator.vibrate === 'function'
	};
}

/** Une vibration brève (Android, ordinateurs tactiles) ; iOS ne la permet pas. */
export function vibrer(ms = 12) {
	try {
		return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function' ? navigator.vibrate(ms) : false;
	} catch {
		return false;
	}
}
