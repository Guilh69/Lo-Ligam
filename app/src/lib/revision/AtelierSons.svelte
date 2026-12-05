<script>
	// L'atelier des sons (maquette « Réviser et jouer », 2026-12-05) : la palette
	// proposée, son mixeur, ses ambiances, et la preuve que le son sort (onde et
	// pic en décibels, lus sur la sortie réelle). Tout est synthétisé : aucun
	// fichier à charger. Rien ne se joue avant un geste de la personne.
	import { onMount } from 'svelte';
	import Cadre from './Cadre.svelte';
	import { AMBIANCES, ambiance, capacites, chargerReglages, dernier, jouerSon, onde, pic, regler, reglages, vibrer } from './sons.svelte.js';
	import { enDecibels } from './sons-regles.js';

	const GROUPES = [
		{
			titre: 'Les gestes',
			sons: [
				['bois', 'Toucher', 'un petit coup de bois'],
				['papier', 'Glisser', 'un frottement de papier'],
				['pose', 'Poser', 'un papier qui tombe à plat'],
				['retourner', 'Retourner une carte', 'un froissement, puis la pose'],
				['ceramique', 'Valider', 'un tintement de céramique']
			]
		},
		{
			titre: 'Les réponses',
			sons: [
				['nota', 'Bonne réponse', 'une note de l’échelle'],
				['faute', 'Faute', 'grave et brève, jamais punitive'],
				['cloche', 'Réussite', 'une cloche'],
				['acquis', 'Un mot devient su', 'la cloche, puis trois petites notes']
			]
		},
		{
			titre: 'Les quatre notes de la révision',
			sons: [
				['note-1', 'À revoir', 'la plus grave'],
				['note-2', 'Difficile', 'un peu plus haut'],
				['note-3', 'Bien', 'au milieu'],
				['note-4', 'Facile', 'la plus claire']
			]
		}
	];
	const AMBIANCES_TEXTE = { cigales: 'Cigales', vent: 'Vent dans les feuilles', fontaine: 'Fontaine' };
	const COMPARAISON = [
		['Réglages', 'Chaque écran vérifie lui-même le mode muet.', 'Un seul jeu de réglages pour tout le site : muet, volume, discret, équivalent visuel.'],
		['Gestes (toucher, glisser, poser, retourner)', 'Aucun son.', 'Cinq sons courts de papier, de bois et de céramique.'],
		['Bonne réponse', 'Un souffle d’air ou une note, selon l’écran.', 'Une échelle de cinq notes qui monte avec la série, la même partout.'],
		['Faute', 'Une note grave et brève (jeux seulement).', 'La même, reprise partout.'],
		['Mot su', 'Pas de moment à lui.', 'La cloche, puis trois petites notes.'],
		['Quatre notes de la révision', 'N’existent pas : le carnet ne connaît que réussi ou raté.', 'Un son par note, du grave au clair.'],
		['Ambiances', 'Aucune.', 'Cigales, vent, fontaine : éteintes par défaut, jamais lancées seules.'],
		['Téléphone en mode silencieux (iOS)', 'Non traité.', 'Demande de lecture « media », pour que le son sorte.'],
		['Preuve que le son sort', 'À l’oreille.', 'Onde et pic en décibels, lus sur la sortie.']
	];

	let actives = $state({ cigales: false, vent: false, fontaine: false });
	/** @type {{ contexte?: string, sessionAudio?: string | null, vibration?: boolean }} */
	let caps = $state({});
	let decibels = $state(-90);
	let courant = $state('');
	let canvas = $state();
	let image = 0;
	let ecoute = 0;
	let fin = 0;
	let tour = 0;
	let crete = 0;
	const minuteurs = [];

	onMount(() => {
		chargerReglages();
		caps = capacites();
		// le nettoyage vit ici, pas dans onDestroy : il ne doit pas tourner côté serveur
		return () => {
			cancelAnimationFrame(image);
			minuteurs.forEach(clearTimeout);
			for (const n of AMBIANCES) ambiance(n, false);
		};
	});

	// si le son est coupé, les ambiances s'éteignent
	$effect(() => {
		if (reglages.muet || reglages.volume <= 0) for (const n of AMBIANCES) actives[n] = false;
	});

	function surveiller(duree = 3500) {
		fin = Math.max(fin, performance.now() + duree);
		if (!ecoute) {
			ecoute = 1;
			image = requestAnimationFrame(dessiner);
		}
	}
	function dessiner() {
		const now = performance.now();
		const donnees = onde();
		const ctx = canvas?.getContext('2d');
		if (ctx && donnees) {
			const l = canvas.width;
			const h = canvas.height;
			ctx.clearRect(0, 0, l, h);
			ctx.strokeStyle = getComputedStyle(canvas).color;
			ctx.lineWidth = 1.5;
			ctx.beginPath();
			const pas = Math.floor(donnees.length / l) || 1;
			for (let x = 0; x < l; x += 1) {
				const y = h / 2 - donnees[x * pas] * (h / 2 - 2);
				if (x === 0) ctx.moveTo(x, y);
				else ctx.lineTo(x, y);
			}
			ctx.stroke();
			// la crête : le plus haut niveau vu depuis le dernier son, lu à chaque image
			crete = Math.max(crete, pic());
			tour += 1;
			if (tour % 4 === 0) decibels = Math.round(enDecibels(crete) * 10) / 10;
		}
		const ambiante = Object.values(actives).some(Boolean);
		if (now < fin || ambiante) image = requestAnimationFrame(dessiner);
		else ecoute = 0;
	}

	function jouerUn(nom, arg = 0) {
		courant = nom;
		crete = 0;
		const ok = jouerSon(nom, arg);
		if (ok) vibrer(8);
		caps = capacites();
		dernier.evenement = nom;
		dernier.n += 1;
		surveiller();
	}
	function jouerSerie() {
		minuteurs.forEach(clearTimeout);
		minuteurs.length = 0;
		for (let d = 0; d <= 8; d += 1) minuteurs.push(setTimeout(() => jouerUn('nota', d), d * 150));
	}
	function bascule(nom) {
		actives[nom] = !actives[nom];
		ambiance(nom, actives[nom]);
		caps = capacites();
		if (actives[nom]) surveiller(60000);
	}
	const coupe = $derived(reglages.muet || reglages.volume <= 0);
