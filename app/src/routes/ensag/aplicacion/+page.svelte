<script>
	// Maquette de la future appli de leçons (2026-12-04) : six écrans, chacun en
	// deux versions (A et B), au format téléphone. Romain choisit une version par
	// écran et le dit dans la discussion : la page n'enregistre rien et n'est
	// branchée sur rien (ni base, ni compte, ni son). Mécaniques reprises des
	// références (jamais le style) : la carte d'explication courte de blas., le
	// chemin d'unités et la barre fine de Duolingo (sans mascotte, séries ni
	// récompenses), la scène de chaque unité annoncée par une image (uTalk).
	import { onMount } from 'svelte';
	import AppHeader from '#lib/components/AppHeader.svelte';
	import Telefon from './Telefon.svelte';
	import E1Acuelh from './E1Acuelh.svelte';
	import E2Camin from './E2Camin.svelte';
	import E3Leicon from './E3Leicon.svelte';
	import E4Revision from './E4Revision.svelte';
	import E5Bilanc from './E5Bilanc.svelte';
	import E6Font from './E6Font.svelte';
	import './aplicacion.css';

	// les étapes montrées de chaque version (la réglette au-dessus du téléphone)
	let etats = $state({
		'1A': 0, '1B': 0, '3A': 0, '3B': 0, '4A': 0, '5A': 0, '5B': 0, '6A': 0, '6B': 0,
		'1B_t': 0, '1B_o': 0, '3B_t': 0, '3B_o': 0, '5B_t': 0, '5B_o': 0, '6B_t': 0, '6B_o': 0
	});
	const ACUELH = ['Question', 'Je parle déjà', 'Famille', 'Arrivée', 'Autre pays', 'Curieux'];
	const LEIÇON = ['Écouter', 'Répéter', 'Lire', 'Jeu', 'Carte : dicton', 'Carte : lecture', 'Carte : ailleurs'];

	// clair ou sombre : les pages d'essai sont posées en clair par le site ; la
	// réglette permet de voir le sombre brun, et le thème d'avant revient en sortant
	let tèma = $state('clar');
	onMount(() => {
		const d = document.documentElement.dataset;
		const avant = d.tema;
		tèma = avant === 'sorne' ? 'sorne' : 'clar';
		return () => {
			d.tema = avant;
		};
	});
	function causirTèma(t) {
		tèma = t;
		document.documentElement.dataset.tema = t;
	}
</script>

