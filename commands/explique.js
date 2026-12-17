const { add } = require('../core/registry');
const cfg = require('../core/config');
const { download } = require('../lib/util');
const { pickMedia, quotedContent } = require('../lib/helpers');
const axios = require('axios');

add({ name: 'explique', cat: 'search', desc: 'explique une image (IA)', async run(ctx) {
  if (!cfg.GEMINI_API_KEY) return ctx.reply('⚠️ Aucune clé Google AI Studio configurée (GEMINI_API_KEY manquant côté serveur).');

  const mm = pickMedia({ m: ctx.m, quoted: quotedContent(ctx) }, ['imageMessage', 'stickerMessage']);
  if (!mm) return ctx.reply('👉 *Réponds à une image ou un sticker* avec *explique* (ajoute une question après si tu veux).');

  await ctx.reply('⏳ Analyse en cours...');
  try {
    const buf = await download(mm.content, mm.type);
    const b64 = buf.toString('base64');
    const mime = mm.type === 'sticker' ? 'image/webp' : (mm.content.mimetype || 'image/jpeg');
    const question = ctx.q || 'Explique ce que montre cette image, de façon claire et concise.';

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${cfg.GEMINI_API_KEY}`;
    const r = await axios.post(url, {
      contents: [{ parts: [{ text: question }, { inline_data: { mime_type: mime, data: b64 } }] }]
    }, { timeout: 45000 });

    const texte = r.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!texte) return ctx.reply("❌ L'IA n'a pas pu analyser cette image.");
    await ctx.reply(`🔎 ${texte}`);
  } catch { await ctx.reply('⚠️ Service IA momentanément indisponible.'); }
} });
