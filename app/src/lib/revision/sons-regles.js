// Les règles du son (maquette « Réviser et jouer », 2026-12-05) : ce qui se
// décide sans toucher au navigateur, donc testable. Le moteur qui fabrique et
// joue les sons est dans `sons.svelte.js`.
//
// Principes proposés (voir le rapport, partie « Les sons ») :
// - un seul réglage de son pour tout le site (muet, volume, discret) ;
// - chaque événement a un son, et chaque son a un équivalent visuel : le son
//   n'est jamais le seul porteur d'une information ;
// - en mode « discret », seuls les événements qui comptent restent audibles ;
// - jamais de buzzer : une faute est une note grave et courte, pas une sanction.

/** La gamme pentatonique majeure, en demi-tons depuis la note de base. */
export const PENTATONIQUE = [0, 2, 4, 7, 9];

/**
 * La fréquence du degré d de l'échelle (0 = la note de base, 5 = l'octave au-dessus).
 * Base par défaut : sol 4 (392 Hz), comme `lesson/sounds.js`.
 */
export function frequenceDegre(degre, base = 392) {
	const d = Math.max(0, Math.floor(degre));
	const octave = Math.floor(d / PENTATONIQUE.length);
	const demiTons = PENTATONIQUE[d % PENTATONIQUE.length] + 12 * octave;
	return base * 2 ** (demiTons / 12);
}

/** La bonne réponse numéro n d'affilée donne le degré n - 1, plafonné : l'échelle monte puis se tient. */
export const degreDeSerie = (serie, max = 10) => Math.min(Math.max(Math.floor(serie) - 1, 0), max);

/** Le curseur de volume (0 à 1) devient un gain : une courbe en carré, plus fine aux faibles volumes. */
export function gainDepuisVolume(volume) {
	const v = Math.min(Math.max(Number(volume) || 0, 0), 1);
	return v * v;
}

export const REGLAGES_PAR_DEFAUT = Object.freeze({ muet: false, volume: 0.7, discret: false, visuel: true });

/** Relit des réglages gardés ; tout ce qui n'a pas la bonne forme redevient le réglage par défaut. */
export function relireReglages(texte) {
	try {
		const r = JSON.parse(texte);
		if (!r || typeof r !== 'object') return { ...REGLAGES_PAR_DEFAUT };
		return {
			muet: r.muet === true,
			volume: Number.isFinite(r.volume) ? Math.min(Math.max(r.volume, 0), 1) : REGLAGES_PAR_DEFAUT.volume,
			discret: r.discret === true,
			visuel: r.visuel !== false
		};
	} catch {
		return { ...REGLAGES_PAR_DEFAUT };
	}
}

/**
 * Les événements de l'interface et le son de chacun. Les noms sont ceux de
 * l'atelier : papier (une pièce glisse), pose (une pièce se pose), bois (un
 * choix), ceramique (une carte validée), cloche (une réussite), nota (une note
 * de l'échelle), faute, retourner (une carte se retourne), note-1 à note-4
 * (les quatre notes de la révision), acquis (un mot devient su), braises.
 */
export const SON_DE = Object.freeze({
	toucher: 'bois',
	glisser: 'papier',
	poser: 'pose',
	retourner: 'retourner',
	valider: 'ceramique',
	juste: 'nota',
	faute: 'faute',
	'note-1': 'note-1',
	'note-2': 'note-2',
	'note-3': 'note-3',
	'note-4': 'note-4',
	acquis: 'acquis',
	fin: 'cloche',
	braises: 'braises'
});

/** Les événements qui restent audibles en mode « discret ». */
export const ESSENTIELS = Object.freeze(['juste', 'faute', 'acquis', 'fin', 'note-1', 'note-2', 'note-3', 'note-4']);

/** Le son à jouer pour un événement, ou null : muet, discret, ou événement inconnu. */
export function sonPour(evenement, reglages) {
	if (reglages.muet || reglages.volume <= 0) return null;
	const son = SON_DE[evenement];
	if (!son) return null;
	if (reglages.discret && !ESSENTIELS.includes(evenement)) return null;
	return son;
}

/** Les degrés de l'échelle des quatre notes de la révision : grave pour « À revoir », haut pour « Facile ». */
export const DEGRES_DES_NOTES = Object.freeze({ 1: 0, 2: 2, 3: 4, 4: 6 });

/** Pic mesuré (0 à 1) en décibels, pour l'afficheur ; -Infinity devient -90. */
export const enDecibels = (pic) => (pic > 0 ? Math.max(20 * Math.log10(pic), -90) : -90);
