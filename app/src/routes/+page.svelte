<script>
	// L'accueil (essai du 2026-12-04, public à partir du feu vert de Romain) : tout est dans
	// #lib/acuelh-nou/Acuelh.svelte, ici avec l'édition sur place (les textes de la page « acuelh »). Le titre et la
	// description de l'ancien accueil sont gardés. L'ancien accueil : /ensag/acuelh-ancian (lecture seule).
	import Acuelh from '#lib/acuelh-nou/Acuelh.svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>Lo Ligam · L’occitan se parla, s’apren, amassa</title>
	<meta
		name="description"
		content="Aprene l’occitan sens vergonha : de corses en visio, un parcors autonòm fins al nivèl B1, e de monde per parlar. Apprendre l’occitan : cours en visio, parcours autonome jusqu’au B1."
	/>
</svelte:head>

<Acuelh elements={data.elements} edicion />
