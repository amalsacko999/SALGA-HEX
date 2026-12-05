// waouh / humm — débloque une vue unique (photo, vidéo ou audio) en répondant au message.
// Code de la commande « vv » de OLD-STUDIO MD V3, adapté à SALGA-HEX.
const { add } = require('../core/registry');
const { download } = require('../lib/util');

const WRAPS = ['viewOnceMessageV2', 'viewOnceMessage', 'viewOnceMessageV2Extension', 'ephemeralMessage'];

function unwrapAll(q) {
  let m = q;
  for (let i = 0; i < 4; i++) {
    const w = WRAPS.find(k => m?.[k]);
    if (!w) break;
    m = m[w].message || m[w];
  }
  return m;
}

function findMedia(message) {
  if (message.imageMessage) return ['image', message.imageMessage];
  if (message.videoMessage) return ['video', message.videoMessage];
  if (message.audioMessage) return ['audio', message.audioMessage];
  for (const k of Object.keys(message || {})) {
    if (k.includes('image')) return ['image', message[k]];
    if (k.includes('video')) return ['video', message[k]];
    if (k.includes('audio')) return ['audio', message[k]];
  }
  return [null, null];
}

async function run(ctx) {
  if (!ctx.quotedRaw) {
    return ctx.reply('🔓 *Vue unique*\n\nRéponds à une photo, vidéo ou vocal en *vue unique* avec *' + ctx.cmd + '*.');
  }
  await ctx.react('⏳');
  const [type, node] = findMedia(unwrapAll(ctx.quotedRaw));
  if (!type || !node) {
    await ctx.react('❌');
    return ctx.reply('❌ Ce n\'est pas un média en vue unique, ou ce type n\'est pas supporté.\nEssaie sur une photo, une vidéo ou un audio.');
  }
  try {
    await ctx.react('🔓');
    const buf = await download(node, type);
    if (!buf || buf.length < 100) throw new Error('média vide ou invalide');
    if (buf.length > 50 * 1024 * 1024) throw new Error('média trop lourd (50 Mo max)');
    const caption = `✅ *Vue unique débloquée* (${type})`;
    if (type === 'image') await ctx.send({ image: buf, caption });
    else if (type === 'video') await ctx.send({ video: buf, caption, mimetype: node.mimetype || 'video/mp4' });
    else await ctx.send({ audio: buf, mimetype: node.mimetype || 'audio/mp4', ptt: !!node.ptt });
    await ctx.react('✅');
  } catch (e) {
    console.error(`[${ctx.s?.id}] ${ctx.cmd}:`, e.message);
    await ctx.react('❌');
    await ctx.reply(`❌ Impossible de récupérer ce média : ${e.message}\n\n💡 Réponds vite au message, avant qu'il soit ouvert ou expiré.`);
  }
}

for (const name of ['waouh', 'humm']) add({ name, cat: 'editing', desc: 'débloquer une vue unique', silent: true, run });
