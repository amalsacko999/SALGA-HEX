// album — renvoie le média cité (photo/vidéo) « façon album » (code de OLD-STUDIO MD V3 adapté)
// Note : un vrai albumMessage WhatsApp n'existe pas dans le Baileys officiel ; comme dans OLD-STUDIO,
// le média est renvoyé tel quel, avec la légende que tu écris après « album ».
const { add } = require('../core/registry');
const { download } = require('../lib/util');

add({ name: 'album', cat: 'editing', desc: 'renvoie photo/vidéo citée', async run(ctx) {
  const src = ctx.quoted?.imageMessage || ctx.quoted?.videoMessage ? ctx.quoted : ctx.m;
  const type = src?.imageMessage ? 'image' : src?.videoMessage ? 'video' : null;
  if (!type) {
    return ctx.reply('🖼️ *ALBUM*\n\nRéponds à une *photo* ou une *vidéo* avec *album* (tu peux ajouter une légende : *album Mes vacances*).\nTu peux aussi envoyer le média avec *album* en légende.');
  }
  const node = src[type + 'Message'];
  const buf = await download(node, type);
  if (!buf?.length) throw new Error('média introuvable, réessaie');
  const caption = ctx.args.join(' ');
  if (type === 'video') await ctx.send({ video: buf, caption, mimetype: node.mimetype || 'video/mp4' });
  else await ctx.send({ image: buf, caption });
} });
