<script>
	// Écran 1, l'accueil (maquette 1B retenue par Romain le 2026-12-05) :
	// « Qu'est-ce qui t'amène à l'occitan ? », cinq tuiles de couleur ; la tuile
	// touchée grandit et devient son accueil, avec « Commencer » et un lien
	// discret vers le chemin. Toucher une tuile enregistre la porte sur
	// l'appareil. Trois tailles, par les requêtes de conteneur de la racine de la
	// page (seuils 600 et 840 px) : à 840 et plus, la liste à gauche et l'accueil
	// à droite.
	import Icona from '#lib/components/Icona.svelte';
	import { tria } from '#lib/stores/lang.svelte.js';
	import { colorUnitat, tintaPer } from '#lib/parcors/colors.js';
	import SonFrasa from './SonFrasa.svelte';
	import { PÒRTAS, UNITATS_TEULAS } from './escenas.js';
	import { T } from './textes.js';
	import { mesurar } from './mesura.js';
	import { onMount } from 'svelte';
	import { choisirPorte, demarrerProgression } from './progression.svelte.js';

	// lire d'abord la mémoire de l'appareil : sinon, choisir une porte après un
	// rechargement de cette page écraserait les leçons déjà faites
	onMount(() => {
		demarrerProgression();
	});

	// la porte ouverte : 0, aucune ; sinon le rang de la tuile (1 à 5)
	let etat = $state(0);
	// largeur de l'écran : à 840 et plus, liste à gauche et accueil à droite
	let larg = $state(0);
	const etendut = $derived(larg >= 840);

	const pòrta = $derived(etat > 0 ? PÒRTAS[etat - 1] : null);
	// les couleurs des tuiles : celles des unités, sans la brique (gardée pour les boutons) ;
	// lues au moment de s'en servir (Romain peut les changer)
	const colorDe = (i) => colorUnitat(UNITATS_TEULAS[i]);
	const color = $derived(pòrta ? colorDe(etat - 1) : null);

	function causir(i) {
		etat = i + 1;
		choisirPorte(PÒRTAS[i].id);
		// téléphone et tablette : l'accueil remplace les tuiles, on le lit depuis son début
		if (!etendut) window.scrollTo({ top: 0, behavior: 'instant' });
	}
</script>