<svelte:head>
	<title>L’appli de leçons, six écrans · essai · Lo Ligam</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="pagina">
	<div class="capçal"><AppHeader /></div>
	<main lang="fr">
		<header class="cap">
			<h1>L’appli de leçons</h1>
			<p class="frasa">
				Six écrans, deux versions chacun. <b>Romain a choisi le 5 décembre</b> : la version marquée « Retenue » de chaque écran, avec deux réglages (le bilan avant le défi ; pas de source pour le vocabulaire de base). Les six écrans retenus existent aussi sur tablette et sur ordinateur, et la tablette couchée se comporte comme l’ordinateur.
			</p>
			<p class="frasa petita">
				Les boutons au-dessus d’un téléphone montrent ses étapes ; tout ce qui est dans l’écran se touche, mais rien n’est branché (pas de son, pas de compte).
			</p>
			<!-- l'outil d'essai, neutre exprès : il ne fait pas partie des écrans -->
			<div class="reglete" role="group" aria-label="Thème de la page">
				<button type="button" aria-pressed={tèma === 'clar'} onclick={() => causirTèma('clar')}>Clair</button>
				<button type="button" aria-pressed={tèma === 'sorne'} onclick={() => causirTèma('sorne')}>Sombre</button>
			</div>
		</header>

		<section aria-labelledby="e1">
			<h2 id="e1"><span class="n">1</span> L’accueil</h2>
			<div class="parelh">
				<Telefon code="1A" titol="La liste" etats={ACUELH} bind:etat={etats['1A']} linha="Cinq réponses en liste sur le fond du site ; l’accueil choisi s’ouvre sur l’écran suivant.">
					<E1Acuelh version="A" bind:etat={etats['1A']} />
				</Telefon>
				<Telefon code="1B" retenu titol="Les tuiles" etats={ACUELH} bind:etat={etats['1B']} linha="Cinq tuiles de couleur, comme l’accueil du site ; la tuile touchée grandit et devient son accueil.">
					<E1Acuelh version="B" bind:etat={etats['1B']} />
				</Telefon>
			</div>
			<div class="sota">
				<Telefon code="1B" format="tauleta" titol="Les tuiles" etats={ACUELH} bind:etat={etats['1B_t']} linha="Les tuiles gagnent en taille, dans une colonne centrée ; l’accueil choisi s’ouvre toujours par-dessus.">
					<E1Acuelh version="B" bind:etat={etats['1B_t']} />
				</Telefon>
				<Telefon code="1B" format="ordenador" titol="Les tuiles" etats={ACUELH} bind:etat={etats['1B_o']} linha="La question et les tuiles à gauche ; l’accueil de la tuile touchée s’ouvre à droite, sans quitter la liste.">
					<E1Acuelh version="B" bind:etat={etats['1B_o']} />
				</Telefon>
			</div>
		</section>

		<section aria-labelledby="e2">
			<h2 id="e2"><span class="n">2</span> Le chemin et la reprise</h2>
			<div class="parelh">
				<Telefon code="2A" titol="Le chemin" linha="La reprise en tête, puis les douze scènes en chemin qu’on fait défiler, du fait vers l’à faire.">
					<E2Camin version="A" />
				</Telefon>
				<Telefon code="2B" retenu titol="La grille" linha="« Tu en étais là » en grand, à la couleur de l’unité ; les douze scènes tiennent en une grille qu’on touche.">
					<E2Camin version="B" />
				</Telefon>
			</div>
			<div class="sota">
				<Telefon code="2B" format="tauleta" titol="La grille" linha="« Tu en étais là » reste en grand, en tête ; les douze scènes gardent leur grille de quatre, en plus grand.">
					<E2Camin version="B" />
				</Telefon>
				<Telefon code="2B" format="ordenador" titol="La grille" linha="La reprise occupe toute la colonne de gauche ; les douze scènes forment une grande grille de quatre par trois.">
					<E2Camin version="B" />
				</Telefon>
			</div>
		</section>

		<section aria-labelledby="e3">
			<h2 id="e3"><span class="n">3</span> Une leçon, avec sa carte</h2>
			<div class="parelh">
				<Telefon code="3A" titol="Écran plein" etats={LEIÇON} bind:etat={etats['3A']} linha="Tout sur le fond du site, la barre fine seule en haut ; la carte entre deux phrases prend tout l’écran.">
					<E3Leicon version="A" bind:etat={etats['3A']} />
				</Telefon>
				<Telefon code="3B" retenu titol="Tête en couleur" etats={LEIÇON} bind:etat={etats['3B']} linha="Tête à la couleur de l’unité ; la carte monte du bas, par-dessus la phrase, puis s’écarte.">
					<E3Leicon version="B" bind:etat={etats['3B']} />
				</Telefon>
			</div>
			<div class="sota">
				<Telefon code="3B" format="tauleta" titol="Tête en couleur" etats={LEIÇON} bind:etat={etats['3B_t']} linha="Tête en couleur de bord à bord, exercice au centre ; la carte monte du bas, à la largeur de la colonne.">
					<E3Leicon version="B" bind:etat={etats['3B_t']} />
				</Telefon>
				<Telefon code="3B" format="ordenador" titol="Tête en couleur" etats={LEIÇON} bind:etat={etats['3B_o']} linha="La carte s’ouvre en feuille sur le côté droit, sous un voile ; la touche Échap la referme.">
					<E3Leicon version="B" bind:etat={etats['3B_o']} />
				</Telefon>
			</div>
		</section>

		<section aria-labelledby="e4">
			<h2 id="e4"><span class="n">4</span> La révision du jour</h2>
			<div class="parelh">
				<Telefon code="4A" titol="Une fiche à la fois" etats={['Fiche', 'Retournée']} bind:etat={etats['4A']} linha="Une phrase à la fois sur une pile de fiches : écouter, dire, retourner, puis dire si on l’avait.">
					<E4Revision version="A" bind:etat={etats['4A']} />
				</Telefon>
				<Telefon code="4B" retenu titol="Le carnet du jour" linha="Les six phrases du jour en liste ; on les prend dans l’ordre qu’on veut, chacune dit quand elle reviendra.">
					<E4Revision version="B" />
				</Telefon>
			</div>
			<div class="sota">
				<Telefon code="4B" format="tauleta" titol="Le carnet du jour" linha="La liste du jour se range dans une colonne centrée, plus aérée.">
					<E4Revision version="B" />
				</Telefon>
				<Telefon code="4B" format="ordenador" titol="Le carnet du jour" linha="La liste à gauche ; la phrase ouverte s’affiche en grand à droite, avec l’écoute et les deux réponses.">
					<E4Revision version="B" />
				</Telefon>
			</div>
		</section>

		<section aria-labelledby="e5">
			<h2 id="e5"><span class="n">5</span> Le bilan et le défi</h2>
			<div class="parelh">
				<Telefon code="5A" titol="Le bilan d’abord" etats={['Fin d’unité', 'Défi passé']} bind:etat={etats['5A']} linha="Ce que tu sais dire en tête, puis un défi proposé ; « Je le tente » et « Pas cette fois » à égalité.">
					<E5Bilanc version="A" bind:etat={etats['5A']} />
				</Telefon>
				<Telefon code="5B" retenu titol="L’échelle d’audace" etats={['Le bilan', 'Le défi', 'Défi passé']} bind:etat={etats['5B']} linha="Écran entier à la couleur de l’unité : d’abord ce que tu sais dire, puis le défi en grand ; on choisit soi-même entre un petit mot et une expression.">
					<E5Bilanc version="B" bind:etat={etats['5B']} />
				</Telefon>
			</div>
			<div class="sota">
				<Telefon code="5B" format="tauleta" titol="L’échelle d’audace" etats={['Le bilan', 'Le défi', 'Défi passé']} bind:etat={etats['5B_t']} linha="Même aplat de bord à bord, texte dans une colonne plus étroite et titre plus grand ; le bilan d’abord, puis le défi.">
					<E5Bilanc version="B" bind:etat={etats['5B_t']} />
				</Telefon>
				<Telefon code="5B" format="ordenador" titol="L’échelle d’audace" etats={['Le bilan', 'Le défi', 'Défi passé']} bind:etat={etats['5B_o']} linha="Le bilan « Tu sais dire maintenant » passe sur deux colonnes, et la carte du défi grandit.">
					<E5Bilanc version="B" bind:etat={etats['5B_o']} />
				</Telefon>
			</div>
		</section>

		<section aria-labelledby="e6">
			<h2 id="e6"><span class="n">6</span> D’où ça vient ?</h2>
			<div class="parelh">
				<Telefon code="6A" titol="Sources en pied" etats={['Explication', 'Signaler']} bind:etat={etats['6A']} linha="Les livres et les pages toujours visibles sous l’explication ; le signalement s’ouvre en dessous.">
					<E6Font version="A" bind:etat={etats['6A']} />
				</Telefon>
				<Telefon code="6B" retenu titol="Appels de note" etats={['Explication', 'Source', 'Signaler']} bind:etat={etats['6B']} linha="Un chiffre seulement après ce qui n’est pas de base ; sa source monte du bas, et le signalement vise cette phrase-là.">
					<E6Font version="B" bind:etat={etats['6B']} />
				</Telefon>
			</div>
			<div class="sota">
				<Telefon code="6B" format="tauleta" titol="Appels de note" etats={['Explication', 'Source', 'Signaler']} bind:etat={etats['6B_t']} linha="Le texte en colonne centrée ; la source monte toujours dans une feuille, à la largeur de la colonne.">
					<E6Font version="B" bind:etat={etats['6B_t']} />
				</Telefon>
				<Telefon code="6B" format="ordenador" titol="Appels de note" etats={['Explication', 'Source', 'Signaler']} bind:etat={etats['6B_o']} linha="Les notes passent dans la marge, comme dans un livre : la source reste à côté de sa phrase, et le signalement s’ouvre sous la note.">
					<E6Font version="B" bind:etat={etats['6B_o']} />
				</Telefon>
			</div>
		</section>
	</main>

