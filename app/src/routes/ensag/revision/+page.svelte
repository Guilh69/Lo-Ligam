<script>
	// « Réviser et jouer » (Romain, 2026-12-05) : état de l'art et maquette. Idées
	// venues d'ailleurs (Anki, Paraulògic, Wordle, Connections, Math Garden…) pour
	// alimenter le cours sans en changer la structure. Rapport en haut de chaque
	// section, maquette vivante dessous. Rien n'est gardé : le vrai carnet n'est
	// pas touché (sauf lecture, si on le demande dans la bibliothèque).
	import AppHeader from '#lib/components/AppHeader.svelte';
	import Seance from '#lib/revision/Seance.svelte';
	import Bibliotheque from '#lib/revision/Bibliotheque.svelte';
	import LoMot from '#lib/revision/LoMot.svelte';
	import Rusc from '#lib/revision/Rusc.svelte';
	import QuatrePerQuatre from '#lib/revision/QuatrePerQuatre.svelte';
	import Croquis from '#lib/revision/Croquis.svelte';
	import AtelierSons from '#lib/revision/AtelierSons.svelte';
	import Ref from '#lib/revision/Ref.svelte';
	import { COMPARATIF, DECISIONS, EXISTANT, FAMILLES, LIMITES, NIVEAUX, PRINCIPES, PROPOSITIONS, RESUME, ROADMAP, SOURCES } from '#lib/revision/rapport.js';

	const SECTIONS = [
		['resume', 'Résumé'],
		['existant', 'Où on en est'],
		['science', 'Ce que dit la recherche'],
		['reviser', 'Réviser'],
		['bibliotheque', 'Bibliothèque'],
		['jeux', 'Jeux'],
		['sons', 'Sons'],
		['code', 'Code et intégration'],
		['route', 'Feuille de route'],
		['decisions', 'Décisions'],
		['sources', 'Sources et limites']
	];
	const de = (f) => PROPOSITIONS.filter((p) => p.id[0] === f);
</script>

