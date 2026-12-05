<script>
	// Essai du nouvel accueil (2026-12-04), testable en ligne avant le passage en public : le composant est dans
	// lib/acuelh-nou (il deviendra l'accueil, /, avec l'accord de Romain). Ici, page non indexée, textes en lecture
	// seule : l'essai ne modifie jamais les textes de l'accueil public.
	import Acuelh from '#lib/acuelh-nou/Acuelh.svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>Lo Ligam · essai de l'accueil</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Acuelh elements={data.elements} />
