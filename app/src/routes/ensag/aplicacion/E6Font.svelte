<script>
	// Écran 6, « D'où ça vient ? » : sous une explication, la source (livre et
	// page) et un bouton pour signaler une erreur. Rien n'est envoyé dans cet essai.
	// A : les sources toujours visibles sous le texte ; le signalement s'ouvre en dessous.
	// B : un appel de note après chaque phrase ; la source monte du bas, et le
	//     signalement vise cette phrase-là.
	import { tick } from 'svelte';
	import Icona from '#lib/components/Icona.svelte';
	import { LIBRES } from './donadas.js';

	let { version = 'A', etat = $bindable(0) } = $props();

	// texte : morceaux alternés, français puis occitan (rendu avec lang="oc")
	const FRASAS = [
		{
			id: 1,
			texte: ['', 'Adieu', ' sert à dire bonjour et au revoir, à quelqu’un que tu tutoies.'],
			fonts: [[LIBRES.insolit, 'page 22'], [LIBRES.ocben, 'page 159 (lexique)']]
		},
		{
			id: 2,
			texte: ['À quelqu’un que tu vouvoies, ou à un groupe : ', 'Adieu-siatz', '.'],
			fonts: [[LIBRES.ocben, 'page 17 (unité 2)'], [LIBRES.insolit, 'page 22']]
		},
		{
			id: 3,
			texte: ['Attention au faux ami : en français standard, adieu se dit quand on ne se reverra plus. En occitan, c’est le salut de tous les jours.'],
			fonts: [],
			nota: 'Remarque de Lo Ligam, tirée du sens donné par les deux livres.'
		}
	];
	// B : la phrase dont on lit la source, et le chiffre qui a ouvert la feuille
	let nota = $state(1);
	const frasaNota = $derived(FRASAS[nota - 1]);
	let dorbidor = null;

	/** À l'ouverture de la feuille, le focus y entre (sans faire défiler la page). */
	function focalizar(el) {
		el.focus({ preventScroll: true });
	}
	/** Fermer la feuille et rendre le focus au chiffre qui l'avait ouverte. */
	async function tampar() {
		etat = 0;
		await tick();
		dorbidor?.focus({ preventScroll: true });
	}
</script>

<svelte:window onkeydown={(e) => version === 'B' && etat > 0 && e.key === 'Escape' && tampar()} />

{#snippet bocins(t)}{#each t as b, i (i)}{#if i % 2}<span lang="oc">{b}</span>{:else}{b}{/if}{/each}{/snippet}

{#snippet signalar(cibla)}
	<form class="signal" onsubmit={(e) => e.preventDefault()}>
		<label for="signal-{version}">Qu’est-ce qui ne va pas{cibla ? ` dans la phrase ${cibla}` : ''} ?</label>
		<textarea id="signal-{version}" rows="3"></textarea>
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
	<div class="ap-ecran">
		<div class="ap-corps" inert={etat > 0}>
			<p class="ap-petit">Unité 1 · Saluer</p>
			<h2 class="ap-gros titol" lang="oc">Adieu</h2>
			{#each FRASAS as f (f.id)}
				<p class="texte">
					{@render bocins(f.texte)}
					<button type="button" class="apel" aria-label="D’où ça vient ? Source de la phrase {f.id}" onclick={(e) => ((dorbidor = e.currentTarget), (nota = f.id), (etat = 1))}>{f.id}</button>
				</p>
			{/each}
			<p class="ap-petit">Touche un chiffre : d’où ça vient, et signaler une erreur sur cette phrase.</p>
		</div>
		{#if etat > 0}
			<div class="vel" aria-hidden="true"></div>
			<div class="fuelha" role="dialog" aria-modal="true" aria-label="D’où ça vient ?" tabindex="-1" use:focalizar>
				<span class="poncha" aria-hidden="true"></span>
				<div class="f-cap">
					<h3 class="d-titol">D’où ça vient ? <span class="ap-petit">phrase {nota}</span></h3>
					<button type="button" class="ap-nu" aria-label="Fermer" onclick={tampar}><Icona nom="fermer" size="1.3rem" /></button>
				</div>
				{#if frasaNota.fonts.length}
					<ul class="fonts">
						{#each frasaNota.fonts as s (s[0])}<li><i>{s[0]}</i>, {s[1]}</li>{/each}
					</ul>
				{:else}
					<p>{frasaNota.nota}</p>
				{/if}
				{#if etat === 1}
					<button type="button" class="pc pc-2" onclick={() => (etat = 2)}><Icona nom="senhal" size="1.1rem" /> Signaler une erreur dans cette phrase</button>
				{:else}
					{@render signalar(nota)}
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
	@media (prefers-reduced-motion: reduce) {
		.fuelha {
			animation: none;
		}
	}
</style>
