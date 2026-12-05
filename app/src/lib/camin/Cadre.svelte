<script>
	// Le cadre d'une page du nouveau parcours (lot 1, 2026-12-05) : il porte la
	// racine des requêtes de conteneur (container: ecran, seuils 600 et 840 px
	// des maquettes), à la hauteur de l'écran. Avec le bandeau du site (le
	// chemin, l'accueil, « D'où ça vient ? ») ou en plein écran, sans rien
	// autour (la leçon, le bilan, le carnet du jour).
	import AppHeader from '#lib/components/AppHeader.svelte';
	import './camin.css';

	let { bandeau = true, children } = $props();
</script>

{#if bandeau}
	<div class="ap-page ap-flux">
		<div class="ap-capçal"><AppHeader /></div>
		<main class="ap-zona" id="contengut">
			<div class="ap-racina">{@render children()}</div>
		</main>
	</div>
{:else}
	<main class="ap-page" id="contengut">
		<div class="ap-racina">{@render children()}</div>
	</main>
{/if}
