<script>
	// L'ancien parcours (« Lo parcors », refonte du 2026-11-02), gardé tel quel
	// aux archives depuis le 2026-12-05 : le nouveau parcours, repris de zéro,
	// vit sur /aprene. Les 38 modules gardent leur adresse (/aprene/modul/…) ; cette
	// page les liste toujours. Le cadre (résumé, niveaux, note du compte) et la
	// logique sont dans #lib/parcors. Le titre et la note du compte restent
	// modifiables sur place (2026-11-15, page « parcors »).
	import ParcorsPagina from '#lib/parcors/ParcorsPagina.svelte';
	import CaminAuca from '#lib/parcors/CaminAuca.svelte';
	import { iniciar } from '#lib/edicion/edicion.svelte.js';

	let { data } = $props();
	const lèvaEdicion = iniciar('parcors', data.elements);
	$effect(() => () => lèvaEdicion?.());
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<aside class="archius" aria-label="Archives">
	<p>L’ancien parcours, gardé tel quel.</p>
	<a href="/aprene">Le nouveau parcours</a>
</aside>

<ParcorsPagina>
	{#snippet children(p)}<CaminAuca {...p} />{/snippet}
</ParcorsPagina>

<style>
	/* un court bandeau en tête, calme : le texte, puis le lien */
	.archius {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.3rem 1.2rem;
		padding: 0.6rem clamp(1rem, 4vw, 3.4rem);
		border-bottom: 1px solid var(--t-linha);
		background: var(--t-fons-2);
		color: var(--t-tinta);
		font-size: 0.95rem;
	}
	.archius p {
		margin: 0;
	}
	.archius a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.22em;
	}
	.archius a:focus-visible {
		outline: 3px solid var(--t-aur);
		outline-offset: 2px;
	}
</style>
