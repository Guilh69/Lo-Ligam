<script>
	// Essai du nouvel accueil (2026-12-04) : le code de la maquette validée par Romain choix par choix les 3 et
	// 4 décembre (discussion « DA · maquettes de l'accueil de Lo Ligam » ; maquette dans
	// Lo_cap\Per_Romain\DA_et_socle\Maquettes_accueil_Lo_Ligam\accueil.html, qui fait foi). Page d'essai, pas
	// indexée : l'accueil public (routes/+page.svelte) et la palette du site ne changent pas avant l'accord de Romain.
	//
	// Tout le texte est dans la page ; le mouvement est en CSS seul (acuelh-nou.css), lié au défilement, avec une page
	// fixe et complète en mouvement réduit et dans Firefox. Le seul script : le thème forcé et la visite par l'adresse
	// (pour les captures), « qui revient », et la tuile qui s'agrandit en page de sa rubrique.
	// Adresse : ?t=clair ou ?t=brun force le thème ; ?v=revient ou ?v=premiere force la visite ; ?reduit=1 montre
	// la page fixe.
	import { onMount, flushSync } from 'svelte';
	import { page } from '$app/state';
	import MenuVel from '#lib/components/MenuVel.svelte';
	import { VISIO } from '#lib/data/planSite.js';
	import carta from './carta.svg?raw';
	import logo from './logo.svg?raw';
	import crotz from './crotz.svg?raw';
	import figParla from './fig-parla.svg?raw';
	import figApren from './fig-apren.svg?raw';
	import figAmassa from './fig-amassa.svg?raw';
	import { PARLARS, INTRO, BANDEL, MANIFEST, XIFRAS, RUBRICAS, CITACION } from './donadas.js';
	import './acuelh-nou.css';

	const FIGS = { parla: figParla, apren: figApren, amassa: figAmassa };

	/** @typedef {(typeof RUBRICAS)[number]} Rubrica */
	/** @typedef {{ oc: string, href?: string, aviat?: boolean, sota?: string }} Pòrta */

	/** @type {HTMLDivElement | null} */
	let racina = $state(null);
	/** @type {'clair' | 'brun' | null} null : le thème du site */
	let tema = $state(null);
	/** @type {'premiere' | 'revient'} */
	let visita = $state('premiere');
	let reduit = $state(false);
	let menuDobèrt = $state(false);
	/** @type {HTMLButtonElement | null} */
	let botonMenu = $state(null);
	/** @param {Rubrica} r @returns {Pòrta[]} */
	const pòrtas = (r) => r.portes;
	/** @param {string} id */
	const fig = (id) => FIGS[/** @type {keyof typeof FIGS} */ (id)];

	// Qui revient : un navigateur qui a déjà vu l'accueil (mémorisé ici, rien n'est envoyé). Décidé avant le premier
	// affichage par le script de départ (src/app.html), posé sur <html data-acuelh-visita> que lit le CSS ; la visite
	// garde son mode pendant toute la session (un rechargement ne la fait pas « revenir »).
	// À relier plus tard au parcours (leçon commencée) au passage en public.
	const CLAU_VIST = 'lo-ligam-acuelh-vist';
	const CLAU_SESSION = 'lo-ligam-acuelh-visita';
	onMount(() => {
		const html = document.documentElement;
		const q = page.url.searchParams;
		const t = q.get('t');
		if (t === 'clair' || t === 'brun') tema = t;
		reduit = q.get('reduit') === '1';
		const v = q.get('v');
		let mode = v === 'revient' || v === 'premiere' ? v : html.dataset.acuelhVisita;
		if (!v) {
			try {
				mode = sessionStorage.getItem(CLAU_SESSION) || (localStorage.getItem(CLAU_VIST) === '1' ? 'revient' : 'premiere');
				sessionStorage.setItem(CLAU_SESSION, mode);
				localStorage.setItem(CLAU_VIST, '1');
			} catch {}
		}
		visita = mode === 'revient' ? 'revient' : 'premiere';
		html.dataset.acuelhVisita = visita;
		return () => {
			html.classList.remove('acn-rub', 'acn-vt');
			delete html.dataset.acuelhVisita;
		};
	});

	// ——— La tuile touchée s'agrandit et devient la page de sa rubrique (View Transition du même document) ———
	// Sans la fonction, en mouvement réduit ou sans animation liée au défilement : changement instantané.
	/** @type {Rubrica | null} la rubrique ouverte */
	let dobèrta = $state(null);
	/** @type {HTMLDivElement | null} */
	let rubEl = $state(null);
	/** @type {HTMLDivElement | null} la tête de la page de rubrique */
	let teste = $state(null);
	function calme() {
		return (
			reduit ||
			matchMedia('(prefers-reduced-motion: reduce)').matches ||
			!document.startViewTransition ||
			!(window.CSS && CSS.supports('animation-timeline', 'view()'))
		);
	}
	/**
	 * Change l'état ; avec la transition, l'ancienne vue est figée avant `fn`, la nouvelle après `fn` puis `apres`.
	 * @param {() => void} fn @param {() => void} [apres] */
	function bascula(fn, apres) {
		if (calme()) {
			flushSync(fn);
			return Promise.resolve();
		}
		const html = document.documentElement;
		html.classList.add('acn-vt');
		const vt = document.startViewTransition(() => {
			flushSync(fn);
			apres?.();
		});
		return vt.finished.finally(() => html.classList.remove('acn-vt'));
	}
	/** @param {MouseEvent & { currentTarget: HTMLAnchorElement }} ev @param {Rubrica} r */
	function dobrir(ev, r) {
		// Sans script, le lien mène à la vraie page de la rubrique ; ctrl-clic aussi
		if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return;
		ev.preventDefault();
		const tuile = /** @type {HTMLElement} */ (ev.currentTarget.closest('.bloc'));
		tuile.style.viewTransitionName = 'rub';
		bascula(
			() => {
				tuile.style.viewTransitionName = '';
				dobèrta = r;
				document.documentElement.classList.add('acn-rub');
			},
			() => teste && (teste.style.viewTransitionName = 'rub')
		).then(() => {
			if (teste) teste.style.viewTransitionName = '';
			rubEl?.focus({ preventScroll: true });
		});
	}
	function tampar() {
		const r = dobèrta;
		if (!r || !racina) return;
		const tuile = /** @type {HTMLElement} */ (racina.querySelector('#' + r.id));
		if (teste && !calme()) teste.style.viewTransitionName = 'rub';
		bascula(
			() => {
				dobèrta = null;
				document.documentElement.classList.remove('acn-rub');
			},
			() => (tuile.style.viewTransitionName = 'rub')
		).then(() => {
			tuile.style.viewTransitionName = '';
			/** @type {HTMLElement | null} */ (tuile.querySelector('a.entrer'))?.focus({ preventScroll: true });
		});
	}
