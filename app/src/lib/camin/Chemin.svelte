<script>
	// Écran 2, le chemin et la reprise (maquette 2B retenue par Romain le
	// 2026-12-05) : « Tu en étais là » en grand, à la couleur de l'unité, puis
	// les douze scènes de l'A1 en grille. Seule l'unité 1 s'ouvre ; les autres
	// gardent leur titre et disent « Bientôt » (ni cadenas rouge, ni compteur
	// rouge). Une scène touchée montre son détail. Trois tailles, par les
	// requêtes de conteneur de la racine de la page (seuils 600 et 840 px) :
	// à 840 et plus, la reprise tient la colonne de gauche et la grille est à droite.
	import { onMount } from 'svelte';
	import { tria } from '#lib/stores/lang.svelte.js';
	import { colorUnitat, tintaPer } from '#lib/parcors/colors.js';
	import { carnet, demarrerCarnet } from '#lib/carnet/carnet.svelte.js';
	import Scena from './Scena.svelte';
	import { UNITATS, contenuDe, scenaDe } from './escenas.js';
	import { T } from './textes.js';
	import { session, authReady } from '#lib/authStore.js';
	import { NOTA_COMPTE } from '#lib/parcors/textes.js';
	import { progression, lecture, demarrerProgression } from './progression.svelte.js';
	import { carteReprise, etatScene, leconsFaites, leconAReprendre, phrasesDuCarnet } from './progression.js';

	onMount(() => {
		demarrerProgression();
		demarrerCarnet();
	});

	const reprisa = $derived(carteReprise(progression));
	const scena = $derived(scenaDe(reprisa.unitat));
	const contengut = $derived(contenuDe(reprisa.unitat));
	const lecon = $derived(reprisa.lecon ? contengut.lecons.find((l) => l.n === reprisa.lecon) : null);
	const color = $derived(colorUnitat(reprisa.unitat));
	const tinta = $derived(tintaPer(color));
	const LIBELLES = { fach: 'faite', ara: 'ouverte', clavat: 'bientôt' };
	const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

	const petit = $derived(reprisa.mode === 'debut' ? tria(T.pourCommencer) : reprisa.mode === 'bilan' ? 'Unité finie' : tria(T.teEnEtaisLa));
	const href = $derived(reprisa.mode === 'bilan' ? `/aprene/${reprisa.unitat}/bilanc` : `/aprene/${reprisa.unitat}/${reprisa.lecon}`);
	const bouton = $derived(reprisa.mode === 'debut' ? tria(T.començar) : reprisa.mode === 'bilan' ? 'Voir le bilan' : tria(T.reprendre));

	// la case touchée
	let causida = $state(null);
	const unitatCausida = $derived(causida ? UNITATS.find((u) => u.n === causida) : null);
	const contenuCausit = $derived(causida ? contenuDe(causida) : null);

	// le carnet du jour : le nombre de phrases à revoir, en chiffre neutre
	const aRevoir = $derived(phrasesDuCarnet(carnet).aRevoir.length);
</script>

