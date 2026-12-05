<script>
	// Écran 6, « D'où ça vient ? » : sous une explication, la source (livre et
	// page) et un bouton pour signaler une erreur. Rien n'est envoyé dans cet essai.
	// A : les sources toujours visibles sous le texte ; le signalement s'ouvre en dessous.
	// B : un appel de note après chaque phrase ; la source monte du bas, et le
	//     signalement vise cette phrase-là.
	import { tick } from 'svelte';
	import Icona from '#lib/components/Icona.svelte';
	import { LIBRES } from './donadas.js';
	import { mesurar } from './mesura.js';

	let { version = 'A', etat = $bindable(0) } = $props();
	let racina = $state(null);
	// un identifiant par instance : la page montre plusieurs fois cet ecran
	const uid = $props.id();
	// largeur de l ecran : a 840 et plus, la note passe dans la marge, sans feuille
	let larg = $state(0);
	const etendut = $derived(larg >= 840);

	// texte : morceaux alternés, français puis occitan (rendu avec lang="oc").
	// Romain (05-12) : pas de source pour le vocabulaire de base (adieu…) ; un
	// appel de note seulement après ce qui ne l'est pas (ici, un jugement de livre).
	const FRASAS = [
		{ id: 1, texte: ['', 'Adieu', ' sert à dire bonjour et au revoir, à quelqu’un que tu tutoies.'] },
		{ id: 2, texte: ['À quelqu’un que tu vouvoies, ou à un groupe : ', 'Adieu-siatz', '.'] },
		{ id: 3, nota: 1, texte: ['C’est le mot occitan « par excellence ».'], fonts: [[LIBRES.insolit, 'page 22']] },
		{
			id: 4,
			texte: ['Attention au faux ami : en français standard, adieu se dit quand on ne se reverra plus. En occitan, c’est le salut de tous les jours.']
		}
	];
	// B : la note qu'on lit (0 : un signalement sur tout le texte), et ce qui a ouvert la feuille
	let nota = $state(1);
	const notaVista = $derived(etat === 1 && !nota ? 1 : nota);
	const frasaNota = $derived(FRASAS.find((f) => f.nota && f.nota === notaVista));
	let dorbidor = null;
	// marge : la note est mise en avant (etape Source), ou son signalement est ouvert
	const noteForta = $derived(etendut && (etat === 1 || (etat === 2 && nota > 0)));
	const signalNota = $derived(etendut && etat === 2 && nota > 0);
	const signalGeneral = $derived(etendut && etat === 2 && !nota);

	/** À l'ouverture de la feuille, le focus y entre (sans faire défiler la page). */
	function focalizar(el) {
		el.focus({ preventScroll: true });
	}
	/** Marge : la note mise en avant reçoit le focus. */
	function atencio(el, fort) {
		if (fort) el.focus({ preventScroll: true });
		return {
			update(nou) {
				if (nou) el.focus({ preventScroll: true });
			}
		};
	}
	/** Marge : le formulaire qui s'ouvre reçoit le focus. */
	function entrar(el, ok) {
		if (ok) el.focus({ preventScroll: true });
	}
	/** Fermer la feuille et rendre le focus au chiffre qui l'avait ouverte. */
	async function tampar() {
		etat = 0;
		await tick();
		dorbidor?.focus({ preventScroll: true });
	}
</script>

<!-- Échap ne ferme que la feuille de cet écran (la page le montre trois fois) -->
<svelte:window onkeydown={(e) => version === 'B' && etat > 0 && e.key === 'Escape' && racina?.contains(document.activeElement) && tampar()} />

