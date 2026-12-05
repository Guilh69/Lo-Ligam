<script>
	// Le bilan et le défi de fin d'unité (écran 5B, lot 1 du 2026-12-05), en plein écran.
	import { tria } from '#lib/stores/lang.svelte.js';
	import Cadre from '#lib/camin/Cadre.svelte';
	import Bilanc from '#lib/camin/Bilanc.svelte';
	import { T } from '#lib/camin/textes.js';

	let { data } = $props();
</script>

<svelte:head>
	<title>{tria(T.bilan)} · unité {data.unitat} · {tria(T.camin)} · Lo Ligam</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Cadre bandeau={false}>
	<Bilanc unitat={data.unitat} />
</Cadre>
