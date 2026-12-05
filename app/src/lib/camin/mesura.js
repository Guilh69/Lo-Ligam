// Deux petites actions de la maquette /ensag/aplicacion (2026-12-05).
// mesurar : dit à un composant la largeur de son écran (pour les rares choix de
// structure que le CSS seul ne fait pas) ; les mises en page, elles, restent
// aux requêtes de conteneur du CSS.
// ajustar : calcule le coefficient de réduction d un cadre qui garde sa vraie
// taille en pixels (tablette, ordinateur) pour tenir dans la largeur de la page.

/** @param {HTMLElement} node @param {(largeur: number) => void} rappel */
export function mesurar(node, rappel) {
	const lire = () => rappel(node.clientWidth);
	const ro = new ResizeObserver(lire);
	ro.observe(node);
	lire();
	return { destroy: () => ro.disconnect() };
}

/** @param {HTMLElement} node @param {number} largeur largeur réelle du cadre, en pixels CSS */
export function ajustar(node, largeur) {
	let l = largeur;
	const lire = () => node.style.setProperty('--k', String(node.clientWidth / l));
	const ro = new ResizeObserver(lire);
	ro.observe(node);
	lire();
	return {
		update(nova) {
			l = nova;
			lire();
		},
		destroy: () => ro.disconnect()
	};
}
