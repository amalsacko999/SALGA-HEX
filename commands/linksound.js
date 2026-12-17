const { add } = require('../core/registry');
const { quotedContent } = require('../lib/helpers');
const soundboard = require('../core/soundboard');

add({ name: 'linksound', cat: 'editing', desc: 'associer un son à un sticker', owner: true, async run(ctx) {
  const quoted = quotedContent(ctx);
  const sticker = quoted?.stickerMessage;
  if (!sticker) return ctx.reply("👉 *Réponds à un sticker* avec *linksound*, puis envoie l'audio juste après (60 secondes).");
  const hash = Buffer.from(sticker.fileSha256).toString('hex');
  soundboard.requestLink(ctx.sender, hash);
  await ctx.reply("🔊 Envoie maintenant l'audio à associer à ce sticker (60 secondes).");
} });

add({ name: 'unlinksound', cat: 'editing', desc: 'retirer le son associé à un sticker', owner: true, async run(ctx) {
  const quoted = quotedContent(ctx);
  const sticker = quoted?.stickerMessage;
  if (!sticker) return ctx.reply('👉 *Réponds au sticker concerné* avec *unlinksound*.');
  const hash = Buffer.from(sticker.fileSha256).toString('hex');
  const ok = soundboard.removeSound(hash);
  await ctx.reply(ok ? '✅ Son retiré pour ce sticker.' : 'ℹ️ Ce sticker n\'avait aucun son associé.');
} });
