<script>
	// La carte entre deux phrases (maquette 3B retenue par Romain le 2026-12-05) :
	// une explication courte qui monte du bas, par-dessus la phrase qu'on vient de
	// voir, puis s'écarte. À 840 px et plus : une feuille latérale sous un voile.
	// Le focus entre dans la carte à l'ouverture ; Échap ou « Contunhar » la
	// referme (la page passe à l'étape suivante et rend le focus).
	// Le cadre de la tête est celui des gabarits (Ecran, tête « Teula » à la couleur
	// de l'unité) : la carte n'est qu'une couche posée dessus.
	import Ecran from '#lib/gabarits/Ecran.svelte';
	import Marques from '#lib/gabarits/Marques.svelte';

	/**
	 * carte : { titol, paras, frasaLien? } ; sous : la phrase vue juste avant { oc, fr } ou null ;
	 * avança : 0 à 1 ; onfermer : la page passe à la suite
	 */
	let { carte, sous = null, avança = 0, onfermer } = $props();

	/** À l'ouverture, le focus entre dans la carte (sans faire défiler la page). */
	function focalizar(el) {
		el.focus({ preventScroll: true });
	}
	function clavier(e) {
		if (e.key === 'Escape') {
			e.preventDefault();
			onfermer();
		}
	}
</script>

<div class="sous" inert>
	<Ecran {avança} consigna={{ oc: 'Legís', fr: 'lis' }} boton={{ oc: 'Contunhar', actiu: true, onclick: onfermer }}>
		{#snippet accion()}
			{#if sous}
				<div class="phrase">
					<p class="p-oc" lang="oc">{sous.oc}</p>
					<p class="p-fr">({sous.fr})</p>
				</div>
			{/if}
		{/snippet}
	</Ecran>
</div>
<div class="vel" aria-hidden="true"></div>
<div class="fuelha" role="dialog" aria-modal="true" aria-label={carte.titol.replace(/\*/g, '')} tabindex="-1" use:focalizar onkeydown={clavier}>
	<span class="poncha" aria-hidden="true"></span>
	<p class="c-tipe"><Marques texte={carte.titol} /></p>
	{#each carte.paras as p (p)}
		<p class="c-fr"><Marques texte={p} /></p>
	{/each}
	{#if carte.frasaLien}
		<a class="c-lien" href="/aprene/frasa/{carte.frasaLien}">D’où ça vient ?</a>
	{/if}
	<button type="button" class="pc f-boton" onclick={onfermer}><span lang="oc">Contunhar</span></button>
</div>

<style>
	.sous {
		height: 100%;
	}
	.phrase {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		text-align: center;
	}
	.p-oc {
		margin: 0;
		font-size: 2.3rem;
		font-weight: 700;
		line-height: 1.1;
	}
	.p-fr {
		margin: 0;
		font-style: italic;
		color: var(--t-tinta-2);
	}
	.vel {
		position: absolute;
		inset: 0;
		background: var(--t-vel);
		animation: apareis 0.3s ease both;
	}
	/* la feuille qui monte du bas : position et opacite seulement */
	.fuelha {
		position: absolute;
		right: 0;
		bottom: 0;
		left: 0;
		display: flex;
		flex-direction: column;
		gap: 0.8rem;
		max-height: 80%;
		padding: 0.8rem 1.25rem 1.25rem;
		overflow-y: auto;
		border-radius: 14px 14px 0 0;
		background: var(--t-fons);
		color: var(--t-tinta);
		box-shadow: 0 -3px 6px var(--pc-ombre);
		font-family: var(--font-body);
		animation: monta 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	.fuelha:focus {
		outline: none;
	}
	.fuelha:focus-visible {
		outline: 3px solid var(--t-aur);
		outline-offset: -3px;
	}
	.poncha {
		align-self: center;
		width: 2.5rem;
		height: 3px;
		border-radius: 2px;
		background: var(--t-linha);
	}
	.c-tipe {
		margin: 0;
		font-family: var(--font-heading);
		font-size: 1.8rem;
		line-height: 1.05;
		color: var(--t-aur-gros);
	}
	.c-fr {
		margin: 0;
		font-size: 1.05rem;
		line-height: 1.55;
	}
	.c-lien {
		align-self: flex-start;
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: inherit;
		font-size: 0.95rem;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.22em;
	}
	.c-lien:focus-visible {
		outline: 3px solid var(--t-aur);
		outline-offset: 2px;
	}
	.f-boton {
		width: 100%;
		min-height: 3.25rem;
		margin-top: 0.3rem;
		font-size: 1.05rem;
	}
	@keyframes monta {
		from {
			transform: translateY(100%);
		}
	}
	@keyframes apareis {
		from {
			opacity: 0;
		}
	}
	@keyframes glissa {
		from {
			transform: translateX(100%);
		}
	}

	/* tablette debout : la carte tient dans la colonne de 36 rem */
	@container ecran (min-width: 600px) {
		.fuelha {
			right: max(0px, calc((100cqw - 36rem) / 2));
			left: max(0px, calc((100cqw - 36rem) / 2));
			padding: 1rem 2rem 2rem;
		}
		.p-oc {
			font-size: 3rem;
		}
	}
	/* ordinateur : la carte devient une feuille laterale de 24 rem, qui glisse
	   depuis la droite, avec le meme voile, le meme focus, la meme touche Echap */
	@container ecran (min-width: 840px) {
		.fuelha {
			top: 0;
			right: 0;
			bottom: 0;
			left: auto;
			width: 24rem;
			max-height: none;
			padding: 2.5rem 1.75rem 2rem;
			border-radius: 0;
			box-shadow: -3px 0 6px var(--pc-ombre);
			animation-name: glissa;
		}
		.poncha {
			display: none;
		}
		.c-tipe {
			font-size: 2.2rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.fuelha,
		.vel {
			animation: none;
		}
	}
</style>
