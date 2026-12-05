<script>
	// Le cadre des écrans de la maquette : la tête en aplat à la couleur d'une unité
	// (comme les écrans d'exercice, `gabarits/Ecran.svelte`), le corps, un pied.
	import { colorUnitat, tintaPer } from '#lib/parcors/colors.js';

	/** large : le cadre prend toute la largeur (bibliothèque) au lieu d'une largeur de téléphone */
	let { numero = '', titre, sous = '', unitat = 1, large = false, children, pied = null } = $props();

	const color = $derived(colorUnitat(unitat));
	const tinta = $derived(tintaPer(color));
</script>

<div class="cadre" class:large style:--g-color={color} style:--g-tinta={tinta}>
	<header class="cap">
		{#if numero}<span class="num" aria-hidden="true">{numero}</span>{/if}
		<div class="texte">
			<h3 class="titre">{titre}</h3>
			{#if sous}<p class="sous">{sous}</p>{/if}
		</div>
	</header>
	<div class="corps">{@render children()}</div>
	{#if pied}<footer class="pied">{@render pied()}</footer>{/if}
</div>

<style>
	.cadre {
		display: flex;
		flex-direction: column;
		width: min(100%, 25rem);
		overflow: hidden;
		border: 1px solid var(--t-linha);
		border-radius: 22px;
		color: var(--t-tinta);
		background: var(--t-fons);
		font-family: var(--font-body);
	}
	.cadre.large {
		width: 100%;
	}
	.cap {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		padding: 0.95rem 1.1rem 1.05rem;
		color: var(--g-tinta);
		background: var(--g-color);
	}
	.num {
		flex: none;
		font-family: var(--font-heading);
		font-size: 2.1rem;
		line-height: 1;
	}
	.titre {
		margin: 0;
		font: 700 1.1rem/1.25 var(--font-body);
	}
	.sous {
		margin: 0.1rem 0 0;
		font-size: 0.92rem;
		font-style: italic;
		line-height: 1.35;
	}
	.corps {
		flex: 1;
		min-width: 0;
		padding: 1.1rem;
	}
	.pied {
		padding: 0.8rem 1.1rem 1.1rem;
		border-top: 1px solid var(--t-linha);
		font-size: 0.9rem;
		color: var(--t-tinta-2);
	}
</style>
