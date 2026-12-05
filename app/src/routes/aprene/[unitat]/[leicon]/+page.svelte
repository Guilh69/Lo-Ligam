<script>
	// La leçon, en plein écran (écran 3B, lot 1 du 2026-12-05) : rien autour des
	// gabarits d'exercice, la croix de la tête ramène au chemin.
	import { tria } from '#lib/stores/lang.svelte.js';
	import Cadre from '#lib/camin/Cadre.svelte';
	import Leicon from '#lib/camin/Leicon.svelte';
	import { T } from '#lib/camin/textes.js';

	let { data } = $props();
</script>

<svelte:head>
	<title>Leçon {data.unitat}.{data.leicon} · {tria(T.camin)} · Lo Ligam</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Cadre bandeau={false}>
	{#key `${data.unitat}.${data.leicon}`}
		<Leicon unitat={data.unitat} leicon={data.leicon} />
	{/key}
</Cadre>
