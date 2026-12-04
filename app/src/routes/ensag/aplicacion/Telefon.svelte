<script>
	// Une version d'écran : son code (1A, 1B…), les étapes qu'on peut montrer
	// (réglette neutre, hors de l'écran à juger), le téléphone, et la ligne qui
	// dit ce qui distingue cette version.
	let { code, titol, linha, etats = [], etat = $bindable(0), retenu = false, children } = $props();
	// espaces insécables du français : « ; : ? ! » ne partent pas seuls à la ligne
	const fines = (s) => s.replace(/ ([;:?!»])/g, ' $1').replace(/« /g, '« ');
</script>

<figure class="version" aria-labelledby="v-{code}">
	<p class="code" id="v-{code}"><b>{code}</b> {titol}{#if retenu} <span class="retenu">Retenue</span>{/if}</p>
	{#if etats.length > 1}
		<div class="etats" role="group" aria-label="Étapes de la version {code}">
			{#each etats as e, i (e)}
				<button type="button" aria-pressed={etat === i} onclick={() => (etat = i)}>{e}</button>
			{/each}
		</div>
	{/if}
	<div class="telefon">{@render children()}</div>
	<figcaption>{fines(linha)}</figcaption>
</figure>

<style>
	.version {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		width: min(100%, 375px);
		margin: 0;
	}
	.code {
		margin: 0;
		font-size: 1.1rem;
		font-weight: 700;
	}
	.code b {
		margin-right: 0.35rem;
		font-family: var(--font-heading);
		font-weight: 400;
		font-size: 2rem;
		color: var(--t-aur-gros);
	}
	/* la version choisie par Romain (05-12) */
	.retenu {
		display: inline-block;
		margin-left: 0.4rem;
		padding: 0.15rem 0.5rem;
		border-radius: 4px;
		background: var(--t-tinta);
		color: var(--t-fons);
		font: 700 0.75rem/1.3 var(--font-body);
		vertical-align: 0.2em;
	}
	/* la reglette des etapes : outil d essai, neutre, en noir sur blanc du theme */
	.etats {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem;
	}
	.etats button {
		min-height: 32px;
		padding: 0.3rem 0.65rem;
		border: 1px solid var(--t-linha);
		border-radius: 4px;
		background: transparent;
		color: var(--t-tinta);
		font: 0.8rem/1.2 system-ui, sans-serif;
		cursor: pointer;
	}
	.etats button[aria-pressed='true'] {
		border-color: var(--t-tinta);
		background: var(--t-tinta);
		color: var(--t-fons);
	}
	.etats button:focus-visible {
		outline: 2px solid var(--t-tinta);
		outline-offset: 2px;
	}
	.telefon {
		height: min(46rem, calc(100svh - 7.5rem));
		min-height: 34rem;
		overflow: hidden;
		border: 1px solid var(--t-linha);
		border-radius: 22px;
	}
	figcaption {
		color: var(--t-tinta-2);
		font-size: 0.95rem;
		line-height: 1.45;
	}
</style>
