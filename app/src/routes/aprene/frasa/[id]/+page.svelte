<script>
	// « D'où ça vient ? » (écran 6B, lot 1 du 2026-12-05) : la page d'une phrase,
	// avec le bandeau du site ; les sources en note, le signalement d'une erreur.
	import Cadre from '#lib/camin/Cadre.svelte';
	import Frasa from '#lib/camin/Frasa.svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>{data.oc} · D’où ça vient ? · Lo Ligam</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Cadre>
	{#key data.id}
		<Frasa id={data.id} />
	{/key}
</Cadre>
