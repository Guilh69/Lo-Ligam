<script>
	// Essai du nouvel accueil (2026-12-04) : le code de la maquette validée par Romain choix par choix les 3 et
	// 4 décembre (discussion « DA · maquettes de l'accueil de Lo Ligam » ; maquette dans
	// Lo_cap\Per_Romain\DA_et_socle\Maquettes_accueil_Lo_Ligam\accueil.html, qui fait foi). Page d'essai, pas
	// indexée : l'accueil public (routes/+page.svelte) et la palette du site ne changent pas avant l'accord de Romain.
	//
	// Tout le texte est dans la page ; le mouvement est fait de transitions CSS (acuelh-nou.css) : le défilement
	// déclenche, le temps joue (retouches de Romain du 2026-12-04 : une animation enclenchée va au bout, doucement).
	// Le script choisit l'étape de la carte et déclenche les apparitions ; mouvement réduit ou sans script : page fixe
	// et complète. Aussi : le thème forcé et la visite par l'adresse (pour les captures), « qui revient », les filets
	// du bandeau, et la tuile qui s'agrandit en page de sa rubrique.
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
		const plegaFilets = filets();
		// les animations : seulement si le CSS les joue (même condition que sa « Version animée »)
		const plegaAnim = reduit || !matchMedia('(prefers-reduced-motion: no-preference)').matches ? () => {} : animacions();
		return () => {
			plegaFilets();
			plegaAnim();
			html.classList.remove('acn-rub', 'acn-vt');
			delete html.dataset.acuelhVisita;
		};
	});

	// ——— Le bandeau : un filet entre deux mots d'une même ligne, jamais en début de ligne ———
	function filets() {
		const b = racina?.querySelector('.bandeau');
		if (!b) return () => {};
		const mots = /** @type {HTMLElement[]} */ ([...b.querySelectorAll('.bm')]);
		const mesura = () => {
			/** @type {number | null} */
			let linha = null;
			for (const m of mots) {
				m.classList.toggle('debut', m.offsetTop !== linha);
				linha = m.offsetTop;
			}
			b.classList.add('filets');
		};
		// la bande et chaque mot : un mot qui change de largeur (police chargée, apparition) peut changer les lignes
		const ro = new ResizeObserver(mesura);
		ro.observe(b);
		mots.forEach((m) => ro.observe(m));
		return () => ro.disconnect();
	}

	// ——— Le défilement déclenche, le temps joue (acuelh-nou.css, « Version animée ») ———
	// La carte : la position dans la piste choisit l'étape (0 haut de page, 1 introduction, 2 à 7 les parlers, 8 vue
	// d'ensemble) ; une marge (ISTERESI) évite le clignotement au seuil. Bornes en centièmes de la hauteur de l'écran,
	// mesurées depuis le haut de la piste : à mi-chemin entre les centres des anciennes étapes.
	const BORNAS = [6, 78, 134, 190, 246, 302, 358, 414];
	const ISTERESI = 3;
	// Les noms de villes (dans l'ordre de .noms) : 1 s'il tient entièrement dans l'écran à ce cadrage (vue d'ensemble,
	// les six parlers, la vue finale), mesuré à 1830 px, 390 px, et en tablette (768 × 1024, 1024 × 768).
	/** @type {Record<'pc' | 'tel' | 'tab', string[]>} */
	const NOMS = {
		pc: ['11001111', '11110001', '10110011', '10110011', '11110001', '11101001', '10010011'],
		tel: ['10000101', '10100101', '10010011', '10010011', '10100001', '11001001', '10010011'],
		tab: ['10000101', '10100001', '10010011', '10010011', '10100001', '11001001', '10010011']
	};
	// La file des apparitions : une seule à la fois ; durée de chacune (ms), carte comprise
	const DURADAS = /** @type {const} */ ([
		['.manifeste', 2800],
		['.chiffre', 1100],
		['.bloc', 2500],
		['.cit-photo', 900],
		['.citation blockquote', 1250],
		['.crida', 800]
	]);
	const DURADA_ETAPA = 2300;
	function animacions() {
		const r = racina;
		const piste = r?.querySelector('.carte-piste');
		const plateau = r?.querySelector('.plateau');
		if (!r || !piste || !plateau) return () => {};
		const pas = /** @type {HTMLElement[]} */ ([...r.querySelectorAll('.pas')]);
		const regs = [...r.querySelectorAll('.carte-svg .reg')];
		const noms = [...r.querySelectorAll('.carte-svg .noms text')];
		const mqTel = matchMedia('(max-width: 1100px)');
		const mqTab = matchMedia('(min-width: 561px) and (max-width: 1100px)');
		let etapa = -1;
		let darrier = 0;
		let raf = 0;
		let fin = 0; // fin du geste en cours (file des apparitions)
		const posaNoms = () => {
			const t = mqTab.matches ? 'tab' : mqTel.matches ? 'tel' : 'pc';
			const b = etapa <= 1 ? 0 : etapa - 1;
			noms.forEach((n, i) => n.classList.toggle('off', NOMS[t][i]?.[b] === '0'));
		};
		let finHaut = 0; // fin du départ (ou du retour) du haut de page et des limites
		/** @param {number} k */
		const posa = (k) => {
			const ara = performance.now();
			const ancian = etapa;
			// --dc : quand la caméra part. Elle attend que le texte précédent se soit effacé (0,45 s), sauf si les étapes
			// s'enchaînent vite (elle est déjà en route : elle repart tout de suite), et toujours que le haut de page et
			// les limites aient fini leur geste. --dh : au retour en haut, quand les limites se replient (le haut de page
			// suit), après la caméra si elle revient de loin.
			let dc = ancian >= 0 && ara - darrier < DURADA_ETAPA - 700 ? 0 : 0.45;
			let dh = 0.4;
			if (ancian === 0 && k >= 1) finHaut = ara + 1750;
			if (k >= 2) dc = Math.max(dc, (finHaut - ara) / 1000);
			if (k === 0 && ancian >= 2) dh = dc + 1.15;
			if (k === 0 && ancian >= 1) finHaut = ara + (dh + 1.6) * 1000;
			r.style.setProperty('--dc', dc.toFixed(2) + 's');
			r.style.setProperty('--dh', dh.toFixed(2) + 's');
			darrier = ara;
			etapa = k;
			r.dataset.etapa = String(k);
			r.classList.toggle('partit', k >= 1);
			pas.forEach((p, i) => {
				const e = i === k - 1 ? 'a' : i < k - 1 ? 'p' : 'f';
				// un texte resté invisible (d'avant en après, ou l'inverse) change de place sans mouvement
				if (p.dataset.e && p.dataset.e !== 'a' && e !== 'a' && p.dataset.e !== e) {
					p.classList.add('net');
					requestAnimationFrame(() => requestAnimationFrame(() => p.classList.remove('net')));
				}
				p.dataset.e = e;
			});
			regs.forEach((g, i) => g.classList.toggle('on', k === i + 2 || k === 8));
			posaNoms();
			fin = Math.max(fin, ara + DURADA_ETAPA);
		};
		const mesura = () => {
			raf = 0;
			const s = (-piste.getBoundingClientRect().top / (plateau.clientHeight || innerHeight)) * 100;
			let k = etapa;
			if (k < 0) k = BORNAS.filter((b) => s >= b).length;
			else {
				while (k < 8 && s > BORNAS[k] + ISTERESI) k++;
				while (k > 0 && s < BORNAS[k - 1] - ISTERESI) k--;
			}
			if (k !== etapa) posa(k);
		};
		const surDefil = () => {
			if (!raf) raf = requestAnimationFrame(mesura);
		};
		const surTalha = () => {
			posaNoms();
			surDefil();
		};
		mesura();
		fin = 0;
		// l'étape de départ est posée sans mouvement ; les transitions ensuite
		requestAnimationFrame(() => requestAnimationFrame(() => r.classList.add('pret')));
		addEventListener('scroll', surDefil, { passive: true });
		addEventListener('resize', surTalha);
		// au clavier, un lien du haut de page reçoit le focus alors qu'il est parti : on remonte
		const haut = r.querySelector('.haut');
		const surFocus = () => {
			if (etapa > 0) scrollTo({ top: scrollY + piste.getBoundingClientRect().top, behavior: 'instant' });
		};
		haut?.addEventListener('focusin', surFocus);

		// les apparitions : à l'entrée dans l'écran, chacune à son tour
		/** @type {number[]} */
		const minutas = [];
		/** @param {Element} el @param {number} d */
		const planifica = (el, d) => {
			const ara = performance.now();
			const t = Math.max(ara, fin);
			fin = t + d;
			minutas.push(
				window.setTimeout(() => {
					const b = el.getBoundingClientRect();
					// passé hors de l'écran avant son tour : il se montre sans mouvement et ne fait pas attendre les autres
					if (b.bottom < 0 || b.top > innerHeight) {
						el.classList.add('net', 'vu');
						fin -= d;
					} else el.classList.add('vu');
				}, t - ara)
			);
		};
		const io = new IntersectionObserver(
			(entradas) => {
				for (const en of entradas) {
					if (!en.isIntersecting) continue;
					io.unobserve(en.target);
					let d = DURADAS.find(([sel]) => en.target.matches(sel))?.[1] ?? 900;
					// une scène dure jusqu'à son dernier mot ou trait : titre 0,8 s, puis la lecture sur 1,4 s, puis 0,6 s
					const sc = en.target.matches('.scene') ? en.target : en.target.querySelector('.scene');
					if (sc) {
						const n = +getComputedStyle(sc).getPropertyValue('--n') || 1;
						const ks = [...sc.querySelectorAll('[style*="--k"]')].map((e) => +getComputedStyle(e).getPropertyValue('--k') || 0);
						d = Math.max(d, Math.round((0.8 + (Math.max(0, ...ks) / n) * 1.4 + 0.65) * 1000));
					}
					planifica(en.target, d);
				}
			},
			{ rootMargin: '0px 0px -15% 0px' }
		);
		for (const [sel] of DURADAS) r.querySelectorAll(sel).forEach((el) => io.observe(el));
		return () => {
			removeEventListener('scroll', surDefil);
			removeEventListener('resize', surTalha);
			haut?.removeEventListener('focusin', surFocus);
			cancelAnimationFrame(raf);
			minutas.forEach(clearTimeout);
			io.disconnect();
		};
	}

	// ——— La tuile touchée s'agrandit et devient la page de sa rubrique (View Transition du même document) ———
	// Sans la fonction ou en mouvement réduit : changement instantané.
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
			!document.startViewTransition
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

		<!-- II. Mots d'oc : les mots posés, la traduction dessous -->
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
