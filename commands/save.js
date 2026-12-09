///© Teddy
// save / humm / waouh — récupère (envoyé en DM) une photo, vidéo ou vocal (y compris en vue unique)
// en répondant au message. Code « vv » de Teddy, adapté à SALGA-HEX.
const { add } = require('../core/registry');
const { unwrap, download } = require('../lib/util');
const { sendPrivate } = require('../lib/helpers');
const { downloadMediaMessage } = require('@whiskeysockets/baileys');

const MAX_BYTES = 64 * 1024 * 1024;

function findMedia(content) {
  if (!content) return null;
  if (content.imageMessage) return { kind: 'image', node: content.imageMessage };
  if (content.videoMessage) return { kind: 'video', node: content.videoMessage };
  if (content.audioMessage) return { kind: 'audio', node: content.audioMessage };
  return null;
}

const num = (v) => (v && typeof v === 'object' && typeof v.toNumber === 'function' ? v.toNumber() : Number(v) || 0);

const DONE_TEXT = '✅ *MÉDIA récupéré avec succès*\n\n_CENTRAL-HEX ne blague jamais_ 😎';

function buildPayload(kind, buffer, node = {}) {
  if (kind === 'image') return { image: buffer };
  if (kind === 'video') return { video: buffer, mimetype: 'video/mp4' };
  return { audio: buffer, mimetype: node.mimetype || 'audio/mpeg', ptt: Boolean(node.ptt) };
}

async function run(ctx) {
  const ci = ctx.ctxInfo || {};
  const id = ci.stanzaId;
  if (!ci.quotedMessage && !id) {
    // "save" explicite -> rappel ; "humm"/"waouh" -> silence (mots courants en conversation)
    if (ctx.cmd === 'save') return ctx.reply('📌 *Usage :* réponds à une photo, vidéo ou vocal (vue unique inclus) avec *save*.');
    return;
  }

  // Sources possibles, de la plus fiable à la moins fiable :
  // 1) le message ORIGINAL gardé en cache par le bot (contient la clé de téléchargement)
  // 2) la copie du statut en cache
  // 3) le message cité fourni par WhatsApp (souvent SANS clé pour les vues uniques)
  const sources = [];
  const orig = id && ctx.s?.cache?.get(id);
  if (orig?.message) sources.push({ key: orig.key, content: unwrap(orig.message) });
  const st = id && ctx.s?.statusCache?.get(id);
  if (st?.message) sources.push({ key: { remoteJid: ctx.from, id, participant: ci.participant, fromMe: false }, content: unwrap(st.message) });
  if (ci.quotedMessage) sources.push({ key: { remoteJid: ctx.from, id, participant: ci.participant, fromMe: false }, content: unwrap(ci.quotedMessage) });

  const usable = sources.map((x) => ({ ...x, media: findMedia(x.content) })).filter((x) => x.media);
  if (!usable.length) {
    if (ctx.cmd === 'save') return ctx.reply('❌ *Aucune photo, vidéo ou audio trouvé dans ce message.*');
    return;
  }
  if (num(usable[0].media.node.fileLength) > MAX_BYTES) return ctx.reply('❌ *Média trop lourd (max 64 Mo).*');

  await ctx.react('⏳');
  let buffer = null, media = null;
  for (const src of usable) {
    media = src.media;
    try { buffer = await download(src.media.node, src.media.kind); } catch (_) {}
    if (!buffer || !buffer.length) {
      const msg = { key: src.key, message: src.content };
      try {
        buffer = await downloadMediaMessage(msg, 'buffer', {}, { reuploadRequest: ctx.sock.updateMediaMessage });
      } catch (_) {
        try { buffer = await downloadMediaMessage(msg, 'buffer', {}); } catch (_) {}
      }
    }
    if (buffer && buffer.length) break;
  }

  if (!buffer || !buffer.length) {
    await ctx.react('❌');
    return ctx.reply('❌ *Impossible de télécharger ce média (expiré, déjà ouvert, ou reçu avant que le bot soit connecté).*');
  }

  // Envoi dans le DM de la personne, puis le message de confirmation dans ce même DM
  await sendPrivate(ctx, buildPayload(media.kind, buffer, media.node));
  await sendPrivate(ctx, { text: DONE_TEXT });
  await ctx.react('✅');
}

add({ name: 'save', cat: 'editing', desc: 'récupérer un média (vue unique incluse)', run });
for (const name of ['humm', 'waouh']) {
  add({ name, cat: 'editing', desc: 'récupérer un média (vue unique incluse)', silent: true, run });
}