</script>

<svelte:head>
	<title>Lo Ligam · essai de l'accueil</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<!-- Les trois verbes : chaque lettre prend l'or au survol (la lettre d'or sort de derrière un cache) -->
{#snippet braisa(t)}<span aria-hidden="true">{#each [...t] as c, i (i)}{#if c === ' '}{' '}{:else}<span class="lt">{c}<span class="or"><span>{c}</span></span></span>{/if}{/each}</span>{/snippet}

<svelte:window onkeydown={(e) => dobèrta && e.key === 'Escape' && tampar()} />

<div class="acn" bind:this={racina} data-t={tema} class:reduit>
	<main id="contengut" inert={!!dobèrta}>
		<!-- I. La carte de nuit, puis les six parlers : une seule scène épinglée -->
		<section class="carte-piste" data-id="carte" id="carte" aria-label="Ouverture : la carte de l’Occitanie et ses six parlers" lang="fr">
			<div class="plateau">
				<div class="fond-nuit" aria-hidden="true"><i></i><i></i><span class="etincelles"><b></b><b></b><b></b><b></b></span></div>
				<div class="calque">
					<header class="bar">
						<a class="marque" href="/" aria-label="Lo Ligam, acuèlh" lang="oc">{@html logo}<span>Lo Ligam</span></a>
						<div class="bar-d">
							<a class="bt bt-bar" href={VISIO} lang="oc">Reservar un cors</a>
							<button type="button" class="lk menu" lang="oc" bind:this={botonMenu} aria-haspopup="dialog" aria-expanded={menuDobèrt} onclick={() => (menuDobèrt = !menuDobèrt)}>Menú</button>
						</div>
					</header>
					<div class="corps">
						<div class="zone-texte">
							<div class="haut">
								<h1 class="lime hero-titol" lang="oc">
									<span class="cache"><span class="rev" style="--j:0"><a href="#parla" aria-label="Se parla.">{@render braisa('Se parla.')}</a></span></span>
									<span class="cache"><span class="rev" style="--j:1"><a href="#apren" aria-label="S’apren.">{@render braisa('S’apren.')}</a></span></span>
									<span class="cache"><span class="rev" style="--j:2"><a href="#amassa" aria-label="Amassa.">{@render braisa('Amassa.')}</a></span></span>
								</h1>
								<div class="pe-nou">
									<p class="hero-sub" lang="oc">Benvenguda dins ton ligam amb lo mond occitan. D’ont que siás, aicí siès en çò tieu.</p>
									<div class="hero-acts"><a class="bt" href="/carta" lang="oc">Dobrir la carta</a><a class="lk" href="/apren" lang="oc">Aprene l’occitan</a></div>
								</div>
								<div class="pe-revient">
									<div class="hero-acts"><a class="bt bt-gros" href="/aprene" lang="oc">Contunhar</a><a class="lk" href={VISIO} lang="oc">Reservar un cors</a></div>
								</div>
							</div>
							<article class="pas pas-intro" lang="oc"><h2 class="lime">{INTRO.titol}</h2><p class="pas-txt">{INTRO.txt}</p></article>
							{#each PARLARS as p, i (p.nom)}
								<article class="pas" style="--i:{i}" lang="oc"><h2 class="lime">{p.nom}</h2><p class="pas-vilas">{p.vilas}</p><p class="pas-txt">{p.txt}</p></article>
							{/each}
						</div>
						<div class="zone-carte" role="img" aria-label="Carte de l’Occitanie : 304 villes et villages en étoiles, avec les rivières, la côte et le contour des six parlers (gascon, lengadocian, provençal, lemosin, auvernhat, vivaroaupenc). Chaque parler s’éclaire à son tour, décrit dans le texte voisin.">{@html carta}</div>
					</div>
				</div>
			</div>
		</section>

		<!-- II. Mots d'oc : le bandeau suit le défilement -->
		<section class="bandeau" data-id="bandeau" aria-label={BANDEL.titol} lang="oc">
			<ul class="bandeau-rail">
				{#each BANDEL.mots as [oc, fr] (oc)}
					<li class="bm">{oc}<small lang="fr">{fr}</small></li>
				{/each}
			</ul>
		</section>

		<!-- III. Qui : le manifeste ; les mots s'allument à la vitesse de la lecture, la croix se construit avec les trois idées -->
		<section class="manifeste" data-id="manifeste" aria-labelledby="t-manif" lang="oc">
			<h2 id="t-manif" class="lime"><span class="cache"><span class="rev">Qu’es aquò, Lo Ligam ?</span></span></h2>
			<div class="manifeste-cors scene" style="--n:{MANIFEST.length}">
				<p class="m-texte">{#each MANIFEST as [m, cle], k (k)}{#if k}{' '}{/if}{#if cle}<span class="cle"><span class="w" style="--k:{k}">{m}</span></span>{:else}<span class="w" style="--k:{k}">{m}</span>{/if}{/each}</p>
				<div lang="fr" style="display:contents">{@html crotz}</div>
			</div>
		</section>

		<!-- IV. Chiffres : un chiffre, sa phrase, sa source -->
		<section class="chiffres" data-id="chiffres" aria-label="Chifras" lang="oc">
			<div class="chiffres-grille">
				{#each XIFRAS as x (x.lib)}
					<div class="chiffre">
						<p class="ch-num">{#if x.environ}<span class="appr" aria-hidden="true">≈</span><span class="vh">pròche de </span>{/if}{x.num}</p>
						<p class="ch-lib">{x.lib}</p>
						<p class="ch-note">{@html x.nota}</p>
						<p class="ch-font">{x.font} {#if x.avans}<span lang="fr">{x.avans}</span>{/if}<a href={x.ligam} rel="noopener" lang="fr">{x.titol}</a></p>
					</div>
				{/each}
			</div>
		</section>

		<!-- V. Les trois rubriques : tuiles numérotées ; la tuile touchée s'agrandit et devient la page de sa rubrique -->
		<div data-id="blocs">
			{#each RUBRICAS as r (r.id)}
				<section class="bloc scene {r.c}" id={r.id} style="--n:{r.sota.length}" aria-labelledby="t-{r.id}" lang="oc">
					<div>
						<p class="bloc-num">{r.num}</p>
						<h2 id="t-{r.id}" class="lime"><span class="cache"><span class="rev">{r.titol}</span></span></h2>
						<p class="bloc-sota">{#each r.sota as m, k (k)}{#if k}{' '}{/if}<span class="w" style="--k:{k}">{m}</span>{/each}</p>
						<ul class="portes">
							{#each pòrtas(r) as po (po.oc)}
								<li>{#if po.aviat}<span class="bientot">{po.oc}</span><small>aviat</small>{:else}<a href={po.href}>{po.oc}</a>{#if po.sota}<small>{po.sota}</small>{/if}{/if}</li>
							{/each}
						</ul>
						<a class="lk entrer" href={r.href} onclick={(e) => dobrir(e, r)}>Dintrar</a>
					</div>
					{@html fig(r.id)}
				</section>
			{/each}
		</div>

		<!-- VI. Citation : la photo du site en pleine largeur, la citation dessous, sur le fond uni -->
		<section class="citation" data-id="fin" aria-label="Citacion" lang="oc">
			<figure class="cit-photo"><img src="/acuelh/erau.webp" srcset="/ensag/acuelh/erau-800.webp 800w, /ensag/acuelh/erau-1200.webp 1200w, /acuelh/erau.webp 1500w" sizes="100vw" alt="Une falaise de calcaire et la plaine boisée, vues par une ouverture dans la roche." lang="fr" width="1500" height="2173" loading="lazy" decoding="async" /></figure>
			<blockquote><p>{#each CITACION.vers as v (v)}<span class="vers">{v}</span>{/each}</p><cite class="vers-cite">{CITACION.autor}, <i>{CITACION.obra}</i>, {CITACION.an}</cite></blockquote>
		</section>

		<!-- VII. Appel : le visage du professeur arrive ici, au moment de réserver -->
		<section class="crida" data-id="fin" id="crida" aria-labelledby="t-crida" lang="oc">
			<figure><img src="/acuelh/romain.webp" alt="Romain, ton professeur, souriant devant une arche de pierre et un pic rocheux" lang="fr" width="480" height="600" loading="lazy" decoding="async" /><figcaption>ton professor</figcaption></figure>
			<div>
				<h2 id="t-crida" class="lime"><span class="cache"><span class="rev">Prèst·a per començar&nbsp;?</span></span></h2>
				<div class="crida-acts"><a class="bt" href={VISIO}>Reservar un primièr cors</a><a class="lk" href="/aprene">Començar sol·a</a></div>
			</div>
		</section>
	</main>

	<!-- La page d'une rubrique, ouverte depuis sa tuile -->
	<div class="rub" bind:this={rubEl} hidden={!dobèrta} role="dialog" aria-modal="true" aria-labelledby="rub-t" tabindex="-1" lang="oc">
		{#if dobèrta}
			<div class="rub-tete {dobèrta.c}" bind:this={teste}>
				<button type="button" class="lk rub-retour" onclick={tampar}>Tornar a l’acuèlh</button>
				<p class="bloc-num">{dobèrta.num}</p>
				<h2 id="rub-t" class="lime">{dobèrta.titol}</h2>
				<p class="bloc-sota">{dobèrta.sota.join(' ')}</p>
			</div>
			<div class="rub-corps">
				<ul class="portes rub-portes">
					{#each pòrtas(dobèrta) as po (po.oc)}
						<li>{#if po.aviat}<span class="bientot">{po.oc}</span><small>aviat</small>{:else}<a href={po.href}>{po.oc}</a>{#if po.sota}<small>{po.sota}</small>{/if}{/if}</li>
					{/each}
				</ul>
				<a class="lk" href={dobèrta.href}>{dobèrta.tota}</a>
			</div>
		{/if}
	</div>
</div>

<MenuVel bind:dobèrt={menuDobèrt} lang="oc" boton={botonMenu} />
