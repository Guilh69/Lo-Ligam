// La rosace des mots : un point par mot, rangés comme les graines d'un
// tournesol (phyllotaxie, angle d'or). Un mot garde sa place tant que la liste
// ne change pas ; si la liste change, la rosace se redessine (l'écart entre les
// points dépend du nombre de mots) ; le dessin reste rond, quel que soit le nombre.
// Pure, testée à part.

const ANGLE_D_OR = Math.PI * (3 - Math.sqrt(5));

/**
 * Les n positions { x, y } autour de (0, 0), dans un disque de `rayon`.
 * Le point i est toujours à la même place, tant que `rayon` et `n` ne changent pas.
 */
export function rosace(n, rayon = 100) {
	const pas = rayon / Math.sqrt(Math.max(n, 1));
	return Array.from({ length: n }, (_, i) => {
		const r = pas * Math.sqrt(i + 0.5);
		const a = i * ANGLE_D_OR;
		return { x: r * Math.cos(a), y: r * Math.sin(a) };
	});
}

/**
 * Le point le plus proche de (x, y), ou -1 s'il y en a un plus loin que `portee`.
 * Sert à toucher la rosace : on vise « à peu près », le point le plus proche répond.
 */
export function plusProche(points, x, y, portee = Infinity) {
	let meilleur = -1;
	let dist = portee;
	for (let i = 0; i < points.length; i += 1) {
		const d = Math.hypot(points[i].x - x, points[i].y - y);
		if (d <= dist) {
			dist = d;
			meilleur = i;
		}
	}
	return meilleur;
}

/** La plus petite distance entre deux points : sert à régler la taille des feuilles. */
export function ecartMinimal(points) {
	let mini = Infinity;
	for (let i = 0; i < points.length; i += 1) {
		for (let j = i + 1; j < points.length; j += 1) {
			mini = Math.min(mini, Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y));
		}
	}
	return mini;
}