<div class="ap-ecran">
	<h1 class="ap-sr">{tria(T.camin)}</h1>
	<div class="ap-corps b-corps">
		<div class="reprisa gran ap-aplat" style:--ap-color={color} style:--ap-tinta={tinta}>
			<Scena n={reprisa.unitat} size="5.5rem" label="Dessin de la scène : {scena.fr}" />
			<p class="ap-petit">{petit}</p>
			<p class="r-titol"><span class="ap-gros r-num">{reprisa.unitat}</span> {scena.fr} <span class="ap-glosa" lang="oc">{scena.oc}</span></p>
			{#if lecon}
				<p class="r-lecon">Leçon {reprisa.unitat}.{lecon.n} · <span lang="oc">{lecon.oc}</span> <span class="ap-glosa">({lecon.fr})</span></p>
			{/if}
			<div class="r-barra">
				<div class="ap-barra" style:--ap-avança={reprisa.faites / reprisa.total}><span></span></div>
				<span class="ap-petit">{pluriel(reprisa.faites, 'leçon')} sur {reprisa.total}</span>
			</div>
			<a class="pc pc-2 r-bouton" {href}>{bouton}</a>
		</div>

		<h2 class="ap-petit">{tria(T.douzeScenes)}</h2>
		<ol class="graela">
			{#each UNITATS as u (u.n)}
				{@const e = etatScene(progression, u.n)}
				{@const c = colorUnitat(u.n)}
				<li>
					<button
						type="button"
						class={['casa', e]}
						style:--ap-color={c}
						style:--ap-tinta={tintaPer(c)}
						aria-pressed={causida === u.n}
						onclick={() => (causida = causida === u.n ? null : u.n)}
					>
						<span class="ap-gros c-num">{u.n}</span>
						<Scena n={u.n} size="1.9rem" />
						<span class="ap-sr">{u.fr}, {LIBELLES[e]}</span>
					</button>
				</li>
			{/each}
		</ol>

		<div class="suite">
			<p class="detalh" aria-live="polite">
				{#if unitatCausida}
					<b>{unitatCausida.n}. {unitatCausida.fr}</b>
					{#if unitatCausida.oc}<span class="ap-glosa" lang="oc"> {unitatCausida.oc}</span>{/if}
					<br />
					{#if contenuCausit}
						<span class="ap-petit">{contenuCausit.scena}</span><br />
						<span class="ap-petit">
							{etatScene(progression, unitatCausida.n) === 'fach'
								? 'Faite. Tu peux la refaire quand tu veux.'
								: `${pluriel(leconsFaites(progression, unitatCausida.n), 'leçon')} sur ${contenuCausit.lecons.length}.`}
						</span>
						<a class="ap-lien" href="/aprene/{unitatCausida.n}/{leconAReprendre(progression, unitatCausida.n) ?? 1}">
							{etatScene(progression, unitatCausida.n) === 'fach' ? 'La refaire' : leconsFaites(progression, unitatCausida.n) ? tria(T.reprendre) : tria(T.començar)}
						</a>
					{:else}
						<span class="ap-petit">{tria(T.bientot)}. Cette scène s’ouvrira plus tard.</span>
					{/if}
				{:else}
					<span class="ap-petit">Touche une case pour lire sa scène. Pleines : faites. Cerclée : ouverte. Vides : bientôt.</span>
				{/if}
			</p>

			<nav class="liens" aria-label="Autres pages du parcours">
				<a class="ap-lien" href="/aprene/revision">
					{tria(T.carnetDuJour)}{#if aRevoir}<span class="ap-petit"> · {pluriel(aRevoir, 'phrase')} à revoir</span>{/if}
				</a>
				<a class="ap-lien discret" href="/aprene/acuelh">{tria(T.revoirAccueil)}</a>
				<a class="ap-lien discret" href="/aprene/archius">{tria(T.ancienParcours)}</a>
			</nav>

			<!-- sans compte, la progression reste sur l'appareil (lot 2) : le dire, sans insister -->
			{#if lecture.pret && $authReady && !$session}
				<p class="ap-petit nota-compte">
					{tria(NOTA_COMPTE)}
					<a class="ap-lien" href="/compte?tornar=%2Faprene">Créer un compte ou se connecter</a>
				</p>
			{/if}
		</div>
	</div>
</div>

<style>
	.reprisa {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		padding-bottom: 1rem;
		border-bottom: 1px solid var(--t-linha);
	}
	.reprisa .pc {
		margin-top: 0.4rem;
	}
	.r-titol {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 0.5rem;
		font-size: 1.2rem;
		font-weight: 700;
	}
	.r-num {
		font-size: 2rem;
	}
	.r-titol .ap-glosa {
		flex-basis: 100%;
		font-size: 1rem;
	}
	.r-lecon {
		line-height: 1.35;
	}
	.r-lecon [lang='oc'] {
		font-weight: 700;
		white-space: nowrap;
	}
	.r-barra {
		display: flex;
		align-items: center;
		gap: 0.7rem;
	}
	.r-barra .ap-petit {
		flex: none;
	}
	/* la reprise en aplat, sur toute la largeur */
	.gran {
		margin: -1.25rem -1.25rem 0;
		padding: 1.25rem;
		border-bottom: 0;
	}
	.gran .pc {
		width: 100%;
	}

	/* la grille */
	.b-corps {
		gap: 0.9rem;
	}
	.graela {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.5rem;
	}
	.casa {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.2rem;
		width: 100%;
		aspect-ratio: 1;
		padding: 0.3rem;
		border: 0;
		border-radius: 6px;
		background: transparent;
		box-shadow: inset 0 0 0 1px var(--t-linha);
		color: var(--t-tinta-2);
		font: inherit;
		cursor: pointer;
	}
	.casa.fach,
	.casa.ara {
		background: var(--ap-color);
		box-shadow: none;
		color: var(--ap-tinta);
	}
	.casa.ara {
		outline: 2px solid var(--ap-color);
		outline-offset: 3px;
	}
	.casa[aria-pressed='true'] {
		transform: translateY(-2px);
		box-shadow: 0 3px 4px var(--pc-ombre);
	}
	.casa.clavat[aria-pressed='true'] {
		box-shadow:
			inset 0 0 0 1.5px var(--t-tinta),
			0 3px 4px var(--pc-ombre);
	}
	.casa:focus-visible {
		outline: 3px solid var(--t-aur);
		outline-offset: 2px;
	}
	.c-num {
		font-size: 1.05rem;
	}
	.suite {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.detalh {
		min-height: 3.2rem;
		line-height: 1.4;
	}
	.detalh .ap-lien {
		display: flex;
		align-self: flex-start;
		padding-left: 0;
	}
	/* les liens du bas : discrets, en colonne, des cibles de 44 px */
	.liens {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding-top: 0.6rem;
		border-top: 1px solid var(--t-linha);
	}
	.liens .ap-lien {
		align-self: flex-start;
		padding-left: 0;
	}
	.liens .discret {
		color: var(--t-tinta-2);
		font-size: 0.9rem;
	}
	.nota-compte {
		max-width: 34rem;
		color: var(--t-tinta-2);
		line-height: 1.5;
	}
	.nota-compte .ap-lien {
		display: inline;
		padding: 0;
	}

	/* tablette debout : la reprise reste en grand, en tete (le choix 2B), et les
	   douze cases gardent leur grille de quatre, en plus grand */
	@container ecran (min-width: 600px) {
		.b-corps {
			--pad: 2.5rem;
			gap: 1.4rem;
			padding: 2rem var(--pad);
		}
		.gran {
			gap: 0.6rem;
			margin: -2rem calc(-1 * var(--pad)) 0;
			padding: 2.25rem var(--pad) 2rem;
		}
		.gran > :global(svg) {
			width: 7rem;
			height: 7rem;
		}
		.gran .r-titol {
			font-size: 1.6rem;
		}
		.gran .r-num {
			font-size: 2.6rem;
		}
		.gran .r-bouton {
			align-self: flex-start;
			width: auto;
			min-width: 16rem;
		}
		.graela {
			gap: 0.9rem;
		}
		.casa {
			aspect-ratio: 4 / 3;
		}
		.casa :global(svg) {
			width: 2.8rem;
			height: 2.8rem;
		}
		.c-num {
			font-size: 1.6rem;
		}
		.detalh {
			font-size: 1.1rem;
		}
	}
	/* ordinateur : panneau d appui. La reprise tient la colonne de gauche sur
	   toute la hauteur ; a droite, la grande grille 4 x 3 et sa legende */
	@container ecran (min-width: 840px) {
		.b-corps {
			--pad: 3rem;
			display: grid;
			grid-template-columns: minmax(18rem, 22rem) minmax(0, 1fr);
			grid-template-rows: auto auto 1fr;
			gap: 0;
			padding: 0;
		}
		.gran {
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			grid-column: 1;
			grid-row: 1 / span 3;
			gap: 0.8rem;
			margin: 0;
			padding: 2.5rem 2rem;
		}
		.gran > :global(svg) {
			width: 7rem;
			height: 7rem;
			margin-bottom: 1rem;
		}
		.gran .r-titol {
			font-size: 1.6rem;
		}
		.gran .r-barra {
			align-self: stretch;
		}
		/* le bouton suit la barre, sans etre pousse en bas de la colonne : la page
		   defile avec le site, et la colonne est aussi haute que la grille ; en bas,
		   il passait sous le bord de l ecran (verifie en ligne a 1280 x 800) */
		.gran .r-bouton {
			width: 100%;
			margin-top: 1rem;
		}
		/* sur grand ecran, la grille garde la taille de l ordinateur portable
		   (sinon les cases grandissent avec la largeur et la page s allonge) */
		.b-corps > h2,
		.graela,
		.suite {
			grid-column: 2;
			max-width: 52rem;
			margin-inline: var(--pad);
		}
		.b-corps > h2 {
			margin-top: 2.5rem;
			margin-bottom: 1rem;
		}
		.graela {
			grid-template-columns: repeat(4, 1fr);
			gap: 1rem;
		}
		.casa {
			aspect-ratio: 4 / 3;
		}
		.casa :global(svg) {
			width: 3.2rem;
			height: 3.2rem;
		}
		.c-num {
			font-size: 1.9rem;
		}
		.suite {
			align-self: start;
			margin-top: 1.5rem;
			margin-bottom: 2rem;
		}
	}
</style>