{#snippet bocins(t)}{#each t as b, i (i)}{#if i % 2}<span lang="oc">{b}</span>{:else}{b}{/if}{/each}{/snippet}

{#snippet signalar(cibla)}
	<form class="signal" onsubmit={(e) => e.preventDefault()}>
		<label for="signal-{uid}">Qu’est-ce qui ne va pas{cibla ? ' dans cette phrase' : ''} ?</label>
		<textarea id="signal-{uid}" rows="3" use:entrar={etendut}></textarea>
		<p class="ap-petit">Romain relit chaque signalement. Dans cet essai, rien n’est envoyé.</p>
		<button type="submit" class="pc">Envoyer</button>
	</form>
{/snippet}

{#if version === 'A'}
	<div class="ap-ecran">
		<div class="ap-corps">
			<p class="ap-petit">Unité 1 · Saluer</p>
			<h2 class="ap-gros titol" lang="oc">Adieu</h2>
			{#each FRASAS as f (f.id)}<p class="texte">{@render bocins(f.texte)}</p>{/each}
			<hr class="ap-filet" />
			<h3 class="d-titol">D’où ça vient ?</h3>
			<ul class="fonts">
				<li><i>{LIBRES.insolit}</i>, page 22</li>
				<li><i>{LIBRES.ocben}</i>, pages 17 et 159</li>
				<li class="ap-petit">La remarque sur le faux ami est de Lo Ligam.</li>
			</ul>
			{#if etat === 0}
				<button type="button" class="ap-lien signal-lien" onclick={() => (etat = 1)}><Icona nom="senhal" size="1.1rem" /> Signaler une erreur</button>
			{:else}
				{@render signalar(null)}
			{/if}
		</div>
	</div>
{:else}
	<div class="ap-ecran" bind:this={racina} use:mesurar={(w) => (larg = w)}>
		<div class="ap-corps b-corps" inert={etat > 0 && !etendut}>
			<p class="ap-petit">Unité 1 · Saluer</p>
			<h2 class="ap-gros titol" lang="oc">Adieu</h2>
			{#each FRASAS as f (f.id)}
				<div class="frase">
					<p class="texte">
						{@render bocins(f.texte)}
						{#if f.nota}<button type="button" class="apel" aria-label="D’où ça vient ? Note {f.nota}" onclick={(e) => ((dorbidor = e.currentTarget), (nota = f.nota), (etat = 1))}>{f.nota}</button>{/if}
					</p>
					{#if etendut && f.nota}
						<aside class={['marge', noteForta && 'forta']} tabindex="-1" aria-label="Note {f.nota}, d’où ça vient ?" use:atencio={noteForta}>
							<ul class="fonts">
								{#each f.fonts as s (s[0])}<li><span class="m-num">{f.nota}</span> <i>{s[0]}</i>, {s[1]}</li>{/each}
							</ul>
							{#if signalNota}
								{@render signalar(f.nota)}
							{:else}
								<button
									type="button"
									class="ap-lien m-lien"
									onclick={(e) => ((dorbidor = e.currentTarget), (nota = f.nota), (etat = 2))}>Signaler une erreur dans cette phrase</button
								>
							{/if}
						</aside>
					{/if}
				</div>
			{/each}
			<p class="ap-petit">Touche le chiffre pour voir d’où ça vient.</p>
			<button type="button" class="ap-lien signal-lien" onclick={(e) => ((dorbidor = e.currentTarget), (nota = 0), (etat = 2))}><Icona nom="senhal" size="1.1rem" /> Signaler une erreur</button>
			{#if signalGeneral}{@render signalar(null)}{/if}
		</div>
		{#if etat > 0 && !etendut}
			<div class="vel" aria-hidden="true"></div>
			<div class="fuelha" role="dialog" aria-modal="true" aria-label={frasaNota ? 'D’où ça vient ?' : 'Signaler une erreur'} tabindex="-1" use:focalizar>
				<span class="poncha" aria-hidden="true"></span>
				<div class="f-cap">
					<h3 class="d-titol">{#if frasaNota}D’où ça vient ? <span class="ap-petit">note {notaVista}</span>{:else}Signaler une erreur{/if}</h3>
					<button type="button" class="ap-nu" aria-label="Fermer" onclick={tampar}><Icona nom="fermer" size="1.3rem" /></button>
				</div>
				{#if frasaNota}
					<ul class="fonts">
						{#each frasaNota.fonts as s (s[0])}<li><i>{s[0]}</i>, {s[1]}</li>{/each}
					</ul>
				{/if}
				{#if etat === 1 && frasaNota}
					<button type="button" class="pc pc-2" onclick={() => (etat = 2)}><Icona nom="senhal" size="1.1rem" /> Signaler une erreur dans cette phrase</button>
				{:else}
					{@render signalar(frasaNota ? notaVista : null)}
				{/if}
			</div>
		{/if}
	</div>
{/if}

<style>
	.titol {
		font-size: 2.8rem;
		color: var(--t-aur-gros);
	}
	.texte {
		font-size: 1.08rem;
		line-height: 1.6;
	}
	/* un mot occitan ne se coupe pas a son trait d union (Adieu-siatz) */
	.texte span[lang='oc'] {
		white-space: nowrap;
	}
	.d-titol {
		margin: 0;
		font-size: 1.05rem;
		font-weight: 700;
	}
	.fonts {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		line-height: 1.45;
	}
	.signal-lien {
		align-self: flex-start;
		padding-left: 0;
	}
	.signal {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.signal label {
		font-weight: 700;
	}
	.signal textarea {
		width: 100%;
		padding: 0.6rem;
		border: 1px solid var(--t-tinta-2);
		border-radius: 8px;
		background: var(--t-fons);
		color: var(--t-tinta);
		font: inherit;
		resize: vertical;
	}
	.signal textarea:focus-visible {
		outline: 3px solid var(--t-aur);
		outline-offset: 1px;
	}
	.signal .pc {
		width: 100%;
	}

	/* B : l appel de note, puis la feuille */
	.apel {
		display: inline-grid;
		place-items: center;
		min-width: 1.7rem;
		height: 1.7rem;
		margin-left: 0.2rem;
		padding: 0 0.3rem;
		border: 1px solid var(--t-tinta-2);
		border-radius: 4px;
		background: transparent;
		color: var(--t-tinta);
		font: 700 0.8rem/1 var(--font-body);
		vertical-align: 0.15em;
		cursor: pointer;
	}
	/* zone de toucher de 44 px autour du petit chiffre */
	.apel {
		position: relative;
	}
	.apel::after {
		content: '';
		position: absolute;
		inset: -0.6rem;
	}
	.apel:focus-visible {
		outline: 3px solid var(--t-aur);
		outline-offset: 2px;
	}
	.vel {
		position: absolute;
		inset: 0;
		background: var(--t-vel);
	}
	.fuelha {
		position: absolute;
		right: 0;
		bottom: 0;
		left: 0;
		display: flex;
		flex-direction: column;
		gap: 0.8rem;
		max-height: 85%;
		padding: 0.8rem 1.25rem 1.25rem;
		overflow-y: auto;
		border-radius: 14px 14px 0 0;
		background: var(--t-fons);
		box-shadow: 0 -3px 6px var(--pc-ombre);
		animation: monta 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	.poncha {
		align-self: center;
		width: 2.5rem;
		height: 3px;
		border-radius: 2px;
		background: var(--t-linha);
	}
	.f-cap {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	.fuelha .pc-2 {
		width: 100%;
	}
	@keyframes monta {
		from {
			transform: translateY(100%);
		}
	}

	/* tablette debout : le texte en colonne centrale, la feuille a sa largeur */
	@container ecran (min-width: 600px) {
		.titol {
			font-size: 3.6rem;
		}
		.texte {
			font-size: 1.2rem;
		}
		.fuelha {
			right: max(0px, calc((100% - 36rem) / 2));
			left: max(0px, calc((100% - 36rem) / 2));
			padding: 1rem 2rem 2rem;
		}
	}
	/* ordinateur : notes en marge, comme dans un livre. Une colonne de texte de
	   34 rem et une marge de 16 rem ; la note reste a la hauteur de sa phrase,
	   sans feuille. Etape Source : mise en avant ; etape Signaler : le formulaire
	   s ouvre dans la marge, sous la note */
	@container ecran (min-width: 840px) {
		.b-corps {
			padding-inline: max(1rem, calc((100% - 52rem) / 2));
		}
		.b-corps > * {
			max-width: 34rem;
		}
		.frase {
			position: relative;
		}
		.marge {
			position: absolute;
			top: 0.3rem;
			left: calc(100% + 1.5rem);
			width: 16rem;
			padding-top: 0.5rem;
			border-top: 1px solid var(--t-linha);
			color: var(--t-tinta-2);
			font-size: 0.85rem;
			line-height: 1.4;
			outline: none;
		}
		.marge.forta {
			border-top: 2px solid var(--t-tinta);
			color: var(--t-tinta);
			font-size: 0.95rem;
		}
		.marge .fonts {
			gap: 0.3rem;
		}
		.m-num {
			display: inline-grid;
			place-items: center;
			min-width: 1.3rem;
			height: 1.3rem;
			margin-right: 0.2rem;
			border: 1px solid currentColor;
			border-radius: 4px;
			font-weight: 700;
			font-size: 0.75rem;
		}
		.m-lien {
			justify-content: flex-start;
			margin-top: 0.3rem;
			padding-left: 0;
			font-size: inherit;
			text-align: left;
		}
		.marge .signal {
			margin-top: 0.6rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.fuelha {
			animation: none;
		}
	}
</style>
