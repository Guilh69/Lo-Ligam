<script>
	// COPIE D’ESSAI (2026-12-05) : les retouches de Romain du 5 décembre (caméra continue, rien n’attend ce qu’on ne voit
	// plus, fondu de la carte, croix 02, réseau 03), montrées sur /ensag/acuelh sans toucher l’accueil public, qui garde
	// #lib/acuelh-nou. Au feu vert de Romain, ces fichiers remplacent ceux de acuelh-nou et ce dossier disparaît. Seuls
	// changent ici Acuelh.svelte, acuelh-nou.css, fig-amassa.svg et fabrica-ligams.mjs ; le reste est lu dans acuelh-nou.
	//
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
	import AppHeader from '#lib/components/AppHeader.svelte';
	import { VISIO, PLAN } from '#lib/data/planSite.js';
	import { lang as langStore, tria } from '#lib/stores/lang.svelte.js';
	import { iniciar, txt, ligam, lista, edicion } from '#lib/edicion/edicion.svelte.js';
	import { editar } from '#lib/edicion/editar.svelte.js';
	import { segments } from '#lib/edicion/marcat.js';
	import { CLE as CLE_CAMIN, relire } from '#lib/camin/progression.js';
	import * as T from '#lib/acuelh-nou/textes.js';
	// le relief doré (fabrica-fons.mjs) : une image légère, son adresse versionnée par Vite
	import relief from '#lib/acuelh-nou/relief-or.webp';
	// La carte (carta.svg, ~175 ko) n'est envoyée qu'une fois : dans le HTML rendu par le serveur. Le paquet du
	// navigateur ne la contient pas (« #carta-acuelh » vaut '' côté navigateur, package.json) ; l'hydratation garde le
	// SVG déjà là ({@html} ne recrée pas un contenu rendu par le serveur). Arrivée par un lien interne (pas de rendu
	// serveur) : la carte se charge à part, avant le départ de la caméra (onMount).
	import CARTA from '#carta-acuelh';
	let carta = $state(CARTA ? CARTA.replace('__RELIEF__', relief) : '');
	import crotz from '#lib/acuelh-nou/crotz.svg?raw';
	import figParla from '#lib/acuelh-nou/fig-parla.svg?raw';
	import figApren from '#lib/acuelh-nou/fig-apren.svg?raw';
	import figAmassa from './fig-amassa.svg?raw';
	import { PARLARS, XIFRAS, RUBRICAS, LISTAS_BANDEL, QUALQUES_MOTS } from '#lib/acuelh-nou/donadas.js';
	import './acuelh-nou.css';

	const FIGS = { parla: figParla, apren: figApren, amassa: figAmassa };
	// la fin du dessin de chaque tuile (s) : son dernier départ et sa durée (--d, --u dans le SVG)
	/** @param {string} svg */
	const fiDessenh = (svg) => Math.max(0, ...[...svg.matchAll(/--d:([\d.]+)s(?:;--u:([\d.]+)s)?/g)].map((m) => +m[1] + (m[2] ? +m[2] : 0.12)));
	const FI_FIGS = { parla: 0, apren: fiDessenh(figApren), amassa: fiDessenh(figAmassa) };

	/** @typedef {(typeof RUBRICAS)[number]} Rubrica */
	/** @typedef {{ oc: string, href?: string, aviat?: boolean, sota?: boolean, desc?: string }} Pòrta */

	// Les textes : ceux que Romain modifie sur place viennent de la base (clés acuelh.*, mêmes clés que l'ancien
	// accueil quand le texte est le même ; filet de secours lib/data/elements-filet.json), les autres de textes.js.
	// edicion : l'édition sur place s'ouvre seulement sur l'accueil public (après le passage en public) ; sur
	// l'essai, lecture seule : il n'écrit jamais les textes de l'accueil. Chaque texte porte use:editar (sa clé),
	// qui ne fait rien hors du mode d'édition.
	/** @type {{ elements?: any[], edicion?: boolean }} */
	let { elements = [], edicion: ambEdicion = false } = $props();
	const lèvaEdicion = iniciar('acuelh', elements, { lectura: !ambEdicion });
	$effect(() => () => lèvaEdicion?.());
	// Six langues, comme l'ancien accueil : la langue choisie, sinon le français, sinon l'occitan. Noms de lieux
	// et mots du bandeau restent en occitan, avec leur glose dans la langue choisie (en français quand on lit l'occitan).
	let lg = $derived(langStore.current);
	// Les places du premier cours, comme sur l'ancien accueil : Romain les tient par « Editar » (acuelh.crida.places).
	// Vide : rien ne s'affiche ; 1 et plus : « 3 places » dans le bouton ; 0 : le bouton mène à la liste d'attente
	// (acuelh.crida.espera, le questionnaire d'avant le premier cours), avec « cours complet ».
	let nbPlaces = $derived.by(() => {
		const v = txt('acuelh.crida.places');
		const brut = String(v?.oc || v?.fr || '').trim();
		return /^\d{1,3}$/.test(brut) ? Number(brut) : null;
	});
	let complet = $derived(nbPlaces === 0);
	let esOc = $derived(lg === 'oc');
	let autraLang = $derived(esOc ? 'fr' : lg);
	/** @param {any} v */
	const tr = (v) => (esOc ? v?.oc : v?.[lg] || v?.fr || v?.oc) || '';
	/** @param {any} v la langue de ce qu'affiche tr(v) */
	const lgDe = (v) => (esOc ? 'oc' : v?.[lg] ? lg : v?.fr ? 'fr' : 'oc');
	/** @param {any} v */
	const autra = (v) => v?.[autraLang] || v?.fr || v?.oc || '';
	/** @param {string} clau */
	const t = (clau) => tr(txt(clau));
	/** @param {string} clau */
	const tl = (clau) => lgDe(txt(clau));
	/** un texte en mots, chacun avec sa marque *or* (le manifeste, les phrases des tuiles) @param {string} s */
	const mots = (s) => segments(s).flatMap((p) => p.t.trim().split(/\s+/).filter(Boolean).map((m) => ({ m, aur: p.aur })));
	// le nom d'une porte : celui du plan du site (même nom dans le menu et le pied de page)
	const PORTAS_PLAN = PLAN.flatMap((c) => c.grops.flatMap((g) => g.items));
	/** @param {Pòrta} po */
	const nomPorta = (po) => {
		const p = PORTAS_PLAN.find((x) => x.oc === po.oc || (po.href && x.href === po.href && !/^Anem/.test(x.oc)));
		return p ? { v: tr(p), l: lgDe(p) } : { v: po.oc, l: 'oc' };
	};
	// les deux portes de la fin (choix C de Romain, 2026-12-05) : leurs noms, ceux du plan du site
	let pVisio = $derived(nomPorta({ oc: 'Corses en visio', href: VISIO }));
	let pParcors = $derived(nomPorta({ oc: 'Lo parcors', href: '/aprene' }));
	// le bandeau : la liste choisie par Romain (francitan ou Max Roqueta), comme l'ancien accueil
	let bandelCausida = $derived(/roquet|rouquet/i.test(String(txt('acuelh.bandel.causida').oc || txt('acuelh.bandel.causida').fr || '')) ? 'roqueta' : 'francitan');
	// la forme française d'usage d'où part l'apparition : entre parenthèses, sinon le mot sans son article
	/** @param {string} fr */
	const usatge = (fr) => /\(([^)]+)\)/.exec(fr)?.[1] ?? fr.replace(/^(le |la |les |l’|l')/i, '');
	let motsBandel = $derived(lista(LISTAS_BANDEL[/** @type {keyof typeof LISTAS_BANDEL} */ (bandelCausida)]).map((e) => ({ clau: e.clau, oc: e.oc ?? '', glosa: autra(e), us: usatge(e.fr ?? e.oc ?? '') })));
	let manifest = $derived(mots(t('acuelh.manifest.tèxt')));
	/** @param {Rubrica} r */
	const sota = (r) => mots(t(`acuelh.mondes.${r.clau}.sota`)).map((x) => x.m);

	/** @type {HTMLDivElement | null} */
	let racina = $state(null);
	/** @type {'clair' | 'brun' | null} null : le thème du site */
	let tema = $state(null);
	/** @type {'premiere' | 'revient'} */
	let visita = $state('premiere');
	let reduit = $state(false);
	// La photo s’ouvre comme une fenêtre, puis les vers s’y posent (choix A de Romain, 2026-12-05, entre trois essais :
	// la fenêtre, le zoom entre les mots, le mot en creux) : 3,6 s dans la file
	const FOTO_MS = 3600;
	// l'en-tête : transparent sur la carte de nuit, plein dès qu'elle est passée
	let capçalSolid = $state(false);
	/** @param {Rubrica} r @returns {Pòrta[]} */
	const pòrtas = (r) => r.portes;
	/** @param {string} id */
	const fig = (id) => FIGS[/** @type {keyof typeof FIGS} */ (id)];

	// La page d'une rubrique ouverte : tout le reste devient inerte (clavier, lecteur d'écran), le pied de page et
	// « Tornar amont » du gabarit compris, et l'en-tête (rendus hors de ce composant)
	$effect(() => {
		if (!dobèrta) return;
		const defòra = /** @type {HTMLElement[]} */ ([...document.querySelectorAll('footer.site-footer, button.amont, .acn-capçal')]);
		const avans = defòra.map((el) => el.inert);
		for (const el of defòra) el.inert = true;
		return () => defòra.forEach((el, i) => (el.inert = avans[i]));
	});

	// Qui revient : une leçon du parcours est commencée sur cet appareil (progression de « Parcours, lot 1 »,
	// lib/camin, lue seulement ; rien n'est envoyé). « Contunhar » ne paraît qu'alors. Décidé avant le premier
	// affichage par le script de départ (src/app.html, même règle), posé sur <html data-acuelh-visita> que lit le CSS.
	onMount(() => {
		const html = document.documentElement;
		const q = page.url.searchParams;
		const th = q.get('t');
		if (th === 'clair' || th === 'brun') tema = th;
		reduit = q.get('reduit') === '1';
		const v = q.get('v');
		let mode = v === 'revient' || v === 'premiere' ? v : html.dataset.acuelhVisita;
		if (!v) {
			try {
				mode = Object.keys(relire(localStorage.getItem(CLE_CAMIN) ?? '').lecons).length > 0 ? 'revient' : 'premiere';
			} catch {}
		}
		visita = mode === 'revient' ? 'revient' : 'premiere';
		html.dataset.acuelhVisita = visita;
		const plegaFilets = filets();
		const plegaTitol = titolALaColonna();
		// l'en-tête : sa hauteur réserve sa place en haut de la carte ; plein dès que la carte est passée. Version fixe
		// (mouvement réduit, ?reduit=1) : le texte défile sous l'en-tête, qui devient plein dès qu'on quitte le haut
		const piste = racina?.querySelector('.carte-piste');
		const capçal = /** @type {HTMLElement | null} */ (racina?.querySelector('.acn-capçal') ?? null);
		const animat = matchMedia('(prefers-reduced-motion: no-preference)');
		let hCapçal = -1;
		const mesuraCapçal = () => {
			const h = Math.round(capçal?.getBoundingClientRect().height ?? 0);
			if (h !== hCapçal) racina?.style.setProperty('--capçal-h', (hCapçal = h) + 'px');
			capçalSolid = reduit || !animat.matches ? scrollY > 8 : (piste?.getBoundingClientRect().bottom ?? 0) <= h;
		};
		mesuraCapçal();
		addEventListener('scroll', mesuraCapçal, { passive: true });
		addEventListener('resize', mesuraCapçal);
		animat.addEventListener('change', mesuraCapçal);
		let plegaAnim = () => {};
		let plegaCel = () => {};
		let partit = false;
		const partir = () => {
			if (partit) return;
			// les animations : seulement si le CSS les joue (même condition que sa « Version animée »)
			plegaAnim = reduit || !matchMedia('(prefers-reduced-motion: no-preference)').matches ? () => {} : animacions();
			plegaCel = cel(() => reduit || !matchMedia('(prefers-reduced-motion: no-preference)').matches);
		};
		// la carte vient du rendu serveur ; arrivée par un lien interne : on la charge d'abord
		if (racina?.querySelector('.carte-svg')) partir();
		else
			import('#lib/acuelh-nou/carta.svg?raw').then((m) => {
				if (partit) return;
				carta = m.default.replace('__RELIEF__', relief);
				flushSync();
				partir();
			});
		return () => {
			partit = true;
			plegaFilets();
			plegaTitol();
			removeEventListener('scroll', mesuraCapçal);
			removeEventListener('resize', mesuraCapçal);
			animat.removeEventListener('change', mesuraCapçal);
			plegaAnim();
			plegaCel();
			html.classList.remove('acn-rub', 'acn-vt');
			delete html.dataset.acuelhVisita;
		};
	});

	// ——— Les trois verbes du haut de page tiennent dans leur colonne ———
	// (Romain, 2026-12-05 : en français, « S'apprend. » et « Rassemble. » mordaient sur la carte.) La taille de la
	// feuille reste celle de l'occitan ; seulement si le verbe le plus large dépasse la colonne, la police se réduit
	// d'autant (--titol-fs). Relu quand la colonne change de largeur, quand le texte change (langue, édition) et une
	// fois les polices chargées.
	function titolALaColonna() {
		const h1 = /** @type {HTMLElement | null} */ (racina?.querySelector('.hero-titol') ?? null);
		// la colonne : celle de la grille du haut de page (le titre, lui, s'élargit à son contenu)
		const col = /** @type {HTMLElement | null} */ (h1?.closest('.zone-texte') ?? null);
		if (!h1 || !col) return () => {};
		let raf = 0;
		const mesura = () => {
			raf = 0;
			h1.style.removeProperty('--titol-fs');
			const dispo = col.clientWidth;
			const fs = parseFloat(getComputedStyle(h1).fontSize);
			const rg = document.createRange();
			let max = 0;
			for (const a of h1.querySelectorAll('a')) {
				rg.selectNodeContents(a);
				max = Math.max(max, rg.getBoundingClientRect().width);
			}
			if (dispo && max > dispo) h1.style.setProperty('--titol-fs', Math.floor(fs * (dispo / max) * 0.97) + 'px');
		};
		const demanda = () => {
			if (!raf) raf = requestAnimationFrame(mesura);
		};
		mesura();
		const ro = new ResizeObserver(demanda);
		ro.observe(col);
		const mo = new MutationObserver(demanda);
		mo.observe(h1, { subtree: true, childList: true, characterData: true });
		document.fonts?.ready.then(demanda);
		return () => {
			ro.disconnect();
			mo.disconnect();
			cancelAnimationFrame(raf);
		};
	}

	// ——— Le ciel : les étoiles des villages quittent la carte et restent derrière la bande des mots ———
	// (Romain, 2026-12-05 : garder un ciel étoilé de la carte à la bande, comme sur l'accueil public, lib/acuelh/motor.js)
	// Quand la carte s'en va, ses 304 étoiles (.e1, .e2, .e3 de carta.svg) se détachent et s'écartent en douceur
	// jusqu'à leur place dans le ciel, toujours de l'écran ; elles y restent, petites, blanches, au fond, derrière la
	// bande des mots (qui passe devant elles), et scintillent lentement (opacité). Le ciel ne déborde jamais sous la
	// bande : il s'efface avec elle. Une toile fixe, dessinée seulement quand on la voit ; rien ailleurs.
	// Mouvement réduit : pas d'envol ni de scintillement, les étoiles sont fixes et paraissent avec la bande.
	// Thème clair : pas de ciel (des étoiles blanches sur fond clair ne se verraient pas), la carte garde ses étoiles.
	/** @param {() => boolean} fixe */
	function cel(fixe) {
		const r = racina;
		const cv = /** @type {HTMLCanvasElement | null} */ (r?.querySelector('canvas.cel') ?? null);
		const plateau = r?.querySelector('.plateau');
		const band = r?.querySelector('.bandeau');
		const svg = /** @type {SVGSVGElement | null} */ (r?.querySelector('.carte-svg') ?? null);
		const ctx = cv?.getContext('2d');
		if (!r || !cv || !plateau || !band || !svg || !ctx) return () => {};
		const paths = /** @type {SVGPathElement[]} */ ([...svg.querySelectorAll('.e1,.e2,.e3')]);
		const base = paths.map((el) => +getComputedStyle(el).opacity || 1);
		let graine = 11;
		const aleat = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
		const borna = (/** @type {number} */ v) => Math.min(1, Math.max(0, v));
		// chaque étoile : sa place sur la carte (unités de carta.svg), sa place dans le ciel (fraction de l'écran :
		// la carte étirée à tout l'écran et secouée, pour que le ciel garde l'écho de l'Occitanie), sa lumière
		const estelas = paths.flatMap((el, i) => {
			const gros = el.classList.contains('e1') ? 1.3 : el.classList.contains('e2') ? 1 : 0.8;
			return [...(el.getAttribute('d') ?? '').matchAll(/M(-?[\d.]+) (-?[\d.]+)/g)].map((m) => ({
				i,
				x: +m[1],
				y: +m[2],
				u: 0.03 + 0.94 * borna(+m[1] / 1000 + (aleat() - 0.5) * 0.3),
				v: 0.04 + 0.92 * borna(+m[2] / 604 + (aleat() - 0.5) * 0.4),
				a: 0.38 + aleat() * 0.45,
				rc: (0.5 + aleat() * 0.5) * gros,
				w: 0.35 + aleat() * 0.6,
				f: aleat() * 6.3
			}));
		});
		let W = 0;
		let H = 0;
		let raf = 0;
		let actiu = false;
		/** @type {number[]} demi-épaisseur des étoiles de la carte (unités) */
		let rm = [];
		const talha = () => {
			const dpr = Math.min(devicePixelRatio || 1, 2);
			W = innerWidth;
			H = innerHeight;
			cv.width = Math.round(W * dpr);
			cv.height = Math.round(H * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		};
		const sombre = () => {
			const m = getComputedStyle(r).backgroundColor.match(/\d+(\.\d+)?/g)?.map(Number) ?? [0, 0, 0];
			return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2] < 110;
		};
		/** @param {number} k */
		const opacCarta = (k) => paths.forEach((el, i) => (el.style.opacity = k >= 1 ? '' : String(k * base[i])));
		/** @param {number} t */
		const image = (t) => {
			raf = 0;
			const f = fixe();
			const pr = plateau.getBoundingClientRect();
			const bas = band.getBoundingClientRect().bottom;
			// p : la part du départ de la carte (0 : elle est encore là ; 1 : partie aux trois quarts d'un écran)
			const p = borna(-pr.top / (H * 0.75));
			const vist = p > 0 && bas > 0 && sombre();
			opacCarta(vist ? (f ? 1 - p : 1 - borna(p * 6)) : 1);
			if (!vist) {
				if (actiu) {
					actiu = false;
					ctx.clearRect(0, 0, W, H);
					cv.style.visibility = 'hidden';
				}
				return;
			}
			if (!actiu) {
				actiu = true;
				cv.style.visibility = '';
				rm = paths.map((el) => (parseFloat(getComputedStyle(el).strokeWidth) || 4) / 2);
			}
			ctx.clearRect(0, 0, W, H);
			const e = f ? 1 : p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
			const m = e < 1 ? svg.getScreenCTM() : null;
			const s = t / 1000;
			for (const q of estelas) {
				let x = q.u * W;
				let y = q.v * H;
				let rad = q.rc;
				let al = q.a * (1 - 0.45 * e * (0.5 + 0.5 * Math.sin(s * q.w + q.f)));
				let g = 255;
				let b = 255;
				if (m) {
					const mx = m.a * q.x + m.c * q.y + m.e;
					const my = m.b * q.x + m.d * q.y + m.f;
					x = mx + (x - mx) * e;
					y = my + (y - my) * e;
					rad = rm[q.i] * m.a + (rad - rm[q.i] * m.a) * e;
					al = base[q.i] + (al - base[q.i]) * e;
					g = 175 + 80 * e;
					b = 52 + 203 * e;
				}
				if (f) al *= p;
				// le ciel s'arrête au bas de la bande, en fondu
				al *= borna((bas - y) / 70);
				if (al < 0.02) continue;
				ctx.fillStyle = `rgba(255,${g | 0},${b | 0},${al.toFixed(3)})`;
				ctx.beginPath();
				ctx.arc(x, y, rad, 0, 6.2832);
				ctx.fill();
			}
			if (!f) raf = requestAnimationFrame(image);
		};
		const demanda = () => {
			if (!raf) raf = requestAnimationFrame(image);
		};
		const surTalha = () => {
			talha();
			demanda();
		};
		talha();
		cv.style.visibility = 'hidden';
		demanda();
		addEventListener('scroll', demanda, { passive: true });
		addEventListener('resize', surTalha);
		return () => {
			removeEventListener('scroll', demanda);
			removeEventListener('resize', surTalha);
			cancelAnimationFrame(raf);
			opacCarta(1);
		};
	}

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
	// une tuile grandit en bande en BLOC_CREIS secondes (acuelh-nou.css, .bloc-fons), avant son texte et son dessin
	const BLOC_CREIS = 0.95;
	function animacions() {
		const r = racina;
		const piste = r?.querySelector('.carte-piste');
		const plateau = r?.querySelector('.plateau');
		if (!r || !piste || !plateau) return () => {};
		const pas = /** @type {HTMLElement[]} */ ([...r.querySelectorAll('.pas')]);
		const regs = [...r.querySelectorAll('.carte-svg .reg')];
		let etapa = -1;
		let raf = 0;
		let fin = 0; // fin de l’apparition en cours (file des apparitions)
		// fin du geste de la carte en cours : la file ne l’attend que si la carte est encore à l’écran (Romain, 2026-12-05 :
		// descendu vite, le manifeste restait éteint, sans sa croix, le temps que la carte finisse un geste qu’on ne voyait plus)
		let finCarta = 0;
		// Aux étapes des parlers (2 à 7), le parler allumé reste seul au premier plan : relief, rivières et noms des autres
		// villes s'atténuent (acuelh-nou.css, data-parlar, opacité seulement) ; ses villes restent nettes. Tout revient
		// à l'étape 8. Posé à l'arrivée de la caméra, jamais en vol : la bascule repeint toute la carte, et en plein
		// trajet elle faisait perdre des images à la caméra (mesuré à la molette, 2026-12-05).
		const posaParlar = () => {
			if (etapa >= 2 && etapa <= 7) r.dataset.parlar = String(etapa - 2);
			else delete r.dataset.parlar;
		};

		// ——— La caméra : menée image par image sur le seul transform du dessin, par une trajectoire douce (quintique, à
		// secousse minimale) qui finit en DURADA_CAM au cadrage de l'étape, à vitesse nulle, sans dépasser ni rebondir.
		// Quand l'étape change en chemin, une nouvelle trajectoire part de la position, de la vitesse et de l'accélération
		// du moment : la caméra garde son élan et infléchit sa course au lieu de repartir de zéro. Si elle est déjà en
		// train de se poser, elle infléchit aussi sa course, sans pause (caméra continue, 2026-12-05). Le cadrage vient du CSS (on le lit) ; à l'arrêt le style posé ici est
		// retiré. will-change reste permanent (CSS) : promouvoir la carte à chaque départ coûtait une image de 0,1 s, et
		// Chrome la retrame nette à l'arrêt (comparée au même cadrage sans transform : même netteté). Le premier plan, le parler et son texte
		// arrivent quand elle est posée : une seule chose bouge à la fois (le crochet cam.noms, aux trois quarts du
		// trajet, reste libre). Essayé d'abord : un ressort amorti critique, dont la traîne
		// trop longue le faisait repartir avant de s'être posé.
		const svg = /** @type {SVGSVGElement | null} */ (r.querySelector('.carte-svg'));
		// Au téléphone (barre d'onglets en bas, 40rem et moins), la vue d'ensemble du haut de page se loge entière entre
		// le texte et la barre, sans le toucher : sa taille et sa place dépendent de la hauteur du texte (langue, police),
		// donc mesurées ici (--sc0, --ox0, --oy0, lues par acuelh-nou.css). Ailleurs, le calcul de la feuille seul.
		const telefon = matchMedia('(max-width: 40rem)');
		const hautTexte = /** @type {HTMLElement | null} */ (r.querySelector('.haut'));
		const ajustaCarta = () => {
			const vars = ['--sc0', '--ox0', '--oy0', '--barra'];
			if (!telefon.matches || !svg || !hautTexte) {
				vars.forEach((v) => r.style.removeProperty(v));
				return;
			}
			// la vraie hauteur de la barre d'onglets (ses libellés passent sur deux lignes dans certaines langues)
			const barra = document.querySelector('.onglets-bas');
			const hb0 = barra ? Math.round(barra.getBoundingClientRect().height) : 0;
			if (hb0) r.style.setProperty('--barra', hb0 + 'px');
			const pb = plateau.getBoundingClientRect();
			const hb = hautTexte.getBoundingClientRect().bottom - parseFloat(getComputedStyle(hautTexte).paddingBottom) - pb.top;
			const w = parseFloat(getComputedStyle(svg).width);
			const vb = svg.viewBox.baseVal;
			const prop = vb && vb.width ? vb.height / vb.width : 0.6118;
			if (!w || !pb.height) return;
			const marge = 16;
			const dispo = pb.height - hb - 2 * marge;
			// jamais plus grande qu'avant (0,4167 : la largeur de la colonne), jamais minuscule
			const sc = Math.max(0.22, Math.min(0.4167, dispo / (w * prop)));
			r.style.setProperty('--sc0', sc.toFixed(4));
			r.style.setProperty('--ox0', ((pb.width - w * sc) / 2).toFixed(1) + 'px');
			r.style.setProperty('--oy0', (hb + marge + Math.max(0, dispo - w * prop * sc) / 2).toFixed(1) + 'px');
		};
		ajustaCarta();
		const roCarta = new ResizeObserver(ajustaCarta);
		if (hautTexte) roCarta.observe(hautTexte);
		roCarta.observe(plateau);
		const barraOnglets = document.querySelector('.onglets-bas');
		if (barraOnglets) roCarta.observe(barraOnglets);
		telefon.addEventListener('change', ajustaCarta);
		// secondes : assez long pour que les étapes enchaînées à la molette la trouvent encore en route
		const DURADA_CAM = 1.7;
		// Caméra continue (Romain, 2026-12-05) : une étape qui arrive pendant une course l’infléchit, même quand la caméra se
		// pose déjà ; plus de pause marquée entre deux courses. Elle ne se pose qu’au bout de la dernière.
		// Défilement rapide (Romain, 2026-12-05 : « afficher les dialectes rapidement plutôt que de faire un freeze ») :
		// quand les étapes s'enchaînent vite (moins de RAPIDA_MS entre deux, ou plusieurs d'un coup), la caméra part tout
		// de suite, sans attente ni pause, en une course plus courte, et le parler s'allume sans attendre qu'elle se pose.
		const DURADA_RAPIDA = 0.85;
		const ENCHAINA_MS = 1200; // posée depuis moins que ça, elle repart sans attendre que le texte s’efface
		const RAPIDA_MS = 450; // à la molette posée (un cran toutes les 0,1 à 0,2 s) les étapes viennent toutes les 0,5 à 1,2 s
		const RAPIDA_SUITA_MS = 700; // juste après une course rapide, le parler s'allume encore tout de suite
		const RAPIDA_HAUT_MS = 700; // au sortir du haut (étapes 0 et 1), plus large : la caméra y attend le départ du haut
		/** @typedef {[number, number, number]} Cadratge échelle, décalage x, décalage y (px) */
		/** @typedef {[number, number, number, number, number, number]} Coef */
		/** @typedef {{ t0: number, c: Coef[], id: number, fi: Cadratge, D: number }} Plan */
		const cam = {
			/** @type {Cadratge} */ x: [1, 0, 0],
			/** @type {Cadratge} */ v: [0, 0, 0],
			/** @type {Cadratge} */ a: [0, 0, 0],
			/** @type {Plan | null} */ plan: null,
			id: 0, // numéro de l'étape visée : seule la trajectoire qui y mène fait arriver le parler
			bolega: false,
			arribat: true,
			raf: 0,
			minuta: 0,
			posada: 0, // instant où elle s'est posée pour la dernière fois
			nomsArribats: true,
			/** @type {(() => void) | null} les noms du nouveau cadre, aux trois quarts du trajet */
			noms: null,
			/** @type {(() => void) | null} le parler et son texte, quand la caméra est posée */
			arribada: null
		};
		/** position, vitesse, accélération (par unité de u) @param {Coef} c @param {number} u */
		const val = (c, u) => [
			c[0] + u * (c[1] + u * (c[2] + u * (c[3] + u * (c[4] + u * c[5])))),
			c[1] + u * (2 * c[2] + u * (3 * c[3] + u * (4 * c[4] + u * 5 * c[5]))),
			2 * c[2] + u * (6 * c[3] + u * (12 * c[4] + u * 20 * c[5]))
		];
		/** une trajectoire sur un axe, de x0 (vitesse v0, accélération a0) à x1, posée à vitesse nulle ; tol : dépassement
		 * toléré (invisible). Un élan qui ferait dépasser la cible davantage est réduit juste ce qu'il faut (jamais de rebond,
		 * jamais de vitesse coupée d'un coup).
		 * @param {number} x0 @param {number} v0 @param {number} a0 @param {number} x1 @param {number} tol @param {number} D durée (s)
		 * @returns {Coef} */
		const coef = (x0, v0, a0, x1, tol, D) => {
			const d = x1 - x0;
			/** @type {Coef} */
			let c = [x0, 0, 0, 10 * d, -15 * d, 6 * d];
			for (const f of [1, 0.85, 0.7, 0.55, 0.4, 0.25, 0.1, 0]) {
				const V = v0 * D * f;
				const A = a0 * D * D * f;
				c = [x0, V, A / 2, 10 * d - 6 * V - 1.5 * A, -15 * d + 8 * V + 1.5 * A, 6 * d - 3 * V - 0.5 * A];
				let depassa = false;
				for (let i = 1; i <= 24 && !depassa; i++) depassa = (val(c, i / 24)[0] - x1) * Math.sign(d || 1) > tol;
				if (!depassa) break;
			}
			return c;
		};
		/** @returns {Cadratge} */
		const legís = () => {
			const m = svg ? getComputedStyle(svg).transform : 'none';
			if (!m || m === 'none') return [1, 0, 0];
			const n = m.slice(m.indexOf('(') + 1, -1).split(',').map(Number);
			return [n[0], n[4], n[5]];
		};
		/** @param {Cadratge} x */
		const pausa = (x) => {
			if (svg) svg.style.transform = `matrix(${x[0]},0,0,${x[0]},${x[1]},${x[2]})`;
		};
		/** le cadrage que le CSS donne à l'étape en cours @returns {Cadratge} */
		const cadratge = () => {
			if (!svg) return [1, 0, 0];
			const ara = svg.style.transform;
			svg.style.transform = '';
			const c = legís();
			svg.style.transform = ara;
			return c;
		};
		/** distance (sans unité) entre deux cadrages @param {Cadratge} a @param {Cadratge} b */
		const distància = (a, b) => (Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2])) / (innerWidth || 1) + Math.abs(a[0] - b[0]) / (b[0] || 1);
		const arribanNoms = () => {
			cam.nomsArribats = true;
			const f = cam.noms;
			cam.noms = null;
			f?.();
		};
		const arriba = () => {
			arribanNoms();
			cam.arribat = true;
			const f = cam.arribada;
			cam.arribada = null;
			f?.();
		};
		/** l'état de la caméra à l'instant ara ; rend l'avancement u (0 à 1) de la trajectoire @param {number} ara */
		const estat = (ara) => {
			const p = cam.plan;
			if (!p) return 1;
			const D = p.D;
			const u = Math.min(1, Math.max(0, (ara - p.t0) / 1000 / D));
			for (let i = 0; i < 3; i++) {
				const [x, v, a] = val(p.c[i], u);
				cam.x[i] = x;
				cam.v[i] = u < 1 ? v / D : 0;
				cam.a[i] = u < 1 ? a / (D * D) : 0;
			}
			return u;
		};
		/** fin d'une trajectoire : posée au cadrage de l'étape (style retiré), ou en attente de son prochain départ */
		const arrèsta = () => {
			cancelAnimationFrame(cam.raf);
			cam.raf = 0;
			cam.bolega = false;
			cam.posada = performance.now();
			const p = cam.plan;
			cam.plan = null;
			cam.v = [0, 0, 0];
			cam.a = [0, 0, 0];
			if (p && p.id !== cam.id) {
				cam.x = [...p.fi];
				pausa(cam.x);
				return;
			}
			if (svg) svg.style.transform = '';
			cam.x = legís();
			if (!cam.arribat) arriba();
		};
		/** @param {number} ara */
		const imatge = (ara) => {
			const id = cam.plan?.id;
			const u = estat(ara);
			pausa(cam.x);
			if (id === cam.id && !cam.nomsArribats && u >= 0.75) arribanNoms();
			if (u >= 1) arrèsta();
			else cam.raf = requestAnimationFrame(imatge);
		};
		/** une trajectoire vers le cadrage de l'étape, depuis l'état du moment @param {boolean} [rapida] course courte */
		const part = (rapida = false) => {
			cam.minuta = 0;
			if (!svg) return;
			const ara = performance.now();
			estat(ara);
			const fi = cadratge();
			const D = rapida ? duradaRapida : DURADA_CAM;
			cam.plan = { t0: ara, id: cam.id, fi, D, c: [0, 1, 2].map((i) => coef(cam.x[i], cam.v[i], cam.a[i], fi[i], i ? innerWidth * 0.006 : fi[0] * 0.006, D)) };
			cam.bolega = true;
			if (!cam.raf) cam.raf = requestAnimationFrame(imatge);
		};
		/** avant de changer d'étape : la caméra garde sa place (immobile, elle est posée là où le CSS la tenait) */
		const tèn = () => {
			if (cam.bolega || cam.minuta || !svg || svg.style.transform) return;
			cam.x = legís();
			cam.v = [0, 0, 0];
			cam.a = [0, 0, 0];
			pausa(cam.x);
		};
		/** après le changement d'étape : vers le nouveau cadrage @param {number} dc attente au départ (s) @param {boolean} sensMoviment
		 * @param {boolean} [rapida] défilement rapide : départ immédiat, course courte */
		const vira = (dc, sensMoviment, rapida = false) => {
			cam.id++;
			cam.arribat = false;
			cam.nomsArribats = false;
			clearTimeout(cam.minuta);
			cam.minuta = 0;
			const ara = performance.now();
			if (sensMoviment) {
				cancelAnimationFrame(cam.raf);
				cam.raf = 0;
				cam.bolega = false;
				cam.plan = null;
				arrèsta();
				return;
			}
			const p = cam.plan;
			if (rapida) {
				if (cam.bolega && p && distància(p.fi, cadratge()) < 0.006) p.id = cam.id;
				else if (!cam.bolega && distància(cam.x, cadratge()) < 4e-4) arrèsta();
				else part(true);
				return;
			}
			if (cam.bolega && p) {
				// déjà en route vers ce cadrage (aller-retour d'étape) : elle garde sa course
				if (distància(p.fi, cadratge()) < 0.006) p.id = cam.id;
				// en route ou en train de se poser : elle infléchit sa course vers le nouveau cadrage (vitesse et élan gardés)
				else part();
				return;
			}
			if (distància(cam.x, cadratge()) < 4e-4) {
				arrèsta();
				return;
			}
			if (dc > 0) cam.minuta = window.setTimeout(part, dc * 1000);
			else part();
		};

		let finHaut = 0; // fin du départ (ou du retour) du haut de page et des limites
		let darrierCambi = -1e9; // instant du dernier changement d'étape (défilement rapide)
		// la course rapide dure trois fois l'écart entre les deux derniers changements (0,85 à 1,7 s) : la caméra ne touche
		// jamais au but avant l'étape suivante, donc ne marque pas d'arrêt (molette au téléphone, un cran toutes les 0,1 s)
		let duradaRapida = DURADA_RAPIDA;
		let enRapida = false;
		/** @param {number} k */
		const posa = (k) => {
			const ara = performance.now();
			const ancian = etapa;
			// --dc : quand la caméra part. Elle attend que le texte précédent se soit effacé (0,45 s), sauf si elle est
			// déjà en route (elle infléchit sa course tout de suite) ou posée depuis peu (on défile : pas de pause entre deux
			// courses, Romain, 2026-12-05), et toujours que
			// le haut de page et les limites aient fini leur geste. --dh : au retour en haut, quand les limites se replient
			// (le haut de page suit), après la caméra si elle revient de loin.
			let dc = cam.bolega || ara - cam.posada < ENCHAINA_MS ? 0 : 0.45;
			let dh = 0.4;
			if (ancian === 0 && k >= 1) finHaut = ara + 1750;
			if (k >= 2) dc = Math.max(dc, (finHaut - ara) / 1000);
			if (k === 0 && ancian >= 2) dh = dc + 1.15;
			if (k === 0 && ancian >= 1) finHaut = ara + (dh + 1.6) * 1000;
			const ecart = ara - darrierCambi;
			const rapida = ancian >= 0 && (Math.abs(k - ancian) >= 2 || ecart < (ancian <= 1 ? RAPIDA_HAUT_MS : RAPIDA_MS));
			// le parler s'allume tout de suite en course rapide, et encore à l'étape qui la suit de près (dernier cran)
			const tot = rapida || (enRapida && ecart < RAPIDA_SUITA_MS);
			enRapida = rapida;
			duradaRapida = ecart < RAPIDA_HAUT_MS ? Math.min(DURADA_CAM, Math.max(DURADA_RAPIDA, (ecart * 3) / 1000)) : DURADA_RAPIDA;
			darrierCambi = ara;
			if (rapida) dc = 0;
			r.style.setProperty('--dc', dc.toFixed(2) + 's');
			r.style.setProperty('--dh', dh.toFixed(2) + 's');
			tèn();
			etapa = k;
			r.dataset.etapa = String(k);
			r.classList.toggle('partit', k >= 1);
			// ce qui part, tout de suite : l'ancien texte, l'ancien parler, les noms qui sortent du cadre
			pas.forEach((p, i) => {
				const e = i === k - 1 ? 'a' : i < k - 1 ? 'p' : 'f';
				if (e === 'a') return;
				// un texte resté invisible (d'avant en après, ou l'inverse) change de place sans mouvement
				if (p.dataset.e && p.dataset.e !== 'a' && p.dataset.e !== e) {
					p.classList.add('net');
					requestAnimationFrame(() => requestAnimationFrame(() => p.classList.remove('net')));
				}
				p.dataset.e = e;
			});
			regs.forEach((g, i) => {
				if (!(k === i + 2 || k === 8)) g.classList.remove('on');
			});
			// ce qui arrive avec la caméra : le premier plan du nouveau cadre, le nouveau parler et son texte
			cam.arribada = () => {
				if (etapa !== k) return;
				posaParlar();
				// (la vue d'ensemble, étape 8, n'a pas de texte à elle)
				if (k >= 1 && pas[k - 1]) pas[k - 1].dataset.e = 'a';
				regs.forEach((g, i) => g.classList.toggle('on', k === i + 2 || k === 8));
				finCarta = Math.max(finCarta, performance.now() + 800);
			};
			// défilement rapide : le parler et son texte tout de suite (la caméra les repose en arrivant)
			if (tot && r.classList.contains('pret')) cam.arribada?.();
			vira(dc, !r.classList.contains('pret'), rapida);
			// le geste finit quand le texte de l'étape est entré ; l'arrivée de la caméra peut le prolonger
			finCarta = Math.max(finCarta, ara + Math.max(rapida ? 0 : DURADA_ETAPA, (dc + (rapida ? duradaRapida : DURADA_CAM) + 0.75) * 1000));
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
			// la carte s’efface dans un fondu lent quand on descend vers les mots (Romain, 2026-12-05) ; elle revient en remontant
			const bas = piste.getBoundingClientRect().bottom;
			if (bas < innerHeight * 0.9) r.classList.add('carta-quita');
			else if (bas > innerHeight * 0.95) r.classList.remove('carta-quita');
		};
		const surDefil = () => {
			if (!raf) raf = requestAnimationFrame(mesura);
		};
		const surTalha = () => {
			// en chemin, la caméra vise le cadrage recalculé (unités relatives à l'écran)
			if (cam.bolega && cam.plan?.id === cam.id) part();
			surDefil();
		};
		mesura();
		fin = finCarta = 0;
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

		// Le bouton « Tornar amont » (cadre commun, doré) se perdait sur le jaune du 03 : quand le fond sous lui est trop
		// proche de sa couleur (contraste < 1,8 : 1), un liseré brun (acuelh-nou.css, html.acn-amont-liser) le détache.
		// Son dessin ne change pas ; lu au plus une fois par image pendant le défilement.
		const amont = /** @type {HTMLElement | null} */ (document.querySelector('.amont'));
		/** @param {string} c @returns {number[] | null} */
		const rvb = (c) => {
			const m = c.match(/rgba?\(([^)]+)\)/);
			if (!m) return null;
			const [x, y, z, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
			return a < 0.5 ? null : [x, y, z];
		};
		/** @param {number[]} c */
		const lum = (c) => {
			const [x, y, z] = c.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
			return 0.2126 * x + 0.7152 * y + 0.0722 * z;
		};
		let rafAmont = 0;
		const liserAmont = () => {
			rafAmont = 0;
			if (!amont) return;
			const b = amont.getBoundingClientRect();
			const fons = rvb(getComputedStyle(amont).backgroundColor);
			let dejós = null;
			for (const el of document.elementsFromPoint(b.left + b.width / 2, b.top + b.height / 2)) {
				if (el === amont || amont.contains(el)) continue;
				dejós = rvb(getComputedStyle(el).backgroundColor);
				if (dejós) break;
			}
			let liser = false;
			if (fons && dejós) {
				const [l1, l2] = [lum(fons), lum(dejós)].sort((p, q) => q - p);
				liser = (l1 + 0.05) / (l2 + 0.05) < 1.8;
			}
			document.documentElement.classList.toggle('acn-amont-liser', liser);
		};
		let minutaAmont = 0;
		const surDefilAmont = () => {
			if (!rafAmont) rafAmont = requestAnimationFrame(liserAmont);
			// une tuile qui grandit en bande change le fond après l'arrêt : on relit à la fin de sa croissance
			clearTimeout(minutaAmont);
			minutaAmont = window.setTimeout(liserAmont, 1600);
		};
		addEventListener('scroll', surDefilAmont, { passive: true });
		/** @param {TransitionEvent} e */
		const surCreis = (e) => {
			if (e.target instanceof Element && e.target.classList.contains('bloc-fons')) liserAmont();
		};
		r.addEventListener('transitionend', surCreis);

		// les apparitions : à l'entrée dans l'écran, chacune à son tour (une file : la suivante attend la fin de celle
		// qui joue et du geste de la carte en cours)
		/** @typedef {{ el: Element, d: number, joga: () => void, net: () => void }} Aparicion */
		/** @type {Aparicion[]} */
		const fila = [];
		/** @type {Aparicion | null} */
		let encors = null;
		let minuta = 0;
		// presque partie par le haut : il n’en reste qu’un bord (moins d’un cinquième d’écran, et moins de la moitié
		// d’elle-même, pour qu’un petit élément entier à l’écran ne compte pas comme parti)
		/** @param {DOMRect} b */
		const presquePartie = (b) => b.top < 0 && Math.min(b.bottom, innerHeight) < Math.min(innerHeight * 0.2, b.height * 0.5);
		const seguenta = () => {
			if (encors) return;
			clearTimeout(minuta);
			const ara = performance.now();
			// la carte encore à l’écran : on attend aussi la fin de son geste ; partie, on ne l’attend plus
			const f = piste.getBoundingClientRect().bottom > innerHeight * 0.25 ? Math.max(fin, finCarta) : fin;
			if (ara < f) {
				minuta = window.setTimeout(seguenta, f - ara);
				return;
			}
			const a = fila.shift();
			if (!a) return;
			const b = a.el.getBoundingClientRect();
			// passé hors de l'écran avant son tour : il se montre sans mouvement et ne fait pas attendre les autres. Une
			// tuile dont le haut est déjà sorti par le haut aussi : sa croissance ne se lirait plus (au téléphone, lancé
			// avec élan, elle grandissait une fois passée)
			// Presque partie aussi (2026-12-05 : descendu d’un coup, la tuile 01 dont on ne voyait plus que le bas jouait
			// encore 4 s et la 02 restait vide)
			if (b.bottom < 0 || b.top > innerHeight || presquePartie(b) || (telefon.matches && a.el.matches('.bloc') && b.top < 0)) {
				a.net();
				seguenta();
				return;
			}
			encors = a;
			fin = ara + a.d;
			minuta = window.setTimeout(() => {
				encors = null;
				seguenta();
			}, a.d);
			a.joga(); // en dernier : elle peut s'arrêter tout de suite (copa)
		};
		// Descendu vite, rien n’attend ce qu’on ne voit plus (Romain, 2026-12-05) : en attente du geste de la carte, la file
		// repart dès qu’on la quitte ; une apparition qui joue encore mais n’a plus qu’un bord à l’écran (presque partie
		// par le haut) finit d’un coup, et la suivante part.
		let rafFila = 0;
		const surDefilFila = () => {
			if (rafFila || !fila.length) return;
			rafFila = requestAnimationFrame(() => {
				rafFila = 0;
				if (!fila.length) return;
				if (!encors) return seguenta();
				if (presquePartie(encors.el.getBoundingClientRect())) {
					encors.net();
					copa(encors);
				}
			});
		};
		addEventListener('scroll', surDefilFila, { passive: true });
		/** une apparition arrêtée avant sa fin (sortie de l'écran) libère la file @param {Aparicion} a */
		const copa = (a) => {
			if (encors !== a) return;
			clearTimeout(minuta);
			encors = null;
			fin = performance.now();
			seguenta();
		};
		/** @param {Element} el @param {number} d */
		const planifica = (el, d) => {
			fila.push({ el, d, joga: () => el.classList.add('vu'), net: () => el.classList.add('net', 'vu') });
			seguenta();
		};
		// le bandeau : le mot français devient occitan (pas pour qui revient : les mots sont déjà posés)
		const bd = r.querySelector('.bandeau');
		/** @type {Aparicion | null} */
		let aBandel = null;
		const ban =
			bd instanceof HTMLElement && document.documentElement.dataset.acuelhVisita !== 'revient'
				? bandel(bd, () => aBandel && copa(aBandel))
				: null;
		/** @type {IntersectionObserver | null} */
		let ioBandel = null;
		if (ban && bd) {
			const a = (aBandel = { el: bd, d: ban.d, joga: ban.joga, net: ban.acaba });
			ioBandel = new IntersectionObserver(
				([e]) => {
					// visible au tiers, ou sur la moitié de l'écran si la bande est plus haute que trois écrans
					if (!e.isIntersecting || (e.intersectionRatio < 0.3 && e.intersectionRect.height < innerHeight / 2)) return;
					ioBandel?.disconnect();
					fila.push(a);
					seguenta();
				},
				{ threshold: [0, 0.1, 0.2, 0.3] }
			);
			ioBandel.observe(bd);
		}
		// le flux des liens de la carte 03 ne tourne que sur l'écran (rien ne bouge hors de la vue)
		const ioFlux = new IntersectionObserver((entradas) => {
			for (const en of entradas) en.target.classList.toggle('joga', en.isIntersecting);
		});
		r.querySelectorAll('.fig-reseau').forEach((el) => ioFlux.observe(el));
		// une apparition qui sort de l'écran avant sa fin se pose aussitôt dans son état final (hors de la vue, sans
		// mouvement) et ne fait plus attendre la suivante : toujours une seule chose qui bouge. (Toutes, depuis le
		// 2026-12-05 : au téléphone, lancé avec élan, les chiffres retenaient la file et la tuile suivante grandissait
		// une fois passée.)
		const ioSortida = new IntersectionObserver((entradas) => {
			for (const en of entradas) {
				if (en.isIntersecting) continue;
				if (encors?.el === en.target) {
					en.target.classList.add('net');
					copa(encors);
				}
				if (!fila.some((a) => a.el === en.target)) ioSortida.unobserve(en.target);
			}
		});
		/** @param {IntersectionObserverEntry[]} entradas @param {IntersectionObserver} obs */
		const surEntrada = (entradas, obs) => {
				for (const en of entradas) {
					if (!en.isIntersecting) continue;
					obs.unobserve(en.target);
					let d = /** @type {number} */ (DURADAS.find(([sel]) => en.target.matches(sel))?.[1] ?? 900);
					// une scène dure jusqu'à son dernier mot ou trait : titre 0,8 s, puis la lecture sur 1,4 s, puis 0,6 s
					const sc = en.target.matches('.scene') ? en.target : en.target.querySelector('.scene');
					if (sc) {
						const n = +getComputedStyle(sc).getPropertyValue('--n') || 1;
						const ks = [...sc.querySelectorAll('[style*="--k"]')].map((e) => +getComputedStyle(e).getPropertyValue('--k') || 0);
						// une tuile : d'abord elle grandit en bande (BLOC_CREIS), puis son titre, ses mots et son dessin
						const t0 = (en.target.matches('.bloc') ? BLOC_CREIS : 0) + 0.8;
						const fi = +(/** @type {HTMLElement} */ (en.target).dataset.fi ?? 0);
						d = Math.max(d, Math.round((t0 + Math.max((Math.max(0, ...ks) / n) * 1.4 + 0.65, fi + 0.1)) * 1000));
					}
					if (en.target.matches('.cit-photo')) d = FOTO_MS;
					planifica(en.target, d);
					ioSortida.observe(en.target);
				}
			};
		const io = new IntersectionObserver(surEntrada, { rootMargin: '0px 0px -15% 0px' });
		// Au téléphone, une tuile attend d'être bien entrée (son haut aux trois cinquièmes de l'écran) pour grandir : à
		// 15 % du bas, on n'en voyait que la lisière, cachée par la barre d'onglets, et la bande paraissait arrivée d'un
		// coup (Romain, 2026-12-05)
		const ioBloc = telefon.matches ? new IntersectionObserver(surEntrada, { rootMargin: '0px 0px -40% 0px' }) : io;
		// la photo : son ouverture attend qu’elle soit à moitié montée dans l’écran
		const ioFoto = new IntersectionObserver(surEntrada, { rootMargin: '0px 0px -50% 0px' });
		for (const [sel] of DURADAS) r.querySelectorAll(sel).forEach((el) => (sel === '.bloc' ? ioBloc : sel === '.cit-photo' ? ioFoto : io).observe(el));
		return () => {
			removeEventListener('scroll', surDefil);
			removeEventListener('resize', surTalha);
			haut?.removeEventListener('focusin', surFocus);
			removeEventListener('scroll', surDefilAmont);
			removeEventListener('scroll', surDefilFila);
			cancelAnimationFrame(rafFila);
			r.removeEventListener('transitionend', surCreis);
			cancelAnimationFrame(rafAmont);
			clearTimeout(minutaAmont);
			document.documentElement.classList.remove('acn-amont-liser');
			cancelAnimationFrame(raf);
			cancelAnimationFrame(cam.raf);
			clearTimeout(cam.minuta);
			clearTimeout(minuta);
			io.disconnect();
			ioBloc.disconnect();
			ioFoto.disconnect();
			roCarta.disconnect();
			telefon.removeEventListener('change', ajustaCarta);
			ioSortida.disconnect();
			ioFlux.disconnect();
			ioBandel?.disconnect();
			ban?.plega();
		};
	}

	// ——— Le bandeau : le mot français devient occitan (démonstration validée par Romain le 2026-12-04) ———
	// Une fois, à son tour dans la file des apparitions, quand la bande est visible au tiers : les quatorze formes
	// françaises d'usage apparaissent ensemble, pâles ; puis une vague dans l'ordre de lecture, un mot toutes les 380 ms :
	// les lettres qui diffèrent tombent, les lettres communes (plus longue sous-suite commune, article lo/la exclu)
	// glissent à leur place occitane et passent du pâle au plein, les lettres nouvelles montent en or (une copie dorée
	// qui s'efface : seulement transform et opacity), la traduction apparaît dessous. Les couches de lettres sont
	// aria-hidden : le lecteur d'écran lit le texte du mot et sa traduction.
	// Mesures seulement une fois Limelight chargée (sinon les mots se chevauchent), refaites au redimensionnement et
	// à l'arrivée de la police ; chaque mot prend la largeur de sa forme la plus longue, pour que rien ne bouge autour.
	// Chaque lettre est posée à la position exacte de son caractère dans le texte (Range) : à la fin, le texte reprend
	// sa place sans saut.
	const ONDA = 380;
	/** @param {string[]} a @param {string[]} b @returns {[number, number][]} paires d'indices (a, b) des lettres communes */
	function sotaSuita(a, b) {
		const n = a.length;
		const m = b.length;
		const d = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
		for (let i = n - 1; i >= 0; i--)
			for (let j = m - 1; j >= 0; j--) d[i][j] = a[i] === b[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
		/** @type {[number, number][]} */
		const p = [];
		let i = 0;
		let j = 0;
		while (i < n && j < m) {
			if (a[i] === b[j]) {
				p.push([i, j]);
				i++;
				j++;
			} else if (d[i + 1][j] >= d[i][j + 1]) i++;
			else j++;
		}
		return p;
	}
	/** abscisse (px, bord gauche de la page) de chaque caractère du texte de el @param {Element} el @param {string[]} cs */
	function abscissas(el, cs) {
		const tn = el.firstChild;
		const rg = document.createRange();
		let o = 0;
		return cs.map((c) => {
			if (!tn) return 0;
			rg.setStart(tn, o);
			rg.setEnd(tn, o + c.length);
			o += c.length;
			return rg.getBoundingClientRect().left;
		});
	}
	/** @param {HTMLElement} b la section .bandeau @param {() => void} surCopa sortie de l'écran pendant la vague */
	function bandel(b, surCopa) {
		const mots = [...b.querySelectorAll('.bm')].map((li, k) => {
			const { oc, us } = motsBandel[k];
			const art = oc.length - oc.replace(/^(lo|la) /, '').length;
			const o = [...oc];
			const f = [...us];
			const p = sotaSuita(f, o.slice(art)).map(([i, j]) => [i, j + art]);
			return {
				mot: /** @type {HTMLElement} */ (li.querySelector('.bm-mot')),
				txt: /** @type {HTMLElement} */ (li.querySelector('.bm-o')),
				l: /** @type {HTMLElement} */ (li.querySelector('.bm-l')),
				tr: /** @type {HTMLElement} */ (li.querySelector('small')),
				o,
				f,
				cf: new Set(p.map((x) => x[0])),
				co: new Set(p.map((x) => x[1])),
				/** @type {Map<number, number>} lettre française → lettre occitane */
				vers: new Map(p.map(([i, j]) => [i, j])),
				/** @type {number[]} */ xo: [],
				/** @type {number[]} */ xf: []
			};
		});
		/** @type {'espèra' | 'jòga' | 'fin'} */
		let estat = 'espèra';
		let pret = false;
		let mort = false;
		let minuta = 0;
		let w0 = 0;
		/** @type {Animation[]} */
		let anims = [];
		const d = 900 + (mots.length - 1) * ONDA + 480 + 1700;
		const mesura = () => {
			for (const m of mots) {
				m.mot.style.width = '';
				const fr = document.createElement('span');
				fr.className = 'bm-mesura';
				fr.textContent = m.f.join('');
				m.l.replaceChildren(fr);
				const wo = m.txt.getBoundingClientRect().width;
				const rf = fr.getBoundingClientRect();
				// le mot garde sa largeur (celle de l'occitan) : la mise en page est la même avec ou sans apparition
				// (mouvement réduit, qui revient) ; le mot français, plus large, déborde un peu de part et d'autre
				const w = wo;
				const x0 = m.mot.getBoundingClientRect().left;
				const x1 = fr.getBoundingClientRect().left;
				m.xo = abscissas(m.txt, m.o).map((x) => x - x0);
				m.xf = abscissas(fr, m.f).map((x) => x - x1 + (w - rf.width) / 2);
				m.l.replaceChildren();
			}
		};
		/** @param {string} c @param {number} x @param {string} cl */
		const letra = (c, x, cl) => {
			const s = document.createElement('span');
			s.className = cl;
			s.textContent = c;
			s.style.left = x.toFixed(2) + 'px';
			return s;
		};
		const bastís = () => {
			for (const m of mots) {
				const lf = document.createElement('span');
				lf.className = 'bm-lf';
				lf.append(...m.f.map((c, i) => letra(c, m.xf[i], 'f')));
				const so = m.o.map((c, j) => letra(c, m.xo[j], 'o'));
				const sg = m.o.flatMap((c, j) => (m.co.has(j) ? [] : [letra(c, m.xo[j], 'g')]));
				m.l.replaceChildren(lf, ...so, ...sg);
			}
		};
		const acaba = () => {
			clearTimeout(minuta);
			estat = 'fin';
			anims.forEach((a) => a.cancel());
			anims = [];
			for (const m of mots) m.l.replaceChildren();
			b.classList.remove('prep');
		};
		/** @param {Element} el @param {Keyframe[]} k @param {KeyframeAnimationOptions} o */
		const A = (el, k, o) => anims.push(el.animate(k, { fill: 'both', ...o }));
		const joga = () => {
			if (estat !== 'espèra') return;
			// police pas encore là à son tour : les mots se posent sans mouvement et la file passe à la suite
			if (!pret) {
				acaba();
				surCopa();
				return;
			}
			estat = 'jòga';
			mots.forEach((m, k) => {
				const t = 900 + k * ONDA;
				const [lf, ...so] = /** @type {HTMLElement[]} */ ([...m.l.children]);
				const sf = [...lf.children];
				const sg = so.splice(m.o.length);
				A(lf, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: k * 30, easing: 'ease-out' });
				sf.forEach((s, i) => {
					const j = m.vers.get(i);
					if (j === undefined) {
						A(s, [{ opacity: 0.55, transform: 'none' }, { opacity: 0, transform: 'translateY(.5em)' }], { duration: 380, delay: t, easing: 'cubic-bezier(.55,0,.8,.3)' });
						return;
					}
					A(s, [{ transform: 'none' }, { transform: `translateX(${(m.xo[j] - m.xf[i]).toFixed(2)}px)` }], { duration: 650, delay: t + 130, easing: 'cubic-bezier(.65,0,.35,1)' });
					A(s, [{ opacity: 0.55 }, { opacity: 0 }], { duration: 260, delay: t + 720 });
					A(so[j], [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: t + 720 });
				});
				let g = 0;
				so.forEach((s, j) => {
					if (m.co.has(j)) return;
					const monta = { duration: 460, delay: t + 480, easing: 'cubic-bezier(.2,.75,.1,1)' };
					A(s, [{ opacity: 0, transform: 'translateY(-.5em)' }, { opacity: 1, transform: 'none' }], monta);
					A(sg[g++], [
						{ offset: 0, opacity: 0, transform: 'translateY(-.5em)', easing: monta.easing },
						{ offset: 0.27, opacity: 1, transform: 'none' },
						{ offset: 0.45, opacity: 1, transform: 'none' },
						{ offset: 1, opacity: 0, transform: 'none' }
					], { duration: 1700, delay: t + 480 });
				});
				A(m.tr, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 450, delay: t + 1050, easing: 'cubic-bezier(.2,.7,.2,1)' });
			});
			minuta = window.setTimeout(acaba, d);
		};
		const refai = () => {
			if (!pret || mort) return;
			if (estat === 'jòga') {
				acaba();
				surCopa();
			}
			try {
				mesura();
				if (estat === 'espèra') bastís();
			} catch {
				acaba();
			}
		};
		b.classList.add('prep');
		const ro = new ResizeObserver(() => {
			const w = b.getBoundingClientRect().width;
			if (w === w0 || w === 0) return;
			w0 = w;
			refai();
		});
		/** @param {Event} e */
		const surPolissa = (e) => {
			const fs = /** @type {FontFaceSetLoadEvent} */ (e).fontfaces || [];
			if (fs.some((f) => /Limelight/i.test(f.family))) refai();
		};
		const io = new IntersectionObserver(([e]) => {
			if (!e.isIntersecting && estat === 'jòga') {
				acaba();
				surCopa();
			}
		});
		const talha = getComputedStyle(mots[0]?.txt ?? b).fontSize;
		Promise.race([document.fonts.load(`${talha} Limelight`), new Promise((r) => setTimeout(r, 3000))])
			.catch(() => {})
			.then(() => {
				if (mort || estat === 'fin') return;
				try {
					w0 = b.getBoundingClientRect().width;
					mesura();
					bastís();
				} catch {
					acaba(); // une mesure qui échoue : les mots restent posés, sans apparition
					return;
				}
				pret = true;
				ro.observe(b);
				io.observe(b);
				document.fonts.addEventListener('loadingdone', surPolissa);
			});
		return {
			d,
			joga,
			acaba,
			plega: () => {
				mort = true;
				clearTimeout(minuta);
				anims.forEach((a) => a.cancel());
				ro.disconnect();
				io.disconnect();
				document.fonts.removeEventListener('loadingdone', surPolissa);
			}
		};
	}

	// ——— La tuile touchée s'agrandit et devient la page de sa rubrique (View Transition du même document) ———
	// Sans la fonction ou en mouvement réduit : changement instantané.
	/** @type {Rubrica | null} la rubrique ouverte */
	let dobèrta = $state(null);
	/** @type {HTMLDivElement | null} */
	let rubEl = $state(null);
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
			() => rubEl && (rubEl.style.viewTransitionName = 'rub')
		).then(() => {
			if (rubEl) rubEl.style.viewTransitionName = '';
			rubEl?.focus({ preventScroll: true });
		});
	}
	function tampar() {
		const r = dobèrta;
		if (!r || !racina) return;
		const tuile = /** @type {HTMLElement} */ (racina.querySelector('#' + r.id));
		if (rubEl && !calme()) rubEl.style.viewTransitionName = 'rub';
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

<!-- Les trois verbes : chaque lettre prend l'or au survol (la lettre d'or sort de derrière un cache) -->
<!-- Un titre qui monte : chaque mot dans son cache (un cadre qui rogne, à la hauteur de sa ligne) : le texte ne se voit
     jamais hors de sa ligne avant d'arriver, sur une ligne comme sur plusieurs -->
{#snippet monta(/** @type {string} */ s)}{#if lg === 'ar'}<span class="cache"><span class="rev">{s}</span></span>{:else}{#each s.split(' ') as m, i (i)}{#if i}{' '}{/if}<span class="cache"><span class="rev">{m}</span></span>{/each}{/if}{/snippet}

{#snippet braisa(/** @type {string} */ s)}<span aria-hidden="true">{#if lg === 'ar'}{s}{:else}{#each [...s] as c, i (i)}{#if c === ' '}{' '}{:else}<span class="lt">{c}<span class="or"><span>{c}</span></span></span>{/if}{/each}{/if}</span>{/snippet}

<!-- un texte avec ses marques *or* et _italique_ (lib/edicion/marcat.js) -->
{#snippet marcat(/** @type {string} */ s)}{#each segments(s) as p, i (i)}{#if p.aur}<span class="aur">{p.t}</span>{:else if p.ital}<i>{p.t}</i>{:else}{p.t}{/if}{/each}{/snippet}

<!-- un lien modifiable sur place (texte et adresse) ; une ancre de l'ancien accueil (#biais) mène à la rubrique -->
{#snippet lien(/** @type {string} */ clau, /** @type {string} */ classe)}{@const l = ligam(clau)}<a class={classe} href={l.href.startsWith('#') ? '/apren' : l.href} lang={lgDe(l)} use:editar={clau}>{tr(l)}</a>{/snippet}

<svelte:window onkeydown={(e) => dobèrta && e.key === 'Escape' && tampar()} />

<div class="acn" bind:this={racina} data-t={tema} class:reduit>
	<!-- L'en-tête commun du site (compte, thème, langue, administration, menu), hors de main : repère « bannière » -->
	<div class="acn-capçal" class:solid={capçalSolid}><AppHeader /></div>
	<main id="contengut" inert={!!dobèrta}>
		<!-- I. La carte de nuit, puis les six parlers : une seule scène épinglée -->
		<section class="carte-piste" data-id="carte" id="carte" aria-label={tr(T.ariaObertura)} lang={lgDe(T.ariaObertura)}>
			<div class="plateau">
				<div class="fond-nuit" aria-hidden="true"><i></i><i></i><span class="etincelles"><b></b><b></b><b></b><b></b></span></div>
				<div class="calque">
					<div class="corps">
						<div class="zone-texte">
							<div class="haut">
								<h1 class="lime hero-titol" lang={tl('acuelh.eros.titol.1')}>
									{#each [['parla', 1], ['apren', 2], ['amassa', 3]] as [ancora, n], j (ancora)}
										{@const v = t(`acuelh.eros.titol.${n}`)}
										<span class="cache"><span class="rev" style="--j:{j}"><a href="#{ancora}" aria-label={v} use:editar={`acuelh.eros.titol.${n}`}>{@render braisa(v)}</a></span></span>
									{/each}
								</h1>
								<div class="pe-nou">
									<p class="hero-sub" lang={tl('acuelh.eros.frasa')} use:editar={'acuelh.eros.frasa'}>{t('acuelh.eros.frasa')}</p>
									<div class="hero-acts">{@render lien('acuelh.eros.carta', 'bt')}{@render lien('acuelh.eros.aprene', 'lk')}</div>
								</div>
								<div class="pe-revient">
									<div class="hero-acts"><a class="bt bt-gros" href="/aprene" lang={lgDe(T.contunhar)}>{tr(T.contunhar)}</a><a class="lk" href={VISIO} lang={lgDe(T.reservarCors)}>{tr(T.reservarCors)}</a></div>
								</div>
							</div>
							<article class="pas pas-intro" lang={tl('acuelh.nou.intro.titol')}><h2 class="lime" use:editar={'acuelh.nou.intro.titol'}>{t('acuelh.nou.intro.titol')}</h2><p class="pas-txt" use:editar={'acuelh.nou.intro.texte'}>{t('acuelh.nou.intro.texte')}</p></article>
							{#each PARLARS as p, i (p)}
								{@const vilas = txt(`acuelh.nou.parlar.${p}.vilas`)}
								<article class="pas" style="--i:{i}" lang={tl(`acuelh.nou.parlar.${p}.texte`)}>
									<h2 class="lime" use:editar={`acuelh.nou.parlar.${p}.nom`}>{t(`acuelh.nou.parlar.${p}.nom`)}</h2>
									<p class="pas-vilas" use:editar={`acuelh.nou.parlar.${p}.vilas`}><span lang="oc">{vilas.oc}</span>{#if !esOc && autra(vilas) !== vilas.oc}<small class="glosa" lang={autraLang}>{autra(vilas)}</small>{/if}</p>
									<p class="pas-txt" use:editar={`acuelh.nou.parlar.${p}.texte`}>{t(`acuelh.nou.parlar.${p}.texte`)}</p>
								</article>
							{/each}
						</div>
						<div class="zone-carte" dir="ltr" role="img" lang={lgDe(T.ariaCarta)} aria-label={tr(T.ariaCarta)}>{@html carta}</div>
					</div>
				</div>
			</div>
		</section>

		<!-- le ciel : les étoiles de la carte s'envolent derrière la bande des mots (fonction cel) -->
		<canvas class="cel" aria-hidden="true"></canvas>

		<!-- II. Mots d'oc : les mots posés, la traduction dessous ; le mot français d'usage devient le mot occitan (bandel) -->
		<section class="bandeau" data-id="bandeau" aria-label={tr(QUALQUES_MOTS)} lang="oc">
			<ul class="bandeau-rail">
				{#each motsBandel as m (m.clau)}
					<li class="bm"><span class="bm-mot" dir="ltr" use:editar={m.clau}><span class="bm-o">{m.oc}</span><span class="bm-l" aria-hidden="true"></span></span><small lang={autraLang}>{m.glosa}</small></li>
				{/each}
			</ul>
		</section>

		<!-- III. Qui : le manifeste ; les mots s'allument à la vitesse de la lecture, la croix se construit avec les trois idées -->
		<section class="manifeste" data-id="manifeste" aria-labelledby="t-manif" lang={tl('acuelh.manifest.tèxt')}>
			<h2 id="t-manif" class="lime monta" use:editar={'acuelh.manifest.titol'}>{@render monta(t('acuelh.manifest.titol'))}</h2>
			<div class="manifeste-cors scene" style="--n:{manifest.length}">
				<p class="m-texte" use:editar={'acuelh.manifest.tèxt'}>{#each manifest as { m, aur }, k (k)}{#if k}{' '}{/if}{#if aur}<span class="cle"><span class="w" style="--k:{k}">{m}</span></span>{:else}<span class="w" style="--k:{k}">{m}</span>{/if}{/each}</p>
				<div lang="fr" style="display:contents">{@html crotz}</div>
			</div>
		</section>

		<!-- IV. Chiffres : un chiffre, sa phrase, sa source -->
		<section class="chiffres" data-id="chiffres" aria-label={tr(T.chifras)} lang={lgDe(T.chifras)}>
			<div class="chiffres-grille">
				{#each XIFRAS as x, n (x.num)}
					<div class="chiffre">
						<p class="ch-num">{#if x.environ}<span class="vh">{tr(T.environ)} </span>{/if}<span class="ch-n" dir="ltr">{#if x.environ}<span class="appr" aria-hidden="true">≈</span>{/if}{x.num}</span></p>
						<p class="ch-lib" use:editar={`acuelh.nou.xifra.${n + 1}.lib`}>{t(`acuelh.nou.xifra.${n + 1}.lib`)}</p>
						<p class="ch-note" use:editar={`acuelh.nou.xifra.${n + 1}.nota`}>{@render marcat(t(`acuelh.nou.xifra.${n + 1}.nota`))}</p>
						<p class="ch-font">{tr(T.font)} {#if x.avans}<span lang="fr">{x.avans}</span>{/if}<a href={x.ligam} rel="noopener" lang="fr">{x.titol}</a></p>
					</div>
				{/each}
			</div>
		</section>

		<!-- V. Les trois rubriques : tuiles numérotées ; la tuile touchée s'agrandit et devient la page de sa rubrique -->
		<div data-id="blocs">
			{#each RUBRICAS as r (r.id)}
				{@const so = sota(r)}
				<section class="bloc scene {r.c}" id={r.id} style="--n:{so.length}" data-fi={FI_FIGS[/** @type {keyof typeof FI_FIGS} */ (r.id)]} aria-labelledby="t-{r.id}" lang={tl(`acuelh.mondes.${r.clau}.sota`)}>
					<div class="bloc-fons" aria-hidden="true"></div>
					<div class="bloc-txt">
						<p class="bloc-num">{r.num}</p>
						<h2 id="t-{r.id}" class="lime monta" use:editar={`acuelh.sec.${r.clau}.titol`}>{@render monta(t(`acuelh.sec.${r.clau}.titol`))}</h2>
						<p class="bloc-sota" use:editar={`acuelh.mondes.${r.clau}.sota`}>{#each so as m, k (k)}{#if k}{' '}{/if}<span class="w" style="--k:{k}">{m}</span>{/each}</p>
						<ul class="portes">
							{#each pòrtas(r) as po (po.oc)}
								{@const nom = nomPorta(po)}
								<li>{#if po.aviat}<span class="bientot" lang={nom.l}>{nom.v}</span><small>{tr(T.aviat)}</small>{:else}<a href={po.href} lang={nom.l}>{nom.v}</a>{#if po.sota}<small>{tr(T.pichons)}</small>{/if}{/if}</li>
							{/each}
						</ul>
						<a class="lk entrer" href={r.href} onclick={(e) => dobrir(e, r)}>{tr(T.dintrar)}</a>
					</div>
					{@html fig(r.id)}
				</section>
			{/each}
		</div>

		<!-- VI. Citation : la photo du site en pleine largeur, qui s’ouvre comme une fenêtre ; les vers posés dedans -->
		<section class="citation foto" data-id="fin" aria-label={tr(T.citacion)}>
			<figure class="cit-photo"><img src="/acuelh/erau.webp" srcset="/acuelh/erau-800.webp 800w, /acuelh/erau-1200.webp 1200w, /acuelh/erau.webp 1500w" sizes="100vw" alt={tr(T.altFalaisa)} lang={lgDe(T.altFalaisa)} width="1500" height="2173" loading="lazy" decoding="async" /></figure>
			<blockquote><p lang="oc"><span class="vers" use:editar={'acuelh.trobador.vers.1'}>{txt('acuelh.trobador.vers.1').oc}</span><span class="vers" use:editar={'acuelh.trobador.vers.2'}>{txt('acuelh.trobador.vers.2').oc}</span></p><cite class="vers-cite" lang={tl('acuelh.trobador.cita')} use:editar={'acuelh.trobador.cita'}>{@render marcat(t('acuelh.trobador.cita'))}</cite></blockquote>
		</section>

		<!-- VII. Appel : deux portes à égalité (choix C de Romain, 2026-12-05) : en visio avec Romain, ou seul·e avec le
		     parcours ; chacune dit ce qu'elle donne (textes des portes de S'apren) et mène à son action -->
		<section class="crida" data-id="fin" id="crida" aria-labelledby="t-crida" lang={tl('acuelh.crida.titol.1')}>
			<h2 id="t-crida" class="lime monta"><span use:editar={'acuelh.crida.titol.1'}>{@render monta(t('acuelh.crida.titol.1'))}</span> <span use:editar={'acuelh.crida.titol.2'}>{@render monta(t('acuelh.crida.titol.2'))}</span></h2>
			<div class="portas2">
				<article class="porta2">
					<figure><img src="/acuelh/romain.webp" alt={tr(T.altRomain)} lang={lgDe(T.altRomain)} width="480" height="600" loading="lazy" decoding="async" /><figcaption use:editar={'acuelh.manifest.legenda'}>{t('acuelh.manifest.legenda')}</figcaption></figure>
					<h3 class="lime" lang={pVisio.l}>{pVisio.v}</h3>
					<p class="porta2-desc" use:editar={'acuelh.nou.porta.visio'}>{t('acuelh.nou.porta.visio')}</p>
					<div class="crida-acts">
						{#if complet && !edicion.actiu}
							{@const e = ligam('acuelh.crida.espera')}
							<a class="bt" href={e.href} lang={lgDe(e)}>{tr(e)}{' '}<span class="places complet" lang={lgDe(T.corsComplet)}>{tr(T.corsComplet)}</span></a>
						{:else}
							<a class="bt" href={VISIO} use:editar={'acuelh.crida.reservar'}>{t('acuelh.crida.reservar')}{#if nbPlaces !== null || edicion.actiu}{' '}<span class="places" class:buit={nbPlaces === null} class:complet use:editar={'acuelh.crida.places'}>{#if nbPlaces === null}plaças ?{:else if complet}{tr(T.corsComplet)}{:else}{tr(T.places(nbPlaces))}{/if}</span>{/if}</a>
						{/if}
						{#if edicion.actiu}{@render lien('acuelh.crida.espera', 'lk')}{/if}
					</div>
				</article>
				<article class="porta2">
					<div class="porta2-fig" aria-hidden="true">{@html figApren}</div>
					<h3 class="lime" lang={pParcors.l}>{pParcors.v}</h3>
					<p class="porta2-desc" use:editar={'acuelh.nou.porta.parcors'}>{t('acuelh.nou.porta.parcors')}</p>
					<div class="crida-acts">{@render lien('acuelh.crida.sol', 'bt bt-2')}</div>
				</article>
			</div>
		</section>
	</main>

	<!-- La page d'une rubrique, ouverte depuis sa tuile : toute dans sa couleur ; les entrées numérotées avec leur ligne,
	     le grand dessin de la rubrique à droite (au téléphone : sous le titre) -->
	<div class="rub {dobèrta?.c ?? ''}" bind:this={rubEl} hidden={!dobèrta} role="dialog" aria-modal="true" aria-labelledby="rub-t" tabindex="-1" lang={lgDe(T.tornar)}>
		{#if dobèrta}
			<button type="button" class="lk rub-retour" onclick={tampar}>{tr(T.tornar)}</button>
			<div class="rub-tete">
				<p class="bloc-num">{dobèrta.num}</p>
				<h2 id="rub-t" class="lime">{t(`acuelh.sec.${dobèrta.clau}.titol`)}</h2>
				<p class="bloc-sota">{sota(dobèrta).join(' ')}</p>
			</div>
			<div class="rub-fig">{@html fig(dobèrta.id)}</div>
			<ol class="rub-lista">
				{#each pòrtas(dobèrta) as po, i (po.oc)}
					{@const nom = nomPorta(po)}
					<li>
						<span class="rub-n lime" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
						<p class="rub-nom">{#if po.aviat}<span class="bientot" lang={nom.l}>{nom.v}</span>{:else}<a href={po.href} lang={nom.l}>{nom.v}</a>{/if}{#if po.sota}{' '}<small>{tr(T.pichons)}</small>{/if}</p>
						{#if po.desc}<p class="rub-desc" use:editar={`acuelh.nou.porta.${po.desc}`}>{t(`acuelh.nou.porta.${po.desc}`)}</p>{/if}
					</li>
				{/each}
			</ol>
			<a class="lk rub-tota" href={dobèrta.href}>{tr(T.tota)}</a>
		{/if}
	</div>
</div>

