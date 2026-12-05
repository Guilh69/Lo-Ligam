<script>
	// Un texte d'exercice où l'occitan est marqué par des astérisques (marques.js) :
	// l'occitan passe en lang="oc", sans coupure ; le reste est du français. Un texte
	// sans marque est rendu comme avant, avec les espaces insécables du français.
	import { insecable } from '#lib/lesson/rich.js';
	import { morceaux, aDesMarques } from './marques.js';

	let { texte } = $props();
	const bocins = $derived(aDesMarques(texte) ? morceaux(texte) : null);
</script>

{#if bocins}{#each bocins as b, i (i)}{#if b.oc}<span class="oc-mot" lang="oc">{insecable(b.t)}</span>{:else}{insecable(b.t)}{/if}{/each}{:else}{insecable(texte)}{/if}

<style>
	/* l'occitan glissé dans une phrase française : en italique, comme un mot
	   d'une autre langue (et comme les *…* des anciens modules, rich.js) */
	.oc-mot {
		white-space: nowrap;
		font-style: italic;
	}
</style>
