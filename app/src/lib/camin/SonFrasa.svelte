<script>
	// Le bouton « écouter » d'une phrase du nouveau parcours. Aucun
	// enregistrement n'existe encore (lot 3) : sonFrasa() renvoie null et le
	// bouton reste dans un état calme « Son à venir », annoncé aux lecteurs
	// d'écran (aria-disabled, sans disabled : il garde le focus et son nom).
	// Avec un son : lecture ou pause, un seul son à la fois sur la page
	// (#lib/voix/lecteur.js). Même pièce de papier que la maquette : carton au
	// repos, or pendant l'écoute ; « gran » : la pièce porte son nom.
	import { onDestroy } from 'svelte';
	import Icona from '#lib/components/Icona.svelte';
	import { jouer } from '#lib/voix/lecteur.js';
	import { tria } from '#lib/stores/lang.svelte.js';
	import { sonFrasa } from './son.js';
	import { T } from './textes.js';

	/** id : l'identifiant de la phrase ; label : ce que dit le bouton (« Écouter Adieu ! ») */
	let { id = null, label = 'Écouter', gran = false } = $props();

	const src = $derived(id ? sonFrasa(id) : null);
	let arret = $state(null);

	function basculer() {
		if (!src) return;
		if (arret) return arret();
		arret = jouer(src, () => (arret = null));
	}
	onDestroy(() => arret?.());
</script>

<button
	type="button"
	class={['pc', arret ? 'pc-or' : 'pc-2', !gran && 'pc-icone']}
	aria-pressed={src ? !!arret : undefined}
	aria-disabled={src ? undefined : 'true'}
	onclick={basculer}
>
	<Icona nom={arret ? 'pause' : 'son'} size="1.35rem" />
	{#if gran}
		<span class="nom">{src ? label : tria(T.sonAVenir)}</span>
		{#if !src}<span class="ap-sr">{label}</span>{/if}
	{:else}
		<span class="ap-sr">{label}{src ? '' : ` : ${tria(T.sonAVenir).toLowerCase()}`}</span>
	{/if}
</button>

<style>
	/* l'état calme : la pièce ne se soulève pas au survol */
	button.pc[aria-disabled='true']:hover,
	button.pc[aria-disabled='true']:active {
		transform: none;
		box-shadow: 0 1px 2px var(--pc-ombre);
	}
	.nom {
		font-weight: 700;
	}
</style>
