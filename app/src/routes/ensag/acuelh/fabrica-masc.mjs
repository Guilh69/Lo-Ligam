// Le masque de l'aire occitane sur la carte du début (Romain, 2026-12-05 : « Un masque doit mettre en valeur l'aire
// occitane ») : relief, rivières et noms des rivières à pleine force dans la réunion des six parlers (les contours
// de carta.svg), atténués dehors (30 %), bord adouci sur huit unités par deux traits larges et translucides (pas de
// filtre, pas de nouveau contour visible). Le masque est dans la carte : il suit la caméra, rien n'y bouge.
// À relancer après fabrica-fons.mjs ou fabrica-limits.mjs (il retire d'abord ce qu'il avait posé).
// Usage, depuis app/ : node src/routes/ensag/acuelh/fabrica-masc.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const fichier = new URL('carta.svg', import.meta.url);
let svg = readFileSync(fichier, 'utf8');

// ce qui avait été posé par un passage précédent
svg = svg.replace(/<path id="aire-oc"[^>]*\/><mask id="aire"[\s\S]*?<\/mask>/, '');
svg = svg.replace(/<g class="dins" mask="url\(#aire\)">([\s\S]*?)<\/g><!--\/dins-->/g, '$1');

// la réunion des six parlers : les contours des groupes .reg, mis bout à bout (règle de remplissage non nulle)
const regs = svg.slice(svg.indexOf('<g class="regs">'), svg.indexOf('<g class="etiquetas">'));
const ds = [...regs.matchAll(/<g class="reg reg-\d"[^>]*>((?:<path d="[^"]+"\/>)+)/g)].flatMap((m) => [...m[1].matchAll(/d="([^"]+)"/g)].map((x) => x[1]));
if (ds.length < 6) throw new Error(`contours des parlers introuvables (${ds.length})`);
const C = 'maskUnits="userSpaceOnUse" x="-10" y="-10" width="1020" height="624"';
const usa = (attrs) => `<use href="#aire-oc" ${attrs}/>`;
const defs =
	`<path id="aire-oc" d="${ds.join('')}"/>` +
	`<mask id="aire" ${C}>` +
	`<rect x="-10" y="-10" width="1020" height="624" fill="#fff" fill-opacity=".3"/>` +
	usa('fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="16" stroke-linejoin="round"') +
	usa('fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="8" stroke-linejoin="round"') +
	usa('fill="#fff" stroke="#fff" stroke-width="1" stroke-linejoin="round"') +
	`</mask>`;
svg = svg.replace('</defs>', defs + '</defs>');

// relief et rivières (dans .geo, sous le fondu des bords) ; noms des rivières (dans .etiquetas)
const enveloppa = (debut, fin) => {
	const i = svg.indexOf(debut);
	const j = svg.indexOf(fin, i);
	if (i < 0 || j < 0) throw new Error('repère introuvable : ' + debut);
	svg = svg.slice(0, i) + '<g class="dins" mask="url(#aire)">' + svg.slice(i, j) + '</g><!--/dins-->' + svg.slice(j);
};
enveloppa('<image class="relief"', '<g class="lim"');
// .geo se ferme juste avant .lim : la fermeture de .dins doit précéder celle de .geo
svg = svg.replace('</g></g><!--/dins--><g class="lim"', '</g><!--/dins--></g><g class="lim"');
enveloppa('<g class="rnoms rP">', '<g class="villes');

writeFileSync(fichier, svg);
console.log('carta.svg :', (Buffer.byteLength(svg) / 1024).toFixed(1), 'Ko ; contours :', ds.length);
