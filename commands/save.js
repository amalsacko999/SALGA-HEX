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
  // Message cité : celui fourni par WhatsApp, sinon la copie gardée en cache par le bot
  const id = ci.stanzaId;
  const cached = id && (ctx.s?.cache?.get(id)?.message || ctx.s?.statusCache?.get(id)?.message);
  const content = ci.quotedMessage ? unwrap(ci.quotedMessage) : (cached ? unwrap(cached) : null);

  if (!content) {
    // "save" explicite -> rappel ; "humm"/"waouh" -> silence (mots courants en conversation)
    if (ctx.cmd === 'save') return ctx.reply('📌 *Usage :* réponds à une photo, vidéo ou vocal (vue unique inclus) avec *save*.');
    return;
  }

  const media = findMedia(content);
  if (!media) {
    if (ctx.cmd === 'save') return ctx.reply('❌ *Aucune photo, vidéo ou audio trouvé dans ce message.*');
    return;
  }
  if (num(media.node.fileLength) > MAX_BYTES) return ctx.reply('❌ *Média trop lourd (max 64 Mo).*');

  await ctx.react('⏳');
  const key = { remoteJid: ctx.from, id, participant: ci.participant, fromMe: false };
  let buffer = null;

  try { buffer = await download(media.node, media.kind); } catch (_) {}
  if (!buffer || !buffer.length) {
    const msg = { key, message: content };
    try {
      buffer = await downloadMediaMessage(msg, 'buffer', {}, { reuploadRequest: ctx.sock.updateMediaMessage });
    } catch (_) {
      try { buffer = await downloadMediaMessage(msg, 'buffer', {}); } catch (_) {}
    }
  }

  if (!buffer || !buffer.length) {
    await ctx.react('❌');
    return ctx.reply('❌ *Impossible de télécharger ce média (expiré ou déjà ouvert).*');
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
