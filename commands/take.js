const { add } = require('../core/registry');
const cfg = require('../core/config');
const media = require('../lib/media');
const { download } = require('../lib/util');
const { pickMedia } = require('../lib/helpers');

add({ name: 'take', cat: 'editing', desc: 'renommer un sticker', async run(ctx) {
  const mm = pickMedia(ctx, ['stickerMessage']);
  if (!mm) return ctx.reply('👉 *Réponds à un sticker* avec *take Nom du pack | Ton nom*.');
  const [pack, author] = (ctx.q || `${cfg.BOT_NAME} | ${cfg.BOT_NAME}`).split('|').map(s => s.trim());
  const buf = await download(mm.content, 'sticker');
  const newBuf = await media.addExif(buf, pack || cfg.BOT_NAME, author || cfg.BOT_NAME);
  await ctx.send({ sticker: newBuf });
} });