</script>

<Cadre numero="06" titre="Atelier des sons" sous="Écouter la palette, la régler, la mesurer" unitat={6} large>
	<div class="mixeur">
		<div class="reglage">
			<span id="l-muet">Son coupé</span>
			<button type="button" role="switch" aria-checked={reglages.muet} aria-labelledby="l-muet" class="pc-basc" onclick={() => regler({ muet: !reglages.muet })}></button>
		</div>
		<div class="reglage">
			<span id="l-discret">Mode discret (gestes muets, réponses audibles, plus bas)</span>
			<button type="button" role="switch" aria-checked={reglages.discret} aria-labelledby="l-discret" class="pc-basc" onclick={() => regler({ discret: !reglages.discret })}></button>
		</div>
		<div class="reglage">
			<span id="l-visuel">Équivalent visuel (une pulsation à chaque son)</span>
			<button type="button" role="switch" aria-checked={reglages.visuel} aria-labelledby="l-visuel" class="pc-basc" onclick={() => regler({ visuel: !reglages.visuel })}></button>
		</div>
		<label class="volume">
			<span>Volume : <b>{Math.round(reglages.volume * 100)} %</b></span>
			<input type="range" min="0" max="1" step="0.05" value={reglages.volume} oninput={(e) => regler({ volume: Number(e.currentTarget.value) })} />
		</label>
	</div>

	{#if coupe}
		<p class="alerte" role="status">Le son est coupé : rien ne sort, mais l'écran montre chaque événement à la place.</p>
	{/if}

	<div class="mesure">
		<canvas bind:this={canvas} width="280" height="64" aria-hidden="true"></canvas>
		<dl>
			<div><dt>Crête du dernier son</dt><dd>{decibels <= -90 ? 'aucun' : `${String(decibels).replace('.', ',')} dB`}</dd></div>
			<div>
				<dt>Dernier son</dt>
				<dd>
					{courant || 'aucun'}
					{#if reglages.visuel}{#key dernier.n}<span class="pouls" aria-hidden="true"></span>{/key}{/if}
				</dd>
			</div>
		</dl>
		<p class="legende">Lu sur la vraie sortie (analyseur Web Audio), pas calculé d'avance : le plus haut niveau atteint par le dernier son, en décibels pleine échelle (0 dB est le maximum avant saturation). Un compresseur borne les pointes.</p>
	</div>

	<div class="palette">
		{#each GROUPES as g (g.titre)}
			<section class="groupe">
				<h4>{g.titre}</h4>
				<ul>
					{#each g.sons as [nom, titre, texte] (nom)}
						<li>
							<button type="button" class="pc pc-2 son" onclick={() => jouerUn(nom, nom === 'nota' ? 2 : 0)}>
								<span class="titre">{titre}</span>
								<span class="texte">{texte}</span>
							</button>
						</li>
					{/each}
				</ul>
			</section>
		{/each}
		<section class="groupe">
			<h4>L'échelle des bonnes réponses</h4>
			<p class="texte-seul">Cinq notes, qui montent à chaque bonne réponse d'affilée et redescendent doucement après une faute.</p>
			<button type="button" class="pc" onclick={jouerSerie}>Écouter la série de 1 à 9</button>
		</section>
		<section class="groupe">
			<h4>Les ambiances (éteintes par défaut)</h4>
			<ul>
				{#each AMBIANCES as nom (nom)}
					<li class="reglage">
						<span id="a-{nom}">{AMBIANCES_TEXTE[nom] ?? nom}</span>
						<button type="button" role="switch" aria-checked={actives[nom]} aria-labelledby="a-{nom}" class="pc-basc" disabled={coupe} onclick={() => bascule(nom)}></button>
					</li>
				{/each}
			</ul>
			<p class="texte-seul">Jamais lancées seules, éteintes dès que le son est coupé, fondu de deux secondes.</p>
		</section>
	</div>

	<details class="etat" open>
		<summary>Ce que ce navigateur sait faire</summary>
		<ul>
			<li>Contexte audio : <b>{caps.contexte ?? '…'}</b></li>
			<li>Mode « media » (téléphone silencieux, iOS) : <b>{caps.sessionAudio ? caps.sessionAudio : 'non disponible ici'}</b></li>
			<li>Vibration : <b>{caps.vibration ? 'oui' : 'non (iOS ne la permet pas)'}</b></li>
		</ul>
	</details>

	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="comparaison" role="region" tabindex="0" aria-label="Aujourd'hui et proposé : tableau qui défile sur les côtés">
		<h4>Aujourd'hui et proposé</h4>
		<table>
			<thead><tr><th scope="col"></th><th scope="col">Aujourd'hui</th><th scope="col">Proposé</th></tr></thead>
			<tbody>
				{#each COMPARAISON as [q, a, p] (q)}
					<tr><th scope="row">{q}</th><td>{a}</td><td>{p}</td></tr>
				{/each}
			</tbody>
		</table>
	</div>
</Cadre>

<style>
	.mixeur {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
		gap: 0.7rem 2rem;
	}
	.reglage {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.8rem;
		min-height: 44px;
		font-size: 0.95rem;
	}
	.volume {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		font-size: 0.95rem;
	}
	.volume input {
		min-height: 24px;
		accent-color: var(--t-aur, #9c5611);
	}
	.volume input:focus-visible,
	.pc-basc:focus-visible {
		outline: 3px solid var(--t-aur-clar, #ffd98a);
		outline-offset: 3px;
	}
	.alerte {
		margin: 0.8rem 0 0;
		font-weight: 700;
	}
	.mesure {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		gap: 0.6rem 1.4rem;
		margin-top: 1rem;
		padding: 0.9rem 0;
		border-top: 1px solid var(--t-linha);
		border-bottom: 1px solid var(--t-linha);
	}
	canvas {
		width: min(100%, 280px);
		height: 64px;
		color: var(--t-tinta);
		border-bottom: 1px solid var(--t-linha);
	}
	.mesure dl {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.6rem;
		margin: 0;
	}
	.mesure dt {
		font-size: 0.82rem;
		color: var(--t-tinta-2);
	}
	.mesure dd {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0;
		font-family: var(--font-body);
		font-weight: 700;
		font-size: 1.3rem;
	}
	.pouls {
		display: inline-block;
		width: 0.9rem;
		height: 0.9rem;
		border: 2px solid var(--t-aur, #9c5611);
		border-radius: 50%;
		animation: pouls 0.7s ease-out both;
	}
	@keyframes pouls {
		from {
			opacity: 1;
			transform: scale(0.6);
		}
		to {
			opacity: 0;
			transform: scale(2.2);
		}
	}
	.legende {
		grid-column: 1 / -1;
		margin: 0;
		font-size: 0.85rem;
		color: var(--t-tinta-2);
	}
	.palette {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
		gap: 1.2rem 2rem;
		margin-top: 1.1rem;
	}
	.groupe h4 {
		margin: 0 0 0.5rem;
		font-size: 0.95rem;
	}
	.groupe ul {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.son {
		flex-direction: column;
		align-items: flex-start;
		gap: 0.05rem;
		width: 100%;
		text-align: left;
	}
	.son .texte {
		font-size: 0.82rem;
		font-weight: 400;
		color: inherit;
		opacity: 0.85;
	}
	.texte-seul {
		margin: 0 0 0.6rem;
		font-size: 0.88rem;
		color: var(--t-tinta-2);
	}
	.etat {
		margin-top: 1.1rem;
		font-size: 0.92rem;
	}
	.etat summary {
		font-weight: 700;
		cursor: pointer;
	}
	.etat ul {
		margin: 0.4rem 0 0;
		padding-left: 1.1rem;
	}
	.comparaison {
		margin-top: 1.2rem;
		overflow-x: auto;
	}
	.comparaison h4 {
		margin: 0 0 0.5rem;
		font-size: 0.95rem;
	}
	table {
		width: 100%;
		min-width: 34rem;
		border-collapse: collapse;
		font-size: 0.88rem;
	}
	th,
	td {
		padding: 0.5rem 0.7rem 0.5rem 0;
		border-bottom: 1px solid var(--t-linha);
		text-align: left;
		vertical-align: top;
	}
	thead th {
		font-size: 0.8rem;
		color: var(--t-tinta-2);
	}
	/* moins d'animation : le rond ne bouge plus, il s'allume puis s'éteint sur place (l'équivalent visuel du son reste) */
	@keyframes pouls-fixe {
		from {
			opacity: 1;
		}
		to {
			opacity: 0.15;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.pouls {
			animation: pouls-fixe 0.7s linear both;
		}
	}
</style>
