<script>
	// Le carnet du jour (écran 4B, lot 1 du 2026-12-05), en plein écran : les
	// phrases du parcours qui reviennent aujourd'hui.
	import { tria } from '#lib/stores/lang.svelte.js';
	import Cadre from '#lib/camin/Cadre.svelte';
	import Revision from '#lib/camin/Revision.svelte';
	import { T } from '#lib/camin/textes.js';
</script>

<svelte:head>
	<title>{tria(T.carnetDuJour)} · {tria(T.camin)} · Lo Ligam</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Cadre bandeau={false}>
	<Revision />
</Cadre>