<svelte:head>
	<title>Réviser et jouer · essai · Lo Ligam</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#snippet liste(famille)}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="defile" role="region" tabindex="0" aria-label="{FAMILLES[famille]} : tableau des propositions, défile sur les côtés">
	<table class="propositions">
		<caption class="sr">{FAMILLES[famille]} : propositions</caption>
		<thead><tr><th scope="col">N°</th><th scope="col">Proposition</th><th scope="col">État</th></tr></thead>
		<tbody>
			{#each de(famille) as p (p.id)}
				<tr>
					<th scope="row">{p.id}</th>
					<td><b>{p.titre}</b><br />{p.texte}</td>
					<td class="etat"><span class="pastille {p.etat === 'en maquette' ? 'maq' : p.etat === 'en croquis' ? 'cro' : 'etu'}">{p.etat}</span>{#if p.ou}<br /><span class="ou">{p.ou}</span>{/if}</td>
				</tr>
			{/each}
		</tbody>
	</table>
	</div>
{/snippet}

<div class="pagina">
	<div class="capcal"><AppHeader /></div>
	<main>
		<header class="cap">
			<h1>Réviser et jouer</h1>
			<p class="frasa">État de l'art et maquette, pour alimenter le cours avec ce qui se fait ailleurs : répétition à la Anki, bibliothèque des mots, jeux courts, sons soignés. Touche tout, ça marche. Rien n'est enregistré.</p>
			<nav class="sommaire" aria-label="Dans cette page">
				<ol>
					{#each SECTIONS as [id, nom] (id)}<li><a href="#{id}">{nom}</a></li>{/each}
				</ol>
			</nav>
		</header>

		<section id="resume" aria-labelledby="t-resume">
			<h2 id="t-resume">Résumé</h2>
			<p class="gros">{RESUME.objectif}</p>
			<p>{RESUME.constat}</p>
			<ul>
				{#each RESUME.apports as a (a)}<li>{a}</li>{/each}
			</ul>
		</section>

		<section id="existant" aria-labelledby="t-existant">
			<h2 id="t-existant">Où on en est</h2>
			<p>Avant de rien ajouter, ce que le site fait déjà, et l'écart.</p>
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<div class="defile" role="region" tabindex="0" aria-label="Ce qui existe déjà : tableau qui défile sur les côtés">
			<table class="grille">
				<thead><tr><th scope="col">Ce qui existe</th><th scope="col">Aujourd'hui</th><th scope="col">Ce qui manque</th></tr></thead>
				<tbody>
					{#each EXISTANT as e (e.quoi)}
						<tr><th scope="row">{e.quoi}<br /><span class="ou">{e.ou}</span></th><td>{e.etat}</td><td>{e.ecart}</td></tr>
					{/each}
				</tbody>
			</table>
			</div>
		</section>

		<section id="science" aria-labelledby="t-science">
			<h2 id="t-science">Ce que dit la recherche</h2>
			<p>La recherche a été faite sur le web, source par source ; chaque renvoi [n] dit son niveau de confiance en bas de la page. Les chiffres viennent des résumés vus, jamais d'un article lu en entier.</p>
			<ol class="principes">
				{#each PRINCIPES as p (p.id)}
					<li>
						<h3>{p.titre}</h3>
						<p>{p.texte} {#each p.refs as r (r)}<Ref id={r} />{/each}</p>
					</li>
				{/each}
			</ol>
			<h3>Ce qui se fait ailleurs</h3>
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<div class="defile" role="region" tabindex="0" aria-label="Ce qui se fait ailleurs : tableau qui défile sur les côtés">
			<table class="grille">
				<thead><tr><th scope="col">Qui</th><th scope="col">Comment ça marche</th><th scope="col">Ce qu'on en prend</th><th scope="col">Ce qu'on laisse</th></tr></thead>
				<tbody>
					{#each COMPARATIF as c (c.nom)}
						<tr><th scope="row">{c.nom} {#each c.refs as r (r)}<Ref id={r} />{/each}</th><td>{c.mecanique}</td><td>{c.prendre}</td><td>{c.laisser}</td></tr>
					{/each}
				</tbody>
			</table>
			</div>
		</section>

		<section id="reviser" aria-labelledby="t-reviser">
			<h2 id="t-reviser">Réviser</h2>
			<p>
				La séance emploie le vrai moteur de répétition du carnet, FSRS <Ref id="ts-fsrs" />, sur huit mots du module 1. Réponds, regarde la note déduite, change-la si tu veux, puis « Continuer ». Pour voir les cartes revenir, avance l'horloge de la maquette
				(« Avancer de 10 min », « Avancer d'un jour »). Essaie les deux façons de noter.
			</p>
			<div class="scene"><Seance /></div>
			<h3>Les propositions</h3>
			{@render liste('R')}
			<p class="note">Les paramètres personnels (R9) s'apprennent avec une brique en WebAssembly (du code très rapide dans le navigateur) qui demande une construction particulière <Ref id="fsrs-browser" />.</p>
		</section>

		<section id="bibliotheque" aria-labelledby="t-bibliotheque">
			<h2 id="t-bibliotheque">Bibliothèque des mots</h2>
			<p>Les mots des modules (environ 440) et les 260 phrases où on les rencontre, retrouvables. Tape « cossi », « solelh » ou « maison » ; ouvre la fiche d'un mot pour voir ses phrases ; essaie les filtres, la réglette « j'en suis à l'unité », et la rosace.</p>
			<div class="scene"><Bibliotheque /></div>
			<h3>Les propositions</h3>
			{@render liste('B')}
		</section>

		<section id="jeux" aria-labelledby="t-jeux">
			<h2 id="t-jeux">Jeux</h2>
			<p>Trois jeux de mots à jouer, cinq idées dessinées. Aucun classement, aucun chrono. Une seule limite ressemble à une vie : les six essais de Lo Mot, à trancher (voir les limites). Les mots viennent tous des modules du site : les vraies listes passeront par l'API de lo Congrès.</p>
			<div class="planche">
				<LoMot />
				<Rusc />
				<QuatrePerQuatre />
			</div>
			<h3>Cinq idées dessinées</h3>
			<Croquis />
			<h3>Les propositions</h3>
			{@render liste('J')}
			<p class="note">Un récit à embranchements peut s'écrire avec ink <Ref id="ink" />, un langage ouvert pour cela.</p>
		</section>

		<section id="sons" aria-labelledby="t-sons">
			<h2 id="t-sons">Sons</h2>
			<p>
				Tous les sons sont fabriqués par le navigateur : aucun fichier à charger. Le niveau est lu sur la vraie sortie. Sur iPhone, le commutateur silencieux peut couper le son <Ref id="webkit-silence" />
				; régler la session audio sur « lecture media » est la façon documentée de le garder <Ref id="audio-session" />, mais elle a varié d'une version à l'autre.
				Des sons enregistrés viendraient de sources à licences variables <Ref id="freesound" /> ; et pour de vraies voix occitanes, il n'existe pas encore de voix de synthèse publiée : le projet Aina n'en fournit qu'en catalan <Ref id="aina-tts" />.
			</p>
			<div class="scene"><AtelierSons /></div>
			<h3>Les propositions</h3>
			{@render liste('S')}
		</section>

		<section id="code" aria-labelledby="t-code">
			<h2 id="t-code">Code et intégration</h2>
			<p>
				Tout est ajouté sans toucher à l'existant : un dossier de modules (<code>lib/revision</code>) et cette page d'essai. Chaque règle est un petit module sans écran, avec ses essais ; les écrans ne font que montrer.
				Aucun glisser-déposer obligatoire <Ref id="wcag-glisser" />, cibles d'au moins 24 pixels, le minimum exigé <Ref id="wcag-cible" />, et 38 pour les puces ; 44 reste à viser. Sur Safari, les données d'un site peuvent s'effacer après sept jours sans visite <Ref id="safari-sept-jours" /> :
				demander un stockage persistant <Ref id="mdn-stockage" /> et rattacher le carnet au compte est un préalable avant d'ouvrir la séance au public.
			</p>
			{@render liste('Q')}
		</section>

		<section id="route" aria-labelledby="t-route">
			<h2 id="t-route">Feuille de route proposée</h2>
			<p>Cinq phases, chacune assez petite pour être faite, vue et mise en ligne avant la suivante. Modèle et effort sont donnés pour chaque phase.</p>
			<ol class="phases">
				{#each ROADMAP as ph (ph.phase)}
					<li>
						<h3>{ph.phase} · {ph.titre}</h3>
						<p class="meta">{ph.duree} · {ph.modele} · effort {ph.effort}</p>
						<p>{ph.livrable}</p>
						{#if ph.avancement}<p class="note"><b>Où on en est :</b> {ph.avancement}</p>{/if}
						<p class="ou">Propositions : {ph.items.join(', ')}</p>
					</li>
				{/each}
			</ol>
		</section>

		<section id="decisions" aria-labelledby="t-decisions">
			<h2 id="t-decisions">Décisions à prendre</h2>
			<p>Une à la fois, dans la discussion. Voici toutes celles qui se poseront, pour mémoire.</p>
			{#each DECISIONS as d (d.id)}
				<div class="decision">
					<h3>{d.id} · {d.question}</h3>
					{#if d.tranche}<p class="note"><b>Tranché :</b> {d.tranche}</p>{/if}
					<ul>
						{#each d.options as o (o.nom)}<li><b>{o.nom}</b> : {o.effet}</li>{/each}
					</ul>
					<p class="note">Mon conseil : {d.conseil}</p>
				</div>
			{/each}
		</section>

		<section id="sources" aria-labelledby="t-sources">
			<h2 id="t-sources">Sources et limites</h2>
			<h3>Ce que cette étude ne sait pas</h3>
			<ul>
				{#each LIMITES as l (l)}<li>{l}</li>{/each}
			</ul>
			<h3>Niveaux de confiance</h3>
			<dl class="niveaux">
				{#each Object.entries(NIVEAUX) as [k, t] (k)}<div><dt>{k === 'doc' ? 'Documentation' : k === 'resume' ? 'Résumé' : 'Source faible'}</dt><dd>{t}</dd></div>{/each}
			</dl>
			<h3>Les sources</h3>
			<ol class="sources">
				{#each SOURCES as s (s.id)}
					<li id="s-{s.id}">
						{#if s.url}<a href={s.url} rel="noopener noreferrer" target="_blank">{s.titre}</a>{:else}{s.titre}{/if}
						<span class="niv">({s.niveau === 'doc' ? 'documentation' : s.niveau === 'resume' ? 'résumé' : 'source faible'})</span>
						<br />{s.retenu}
					</li>
				{/each}
			</ol>
		</section>
	</main>
</div>

<style>
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.pagina {
		--marge: clamp(1rem, 4vw, 3rem);
		min-height: 100vh;
		color: var(--t-tinta);
		background: var(--t-fons);
	}
	.capcal {
		padding: 1.3rem var(--marge);
	}
	main {
		max-width: 72rem;
		margin: 0 auto;
		padding: 1rem var(--marge) 6rem;
		line-height: 1.55;
	}
	h1 {
		margin: 0;
		font-family: var(--font-heading);
		font-weight: 400;
		font-size: clamp(2.6rem, 6vw, 4.2rem);
		line-height: 1;
	}
	h2 {
		margin: 0 0 0.8rem;
		font-family: var(--font-heading);
		font-weight: 400;
		font-size: clamp(1.9rem, 3.8vw, 2.7rem);
		line-height: 1.05;
	}
	h3 {
		margin: 1.8rem 0 0.5rem;
		font-size: 1.1rem;
	}
	section {
		margin-top: 4rem;
		padding-top: 2.2rem;
		border-top: 1px solid var(--t-linha);
		scroll-margin-top: 1rem;
	}
	.frasa {
		max-width: 56ch;
		margin: 0.9rem 0 0;
		font-size: 1.15rem;
		color: var(--t-tinta-2);
	}
	.sommaire ol {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.4rem;
		margin: 1.6rem 0 0;
		padding: 0;
		list-style: none;
	}
	.sommaire a,
	.sources a {
		color: inherit;
		text-underline-offset: 0.2em;
	}
	.sommaire a {
		display: inline-block;
		min-height: 24px;
		padding: 0.15rem 0;
	}
	a:focus-visible {
		outline: 3px solid var(--t-aur-clar, #ffd98a);
		outline-offset: 2px;
	}
	p,
	li {
		max-width: 68ch;
	}
	.gros {
		font-size: 1.25rem;
		font-weight: 700;
	}
	.note {
		font-size: 0.92rem;
		color: var(--t-tinta-2);
	}
	.ou,
	.meta,
	.niv {
		font-size: 0.85rem;
		color: var(--t-tinta-2);
	}
	code {
		font-size: 0.9em;
	}
	.scene {
		margin: 1.4rem 0;
	}
	.planche {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(17rem, 25rem));
		gap: 1.5rem;
		align-items: start;
		margin: 1.4rem 0;
	}
	.principes,
	.phases {
		display: grid;
		gap: 0.2rem 3rem;
		grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr));
		margin: 1rem 0 0;
		padding: 0;
		list-style: none;
	}
	.principes li,
	.phases li {
		max-width: none;
		padding-bottom: 0.8rem;
		border-bottom: 1px solid var(--t-linha);
	}
	.principes h3,
	.phases h3 {
		margin-top: 0.8rem;
	}
	.principes p,
	.phases p {
		margin: 0.3rem 0;
	}
	table {
		width: 100%;
		margin: 0.8rem 0;
		border-collapse: collapse;
		font-size: 0.93rem;
	}
	th,
	td {
		padding: 0.55rem 0.8rem 0.55rem 0;
		border-bottom: 1px solid var(--t-linha);
		text-align: left;
		vertical-align: top;
	}
	thead th {
		font-size: 0.8rem;
		color: var(--t-tinta-2);
	}
	.propositions {
		margin-top: 0.4rem;
	}
	.propositions th[scope='row'] {
		width: 3.2rem;
		font-family: var(--font-heading);
		font-weight: 400;
		font-size: 1.1rem;
		color: var(--t-tinta);
	}
	.propositions .etat {
		width: 9rem;
	}
	.pastille {
		display: inline-block;
		padding: 0 0.5rem;
		border: 1px solid var(--t-tinta-2);
		border-radius: 999px;
		font-size: 0.78rem;
		white-space: nowrap;
	}
	.pastille.maq {
		border-color: var(--t-tinta);
		color: var(--t-fons);
		background: var(--t-tinta);
	}
	.pastille.cro {
		border-style: solid;
		border-width: 2px;
		border-color: var(--t-tinta);
	}
	.pastille.etu {
		border-style: dashed;
	}
	.defile {
		overflow-x: auto;
	}
	@media (max-width: 40rem) {
		.defile table {
			min-width: 36rem;
		}
	}
	.decision {
		margin-top: 1rem;
		padding-bottom: 0.8rem;
		border-bottom: 1px solid var(--t-linha);
	}
	.decision h3 {
		margin-top: 0.4rem;
	}
	.niveaux {
		margin: 0;
	}
	.niveaux div {
		display: flex;
		gap: 1rem;
		margin-bottom: 0.3rem;
	}
	.niveaux dt {
		flex: none;
		width: 8rem;
		font-weight: 700;
	}
	.niveaux dd {
		margin: 0;
	}
	.sources {
		padding-left: 1.6rem;
	}
	.sources li {
		max-width: none;
		margin-bottom: 0.6rem;
		font-size: 0.92rem;
		overflow-wrap: anywhere;
	}
</style>
