const { add } = require('../core/registry');
const { download, unwrap } = require('../lib/util');
const { pickMedia, quotedContent, assertDownloadable, sendPrivate } = require('../lib/helpers');

// Comme quotedContent(), mais retombe aussi sur le cache des statuts (ctx.s.statusCache)
// quand WhatsApp n'a pas transmis le média directement dans le message cité —
// c'est ce qui manquait et qui rendait "save" inopérant sur certains statuts.
function quotedOrStatus(ctx) {
  const direct = quotedContent(ctx);
  if (direct) return direct;
  const id = ctx.ctxInfo?.stanzaId;
  const cached = id && ctx.s?.statusCache?.get(id);
  return cached ? unwrap(cached.message) : null;
}

async function run(ctx) {
  const mm = pickMedia({ m: {}, quoted: quotedOrStatus(ctx) }, ['imageMessage', 'videoMessage', 'audioMessage', 'stickerMessage', 'documentMessage']);
  if (!mm) {
    // "save" explicite -> petit rappel utile.
    // "humm"/"waouh" -> silence total : ce sont des mots courants dans une conversation,
    // le bot ne doit réagir QUE quand on répond vraiment à un média avec ces mots.
    if (ctx.cmd === 'save') return ctx.reply('💾 *Réponds à un média* (image, vidéo, audio, statut…) avec *save*.');
    return;
  }
  assertDownloadable(mm.content);
  const buf = await download(mm.content, mm.type);
  const p = { [mm.type]: buf };
  if (mm.type === 'audio') p.mimetype = mm.content.mimetype || 'audio/mp4';
  if (mm.type === 'document') { p.mimetype = mm.content.mimetype; p.fileName = mm.content.fileName; }
  if (mm.content.caption) p.caption = mm.content.caption;
  await sendPrivate(ctx, p);
  if (ctx.isGroup || ctx.from !== ctx.sender) await ctx.reply('💾 Média sauvegardé dans ta discussion privée.');
}

// "save" : commande normale, avec réactions ⏳/✅.
add({ name: 'save', cat: 'editing', desc: 'sauvegarder un média', run });

// "humm" et "waouh" : mêmes noms que dans le menu voulu, même comportement honnête que "save"
// (un média envoyé normalement, jamais une vue unique). silent:true => aucune réaction du bot
// (ni ⏳ ni ✅) quand ces mots sont tapés en dehors d'une réponse à un média.
for (const name of ['humm', 'waouh']) {
  add({ name, cat: 'editing', desc: 'sauvegarder un média', silent: true, run });
}
