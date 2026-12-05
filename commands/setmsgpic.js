// setmsgpic — photo/vidéo jointe à chaque réponse texte du bot (OLD-STUDIO MD V3, adapté)
//   setmsgpic        (en répondant à une photo/vidéo, ou en l'envoyant avec « setmsgpic » en légende)
//   setmsgpic off    (retire le média)
// L'attachement se fait dans core/handler.js (ctx.reply).
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { add } = require('../core/registry');
const { download } = require('../lib/util');

const DIR = path.join(process.cwd(), 'data', 'msgpic');

function rmOld(store) {
  const p = store.data.msgPic?.path;
  if (p) { try { fs.unlinkSync(p); } catch {} }
  delete store.data.msgPic;
}

const names = ['setmsgpic', 'msgpic'];
for (const name of names) add({ name, cat: 'owner', desc: 'média sur chaque réponse', owner: true, async run(ctx) {
  const a = (ctx.args[0] || '').toLowerCase();
  if (['off', 'remove', 'delete'].includes(a)) {
    if (!ctx.store.data.msgPic) return ctx.reply('❌ Aucun média n\'est défini.', { noPic: true });
    rmOld(ctx.store); ctx.store.save();
    return ctx.reply('✅ *Média retiré !* Le bot répond de nouveau en texte simple.', { noPic: true });
  }

  const src = ctx.quoted?.imageMessage || ctx.quoted?.videoMessage ? ctx.quoted : ctx.m;
  const type = src?.imageMessage ? 'image' : src?.videoMessage ? 'video' : null;
  if (!type) {
    return ctx.reply('📸 *SETMSGPIC*\n\n• Réponds à une *photo* ou *vidéo* avec *setmsgpic*\n• ou envoie le média avec *setmsgpic* en légende\n• *setmsgpic off* → retirer\n\n_Le média choisi sera joint à chaque réponse texte du bot._', { noPic: true });
  }
  const node = src[type + 'Message'];
  let buf = await download(node, type);
  if (!buf?.length) throw new Error('média introuvable');
  if (buf.length > 30 * 1024 * 1024) throw new Error('média trop lourd (30 Mo max)');
  let mimetype = node.mimetype || (type === 'image' ? 'image/jpeg' : 'video/mp4');
  let ext = type === 'image' ? 'jpg' : 'mp4';
  if (type === 'image') {
    try { buf = await sharp(buf).resize(1280, 1280, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 85 }).toBuffer(); mimetype = 'image/jpeg'; } catch {}
  }
  fs.mkdirSync(DIR, { recursive: true });
  rmOld(ctx.store);
  const file = path.join(DIR, `${ctx.s.id}_${Date.now()}.${ext}`);
  fs.writeFileSync(file, buf);
  ctx.store.data.msgPic = { path: file, type, mimetype };
  ctx.store.save();
  const caption = `✅ *Média défini !*\nIl sera joint à chaque réponse texte du bot.\n\n_Pour le retirer : setmsgpic off_`;
  await ctx.send(type === 'video' ? { video: buf, caption, mimetype } : { image: buf, caption, mimetype });
} });
