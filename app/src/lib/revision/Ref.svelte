<script>
	// Un renvoi numéroté vers la liste des sources : « [3] ». Le numéro vient de la
	// place de la source dans `SOURCES` ; un identifiant inconnu est une erreur
	// (rapport.test.js le vérifie pour toute la page).
	import { SOURCES } from './rapport.js';

	let { id } = $props();
	const rang = $derived(SOURCES.findIndex((s) => s.id === id) + 1);
	const source = $derived(SOURCES[rang - 1]);
</script>

{#if rang}<a class="ref" href="#s-{id}" title={source.titre} aria-label="Source {rang} : {source.titre}">[{rang}]</a>{/if}

<style>
	.ref {
		/* lien dans une phrase : exempté de la taille minimale de cible (WCAG 2.5.8) */
		font-size: 0.8em;
		color: inherit;
		vertical-align: super;
		line-height: 0;
		text-decoration: underline;
		text-underline-offset: 0.15em;
	}
	.ref:focus-visible {
		outline: 3px solid var(--t-aur-clar, #ffd98a);
		outline-offset: 1px;
	}
</style>
