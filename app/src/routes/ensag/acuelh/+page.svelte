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
	import cartaBruta from './carta.svg?raw';
	// le relief doré (fabrica-fons.mjs) : une image légère, son adresse versionnée par Vite
	import relief from './relief-or.webp';
	const carta = cartaBruta.replace('__RELIEF__', relief);
	import logo from './logo.svg?raw';
	import crotz from './crotz.svg?raw';
	import figParla from './fig-parla.svg?raw';
	import figApren from './fig-apren.svg?raw';
	import figAmassa from './fig-amassa.svg?raw';
	import { PARLARS, INTRO, BANDEL, MANIFEST, XIFRAS, RUBRICAS, CITACION } from './donadas.js';
	import './acuelh-nou.css';

	const FIGS = { parla: figParla, apren: figApren, amassa: figAmassa };
	// la fin du dessin de chaque tuile (s) : son dernier départ et sa durée (--d, --u dans le SVG)
	/** @param {string} svg */
	const fiDessenh = (svg) => Math.max(0, ...[...svg.matchAll(/--d:([\d.]+)s(?:;--u:([\d.]+)s)?/g)].map((m) => +m[1] + (m[2] ? +m[2] : 0.12)));
	const FI_FIGS = { parla: 0, apren: fiDessenh(figApren), amassa: fiDessenh(figAmassa) };

	/** @typedef {(typeof RUBRICAS)[number]} Rubrica */
	/** @typedef {{ oc: string, href?: string, aviat?: boolean, sota?: string, desc?: { oc: string, fr: string } }} Pòrta */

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
		const plegaCel = cel(() => reduit || !matchMedia('(prefers-reduced-motion: no-preference)').matches);
		return () => {
			plegaFilets();
			plegaAnim();
			plegaCel();
			html.classList.remove('acn-rub', 'acn-vt');
			delete html.dataset.acuelhVisita;
		};
	});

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
		let fin = 0; // fin du geste en cours (file des apparitions)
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
		// train de se poser (dernier cinquième du trajet), elle se pose, marque un temps, puis repart : jamais de freinage
		// presque à l'arrêt suivi d'une relance. Le cadrage vient du CSS (on le lit) ; à l'arrêt le style posé ici est
		// retiré. will-change reste permanent (CSS) : promouvoir la carte à chaque départ coûtait une image de 0,1 s, et
		// Chrome la retrame nette à l'arrêt (comparée au même cadrage sans transform : même netteté). Le premier plan, le parler et son texte
		// arrivent quand elle est posée : une seule chose bouge à la fois (le crochet cam.noms, aux trois quarts du
		// trajet, reste libre). Essayé d'abord : un ressort amorti critique, dont la traîne
		// trop longue le faisait repartir avant de s'être posé.
		const svg = /** @type {SVGSVGElement | null} */ (r.querySelector('.carte-svg'));
		// secondes : assez long pour que les étapes enchaînées à la molette la trouvent encore en route
		const DURADA_CAM = 1.7;
		const PAUSA = 450; // ms : le temps marqué entre une course qui se pose et la suivante
		// Défilement rapide (Romain, 2026-12-05 : « afficher les dialectes rapidement plutôt que de faire un freeze ») :
		// quand les étapes s'enchaînent vite (moins de RAPIDA_MS entre deux, ou plusieurs d'un coup), la caméra part tout
		// de suite, sans attente ni pause, en une course plus courte, et le parler s'allume sans attendre qu'elle se pose.
		const DURADA_RAPIDA = 0.85;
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
				// en route : elle infléchit sa course ; en train de se poser : elle se pose, puis repart
				else if ((ara - p.t0) / 1000 / DURADA_CAM < 0.8) part();
				else cam.minuta = window.setTimeout(part, Math.max(p.t0 + DURADA_CAM * 1000 + PAUSA, ara + dc * 1000) - ara);
				return;
			}
			if (distància(cam.x, cadratge()) < 4e-4) {
				arrèsta();
				return;
			}
			const attente = Math.max(dc * 1000, cam.posada + PAUSA - ara);
			if (attente > 0) cam.minuta = window.setTimeout(part, attente);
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
			// déjà en route (elle infléchit sa course tout de suite), et toujours que
			// le haut de page et les limites aient fini leur geste. --dh : au retour en haut, quand les limites se replient
			// (le haut de page suit), après la caméra si elle revient de loin.
			let dc = cam.bolega ? 0 : 0.45;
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
				fin = Math.max(fin, performance.now() + 800);
			};
			// défilement rapide : le parler et son texte tout de suite (la caméra les repose en arrivant)
			if (tot && r.classList.contains('pret')) cam.arribada?.();
			vira(dc, !r.classList.contains('pret'), rapida);
			// le geste finit quand le texte de l'étape est entré ; l'arrivée de la caméra peut le prolonger
			fin = Math.max(fin, ara + Math.max(rapida ? 0 : DURADA_ETAPA, (dc + (rapida ? duradaRapida : DURADA_CAM) + 0.75) * 1000));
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
			// en chemin, la caméra vise le cadrage recalculé (unités relatives à l'écran)
			if (cam.bolega && cam.plan?.id === cam.id) part();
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
		const seguenta = () => {
			if (encors) return;
			clearTimeout(minuta);
			const ara = performance.now();
			if (ara < fin) {
				minuta = window.setTimeout(seguenta, fin - ara);
				return;
			}
			const a = fila.shift();
			if (!a) return;
			const b = a.el.getBoundingClientRect();
			// passé hors de l'écran avant son tour : il se montre sans mouvement et ne fait pas attendre les autres
			if (b.bottom < 0 || b.top > innerHeight) {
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
		// une tuile qui sort de l'écran avant la fin de son dessin se pose aussitôt dans son état final (hors de la vue,
		// sans mouvement) et ne fait plus attendre la suivante : toujours une seule chose qui bouge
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
						// une tuile : d'abord elle grandit en bande (BLOC_CREIS), puis son titre, ses mots et son dessin
						const t0 = (en.target.matches('.bloc') ? BLOC_CREIS : 0) + 0.8;
						const fi = +(/** @type {HTMLElement} */ (en.target).dataset.fi ?? 0);
						d = Math.max(d, Math.round((t0 + Math.max((Math.max(0, ...ks) / n) * 1.4 + 0.65, fi + 0.1)) * 1000));
					}
					planifica(en.target, d);
					if (en.target.matches('.bloc')) ioSortida.observe(en.target);
				}
			},
			{ rootMargin: '0px 0px -15% 0px' }
		);
		for (const [sel] of DURADAS) r.querySelectorAll(sel).forEach((el) => io.observe(el));
		return () => {
			removeEventListener('scroll', surDefil);
			removeEventListener('resize', surTalha);
			haut?.removeEventListener('focusin', surFocus);
			removeEventListener('scroll', surDefilAmont);
			r.removeEventListener('transitionend', surCreis);
			cancelAnimationFrame(rafAmont);
			clearTimeout(minutaAmont);
			document.documentElement.classList.remove('acn-amont-liser');
			cancelAnimationFrame(raf);
			cancelAnimationFrame(cam.raf);
			clearTimeout(cam.minuta);
			clearTimeout(minuta);
			io.disconnect();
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
			const [oc, , us] = BANDEL.mots[k];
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
				const w = Math.ceil(Math.max(wo, rf.width));
				m.mot.style.width = w + 'px';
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

<svelte:head>
	<title>Lo Ligam · essai de l'accueil</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<!-- Les trois verbes : chaque lettre prend l'or au survol (la lettre d'or sort de derrière un cache) -->
<!-- Un titre qui monte : chaque mot dans son cache (un cadre qui rogne, à la hauteur de sa ligne) : le texte ne se voit
     jamais hors de sa ligne avant d'arriver, sur une ligne comme sur plusieurs -->
{#snippet monta(t)}{#each t.split(' ') as m, i (i)}{#if i}{' '}{/if}<span class="cache"><span class="rev">{m}</span></span>{/each}{/snippet}

{#snippet braisa(t)}<span aria-hidden="true">{#each [...t] as c, i (i)}{#if c === ' '}{' '}{:else}<span class="lt">{c}<span class="or"><span>{c}</span></span></span>{/if}{/each}</span>{/snippet}

<svelte:window onkeydown={(e) => dobèrta && e.key === 'Escape' && tampar()} />

<div class="acn" bind:this={racina} data-t={tema} class:reduit>
	<main id="contengut" inert={!!dobèrta}>
		<!-- I. La carte de nuit, puis les six parlers : une seule scène épinglée -->
		<section class="carte-piste" data-id="carte" id="carte" aria-label="Obertura : la carta d’Occitània e sos sièis parlars" lang="oc">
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
						<div class="zone-carte" role="img" lang="oc" aria-label="Carta d’Occitània : lo relèu, los rius e lor nom, la còsta, 304 vilas e vilatges en estelas, amb 36 vilas nomenadas, e lo contorn dels sièis parlars (gascon, lengadocian, provençal, lemosin, auvernhat, vivaroaupenc). Cadun s’esclaira a son torn, descrich dins lo tèxte vesin.">{@html carta}</div>
					</div>
				</div>
			</div>
		</section>

		<!-- le ciel : les étoiles de la carte s'envolent derrière la bande des mots (fonction cel) -->
		<canvas class="cel" aria-hidden="true"></canvas>

		<!-- II. Mots d'oc : les mots posés, la traduction dessous ; le mot français d'usage devient le mot occitan (bandel) -->
		<section class="bandeau" data-id="bandeau" aria-label={BANDEL.titol} lang="oc">
			<ul class="bandeau-rail">
				{#each BANDEL.mots as [oc, fr] (oc)}
					<li class="bm"><span class="bm-mot"><span class="bm-o">{oc}</span><span class="bm-l" aria-hidden="true"></span></span><small lang="fr">{fr}</small></li>
				{/each}
			</ul>
		</section>

		<!-- III. Qui : le manifeste ; les mots s'allument à la vitesse de la lecture, la croix se construit avec les trois idées -->
		<section class="manifeste" data-id="manifeste" aria-labelledby="t-manif" lang="oc">
			<h2 id="t-manif" class="lime monta">{@render monta('Qu’es aquò, Lo Ligam ?')}</h2>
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
				<section class="bloc scene {r.c}" id={r.id} style="--n:{r.sota.length}" data-fi={FI_FIGS[/** @type {keyof typeof FI_FIGS} */ (r.id)]} aria-labelledby="t-{r.id}" lang="oc">
					<div class="bloc-fons" aria-hidden="true"></div>
					<div class="bloc-txt">
						<p class="bloc-num">{r.num}</p>
						<h2 id="t-{r.id}" class="lime monta">{@render monta(r.titol)}</h2>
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
				<h2 id="t-crida" class="lime monta">{@render monta('Prèst·a per començar ?')}</h2>
				<div class="crida-acts"><a class="bt" href={VISIO}>Reservar un primièr cors</a><a class="lk" href="/aprene">Començar sol·a</a></div>
			</div>
		</section>
	</main>

	<!-- La page d'une rubrique, ouverte depuis sa tuile : toute dans sa couleur ; les entrées numérotées avec leur ligne,
	     le grand dessin de la rubrique à droite (au téléphone : sous le titre) -->
	<div class="rub {dobèrta?.c ?? ''}" bind:this={rubEl} hidden={!dobèrta} role="dialog" aria-modal="true" aria-labelledby="rub-t" tabindex="-1" lang="oc">
		{#if dobèrta}
			<button type="button" class="lk rub-retour" onclick={tampar}>Tornar a l’acuèlh</button>
			<div class="rub-tete">
				<p class="bloc-num">{dobèrta.num}</p>
				<h2 id="rub-t" class="lime">{dobèrta.titol}</h2>
				<p class="bloc-sota">{dobèrta.sota.join(' ')}</p>
			</div>
			<div class="rub-fig">{@html fig(dobèrta.id)}</div>
			<ol class="rub-lista">
				{#each pòrtas(dobèrta) as po, i (po.oc)}
					<li>
						<span class="rub-n lime" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
						<p class="rub-nom">{#if po.aviat}<span class="bientot">{po.oc}</span>{:else}<a href={po.href}>{po.oc}</a>{/if}{#if po.sota}{' '}<small>{po.sota}</small>{/if}</p>
						{#if po.desc}<p class="rub-desc">{po.desc.oc}</p>{/if}
					</li>
				{/each}
			</ol>
			<a class="lk rub-tota" href={dobèrta.href}>{dobèrta.tota}</a>
		{/if}
	</div>
</div>

<MenuVel bind:dobèrt={menuDobèrt} lang="oc" boton={botonMenu} />