</div>

<style>
	.pagina {
		--marge: clamp(1rem, 4vw, 3rem);
		min-height: 100vh;
		color: var(--t-tinta);
		background: var(--t-fons);
	}
	.capçal {
		padding: 1.3rem var(--marge);
	}
	main {
		max-width: 60rem;
		margin: 0 auto;
		padding: 1rem var(--marge) 9rem;
	}
	.cap {
		margin-bottom: 3rem;
	}
	h1 {
		margin: 0;
		font-family: var(--font-heading);
		font-weight: 400;
		font-size: clamp(2.2rem, 6vw, 3.6rem);
		line-height: 1.05;
	}
	.frasa {
		max-width: 54ch;
		margin: 0.9rem 0 0;
		font-size: 1.1rem;
		line-height: 1.5;
	}
	.petita {
		font-size: 0.98rem;
		color: var(--t-tinta-2);
	}
	section {
		padding: 2.5rem 0 3rem;
		border-top: 1px solid var(--t-linha);
	}
	section h2 {
		display: flex;
		align-items: baseline;
		gap: 0.7rem;
		margin: 0 0 1.5rem;
		font-size: 1.5rem;
	}
	.n {
		font-family: var(--font-heading);
		font-weight: 400;
		font-size: 2.6rem;
		color: var(--t-aur-gros);
	}
	.parelh {
		display: flex;
		flex-wrap: wrap;
		gap: 3rem 2.5rem;
	}
	/* tablette et ordinateur, sous les deux telephones */
	.sota {
		display: flex;
		flex-direction: column;
		gap: 3.5rem;
		margin-top: 3.5rem;
	}

	.reglete {
		display: inline-flex;
		gap: 3px;
		margin-top: 1.2rem;
		padding: 3px;
		border-radius: 6px;
		box-shadow: inset 0 0 0 1px var(--t-linha);
	}
	.reglete button {
		min-height: 40px;
		padding: 0.4rem 0.9rem;
		border: 0;
		border-radius: 4px;
		background: transparent;
		color: var(--t-tinta);
		font: 700 0.85rem/1 system-ui, sans-serif;
		cursor: pointer;
	}
	.reglete button[aria-pressed='true'] {
		background: var(--t-tinta);
		color: var(--t-fons);
	}
	.reglete button:focus-visible {
		outline: 2px solid var(--t-tinta);
		outline-offset: 2px;
	}
</style>
