<script>
	// Le chemin du nouveau parcours (écran 2B, lot 1 du 2026-12-05) : « Tu en
	// étais là » en grand, puis les douze scènes de l'A1. Première visite : un
	// appareil qui n'a ni porte choisie ni leçon faite est envoyé vers l'accueil
	// (/aprene/acuelh). L'ancien parcours (38 modules) est aux archives,
	// /aprene/archius. Avec un compte (lot 2), on attend d'abord la progression
	// du compte : un nouvel appareil n'est pas une première visite.
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { tria } from '#lib/stores/lang.svelte.js';
	import Cadre from '#lib/camin/Cadre.svelte';
	import Chemin from '#lib/camin/Chemin.svelte';
	import { T } from '#lib/camin/textes.js';
	import { progression, demarrerProgression } from '#lib/camin/progression.svelte.js';
	import { premiereVisite } from '#lib/camin/progression.js';

	onMount(() => {
		let ici = true;
		demarrerProgression().then(() => {
			if (ici && premiereVisite(progression)) goto('/aprene/acuelh', { replace: true });
		});
		// partie entre-temps vers une autre page : ne pas l'en arracher
		return () => (ici = false);
	});
</script>

<svelte:head>
	<title>{tria(T.camin)} · Lo Ligam</title>
</svelte:head>

<Cadre>
	<Chemin />
</Cadre>
