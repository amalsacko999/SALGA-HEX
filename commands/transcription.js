const { add } = require('../core/registry');
const cfg = require('../core/config');
const { download } = require('../lib/util');
const { pickMedia, quotedContent } = require('../lib/helpers');
const axios = require('axios');

async function run(ctx) {
  if (!cfg.GEMINI_API_KEY) return ctx.reply('⚠️ Aucune clé Google AI Studio configurée (GEMINI_API_KEY manquant côté serveur).');

  const mm = pickMedia({ m: ctx.m, quoted: quotedContent(ctx) }, ['audioMessage']);
  if (!mm) return ctx.reply('👉 *Réponds à un audio/message vocal* avec *transcription*.');

  await ctx.reply('⏳ Transcription en cours...');
  try {
    const buf = await download(mm.content, 'audio');
    const b64 = buf.toString('base64');
    const mime = mm.content.mimetype || 'audio/ogg';

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${cfg.GEMINI_API_KEY}`;
    const r = await axios.post(url, {
      contents: [{
        parts: [
          { text: "Transcris cet audio mot pour mot, dans la langue d'origine. Réponds uniquement avec le texte transcrit, sans commentaire ni traduction." },
          { inline_data: { mime_type: mime, data: b64 } }
        ]
      }]
    }, { timeout: 60000 });

    const texte = r.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!texte) return ctx.reply('❌ Impossible de transcrire cet audio.');
    await ctx.reply(`📝 *Transcription*\n\n${texte}`);
  } catch (e) {
    await ctx.reply('⚠️ Service de transcription momentanément indisponible.');
  }
}

for (const name of ['transcription', 'transcrire']) {
  add({ name, cat: 'general', desc: 'audio → texte', run });
}
