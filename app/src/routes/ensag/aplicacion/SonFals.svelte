<script>
	// Le bouton « écouter » de la maquette : il change d'état (lecture, pause)
	// sans jouer de son. Même pièce que BotonSon des gabarits : carton au repos,
	// or pendant l'écoute. « gran » : la pièce porte son nom ; « gros » : la
	// grande pièce carrée du premier temps d'une phrase.
	import Icona from '#lib/components/Icona.svelte';

	let { label = 'Écouter', gran = false, gros = false, nom = 'son' } = $props();
	let actiu = $state(false);
	const icona = $derived(actiu ? (nom === 'micro' ? 'micro' : 'pause') : nom);
</script>

<button
	type="button"
	class={['pc', actiu ? 'pc-or' : 'pc-2', !gran && !gros && 'pc-icone', gros && 'gros', gran && 'gran']}
	aria-pressed={actiu}
	onclick={() => (actiu = !actiu)}
>
	<Icona nom={icona} size={gros ? '2.6rem' : '1.35rem'} />
	{#if gran || gros}
		<span class="nom">{label}</span>
	{:else}
		<span class="ap-sr">{label}</span>
	{/if}
	{#if gros && actiu}<span class="ara">{nom === 'micro' ? 'à toi…' : 'lecture…'}</span>{/if}
</button>

<style>
	.gros {
		--r: 18px;
		flex-direction: column;
		gap: 0.6rem;
		width: 9.5rem;
		min-height: 9.5rem;
		padding: 1rem;
	}
	.gros .nom {
		font-size: 1.05rem;
	}
	.ara {
		font-weight: 400;
		font-style: italic;
		font-size: 0.85rem;
	}
	.gran {
		align-self: flex-start;
		justify-content: flex-start;
	}
</style>
