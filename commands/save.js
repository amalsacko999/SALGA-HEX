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
  if (!mm) return ctx.reply(`💾 *Réponds à un média* (image, vidéo, audio, statut…) avec *${ctx.cmd}*.`);
  assertDownloadable(mm.content);
  const buf = await download(mm.content, mm.type);
  const p = { [mm.type]: buf };
  if (mm.type === 'audio') p.mimetype = mm.content.mimetype || 'audio/mp4';
  if (mm.type === 'document') { p.mimetype = mm.content.mimetype; p.fileName = mm.content.fileName; }
  if (mm.content.caption) p.caption = mm.content.caption;
  await sendPrivate(ctx, p);
  if (ctx.isGroup || ctx.from !== ctx.sender) await ctx.reply('💾 Média sauvegardé dans ta discussion privée.');
}

// "humm" et "waouh" : mêmes noms que dans le menu voulu, même comportement honnête que "save"
// (un média envoyé normalement, jamais une vue unique — voir la note plus haut).
for (const name of ['save', 'humm', 'waouh']) {
  add({ name, cat: 'editing', desc: 'sauvegarder un média', run });
}
