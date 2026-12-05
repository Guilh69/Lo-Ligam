<script>
	// Essai des retouches de l'accueil (2026-12-05) : la copie #lib/acuelh-ensag, montrée ici avant le feu vert de
	// Romain ; l'accueil public (/) garde #lib/acuelh-nou et ne change pas. Page non indexée, textes en lecture seule.
	// Réglages dans l'adresse : ?t=clair|brun, ?v=premiere|revient, ?reduit=1.
	import Acuelh from '#lib/acuelh-ensag/Acuelh.svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>Lo Ligam · essai de l'accueil</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Acuelh elements={data.elements} />
