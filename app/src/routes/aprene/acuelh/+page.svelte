<script>
	// L'accueil du nouveau parcours (écran 1B, lot 1 du 2026-12-05) : « Qu'est-ce
	// qui t'amène à l'occitan ? », cinq tuiles ; la tuile touchée devient son
	// accueil et enregistre la porte sur l'appareil.
	import { onMount } from 'svelte';
	import { tria } from '#lib/stores/lang.svelte.js';
	import Cadre from '#lib/camin/Cadre.svelte';
	import Acuelh from '#lib/camin/Acuelh.svelte';
	import { T } from '#lib/camin/textes.js';
	import { demarrerProgression } from '#lib/camin/progression.svelte.js';

	onMount(() => {
		demarrerProgression();
	});
</script>

<svelte:head>
	<title>{tria(T.acuelh)} · {tria(T.camin)} · Lo Ligam</title>
</svelte:head>

<Cadre>
	<Acuelh />
</Cadre>