<div class="ap-ecran b-racina" use:mesurar={(w) => (larg = w)}>
	<div class={['ap-corps', 'b-question', !!pòrta && !etendut && 'cacha']} inert={!!pòrta && !etendut}>
		<p class="ap-gros salut" lang="oc">Adieu !</p>
		<h1 class="ap-titol">Qu’est-ce qui t’amène à l’occitan ?</h1>
		<ul class="teulas">
			{#each PÒRTAS as p, i (p.id)}
				{@const c = colorDe(i)}
				<li class={{ larg: i === 4 }}>
					<button
						type="button"
						class="ap-tuile"
						style:--ap-color={c}
						style:--ap-tinta={tintaPer(c)}
						aria-pressed={etendut ? etat === i + 1 : undefined}
						onclick={() => causir(i)}
					>
						<span class="ap-gros num">{String(i + 1).padStart(2, '0')}</span>
						<span class="nom">{p.fr}</span>
					</button>
				</li>
			{/each}
		</ul>
	</div>
	{#if pòrta}
		{#key etat}
			<div class="ap-aplat creis" style:--ap-color={color} style:--ap-tinta={tintaPer(color)} style:--orig={['0% 30%', '100% 30%', '0% 55%', '100% 55%', '50% 80%'][etat - 1]}>
				<div class="ap-naut">
					<button type="button" class="ap-nu" onclick={() => (etat = 0)} aria-label="Revenir aux cinq réponses"><Icona nom="revenir" size="1.4rem" /></button>
				</div>
				<div class="ap-corps">
					<p class="ap-gros num-gran">{String(etat).padStart(2, '0')}</p>
					<h2 class="ap-titol">{pòrta.fr}</h2>
					{#each pòrta.texte as t (t)}<p class="texte">{t}</p>{/each}
					<div class="escotar">
						<SonFrasa gran label="Écouter Romain le dire" />
					</div>
				</div>
				<div class="ap-pe">
					<a class="pc pc-2" href="/aprene/1/1">{tria(T.començar)}</a>
					<a class="ap-lien" href="/aprene">{tria(T.veireCamin)}</a>
				</div>
			</div>
		{/key}
	{:else if etendut}
		<p class="vuege">Touche une tuile : son accueil s’ouvre ici.</p>
	{/if}
</div>

<style>
	.salut {
		font-size: 3rem;
		color: var(--t-aur-gros);
	}
	.texte {
		font-size: 1.1rem;
		line-height: 1.55;
	}
	.escotar {
		margin-top: 0.5rem;
	}
	/* « Adieu ! » et « Commencer » sont des liens en forme de pièce : le texte garde la pièce */
	.ap-pe > a.pc {
		width: 100%;
	}
	/* un nom occitan ne se coupe pas */
	.salut {
		white-space: nowrap;
	}

	/* les tuiles de l accueil du site, numero en Limelight, nom en Luciole */
	.b-question {
		gap: 1.2rem;
	}
	.teulas {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.6rem;
	}
	.teulas li {
		display: flex;
	}
	.teulas .larg {
		grid-column: 1 / -1;
	}
	.ap-tuile {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 1rem;
		width: 100%;
		min-height: 8.5rem;
		padding: 0.9rem;
		border: 0;
		border-radius: 6px;
		background: var(--ap-color);
		color: var(--ap-tinta);
		font: inherit;
		text-align: left;
		cursor: pointer;
		transition: transform 0.15s ease;
	}
	.larg .ap-tuile {
		min-height: 6rem;
	}
	.ap-tuile:active {
		transform: scale(0.98);
	}
	.num {
		font-size: 1.9rem;
	}
	.nom {
		font-weight: 700;
		line-height: 1.25;
	}
	/* la tuile choisie grandit et devient la page : position et opacite seulement.
	   La page defile avec le site : l accueil prend la place des tuiles (cachees),
	   dans le flux, au moins presque haut comme l ecran. */
	.b-question.cacha {
		display: none;
	}
	.creis {
		position: relative;
		min-height: min(40rem, calc(100dvh - 9rem));
		display: flex;
		flex-direction: column;
		transform-origin: var(--orig);
		animation: creis 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	@keyframes creis {
		from {
			transform: scale(0.35);
			opacity: 0;
		}
		40% {
			opacity: 1;
		}
	}
	.num-gran {
		font-size: 3.4rem;
	}

	/* tablette debout : tuiles plus grandes, dans une colonne de 40 rem */
	@container ecran (min-width: 600px) {
		.b-question {
			justify-content: safe center;
			gap: 1.6rem;
			padding: 2.5rem max(1.5rem, calc((100% - 40rem) / 2)) 2rem;
		}
		.b-question .ap-titol {
			font-size: 2rem;
		}
		.salut {
			font-size: 4rem;
		}
		.teulas {
			gap: 0.8rem;
		}
		.ap-tuile {
			min-height: 11rem;
			padding: 1.2rem;
		}
		.larg .ap-tuile {
			min-height: 8rem;
		}
		.num {
			font-size: 2.6rem;
		}
		.nom {
			font-size: 1.15rem;
		}
		.num-gran {
			font-size: 4.4rem;
		}
		.texte {
			font-size: 1.2rem;
		}
	}
	/* ordinateur : liste-detail. A gauche la question et les tuiles, a droite
	   l accueil de la tuile choisie, qui ne recouvre plus la liste */
	@container ecran (min-width: 840px) {
		.b-racina {
			display: grid;
			grid-template-columns: minmax(24rem, 38rem) minmax(0, 1fr);
			grid-template-rows: minmax(0, 1fr);
		}
		.b-question {
			grid-column: 1;
			padding-inline: 2rem;
			border-right: 1px solid var(--t-linha);
		}
		.creis,
		.vuege {
			grid-column: 2;
			grid-row: 1;
		}
		.creis {
			position: static;
			transform-origin: 0 0;
			animation: arriba 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) both;
		}
		.creis .ap-naut {
			display: none;
		}
		.creis .ap-corps {
			justify-content: center;
		}
		.vuege {
			align-self: center;
			justify-self: center;
			max-width: 20rem;
			color: var(--t-tinta-2);
			font-size: 1.15rem;
			text-align: center;
		}
		.ap-tuile[aria-pressed='true'] {
			outline: 3px solid var(--t-tinta);
			outline-offset: 3px;
		}
	}
	@keyframes arriba {
		from {
			transform: translateX(1.5rem);
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.creis {
			animation: none;
		}
	}
</style>
