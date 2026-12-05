// antireadmore — découpe un long texte en plusieurs messages pour qu'aucun « Lire la suite » n'apparaisse.
//   antireadmore <texte long>      (ou réponds à un message avec : antireadmore)
// Envoi unique dans la discussion courante. Le code d'origine de OLD-STUDIO rejoignait un groupe par lien
// et renvoyait le message toutes les 3 secondes sans fin : ce comportement de flood n'est volontairement
// pas repris (risque de bannissement du numéro et de harcèlement de groupes).
const { add } = require('../core/registry');
const { textOf, sleep } = require('../lib/util');

function split(text, size = 800) {
  const out = [];
  let rest = text.trim();
  while (rest.length) {
    if (rest.length <= size) { out.push(rest); break; }
    let at = rest.lastIndexOf('\n', size);
    if (at < size * 0.4) at = rest.lastIndexOf(' ', size);
    if (at < size * 0.4) at = size;
    out.push(rest.slice(0, at).trim());
    rest = rest.slice(at).trimStart();
  }
  return out;
}

async function run(ctx) {
  let text = ctx.q.trim();
  if (text.length < 5 && ctx.quoted) text = textOf(ctx.quoted).trim();
  if (text.length < 5) {
    return ctx.reply('🔓 *ANTI-READMORE*\n\nEnvoie un long texte coupé en plusieurs messages (plus de « Lire la suite »).\n\n*antireadmore <ton long texte>*\nou réponds à un message avec *antireadmore*.');
  }
  if (text.length > 6000) return ctx.reply('⚠️ Texte trop long (6000 caractères maximum).');
  const parts = split(text);
  for (let i = 0; i < parts.length; i++) {
    await ctx.send({ text: parts[i] });
    if (i < parts.length - 1) await sleep(700);
  }
}

for (const name of ['antireadmore', 'arm']) add({ name, cat: 'editing', desc: 'texte long sans « lire la suite »', run });
