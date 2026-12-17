const { add } = require('../core/registry');
const cfg = require('../core/config');
const { quotedContent } = require('../lib/helpers');
const { textOf } = require('../lib/util');
const axios = require('axios');

add({ name: 'resume', cat: 'search', desc: 'résume un texte (IA)', async run(ctx) {
  if (!cfg.GEMINI_API_KEY) return ctx.reply('⚠️ Aucune clé Google AI Studio configurée (GEMINI_API_KEY manquant côté serveur).');

  const quoted = quotedContent(ctx);
  const texteSource = ctx.q || (quoted && textOf(quoted));
  if (!texteSource) return ctx.reply('👉 *Réponds à un long message* avec *resume*, ou tape *resume <texte>*.');

  await ctx.reply('⏳ Résumé en cours...');
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${cfg.GEMINI_API_KEY}`;
    const r = await axios.post(url, {
      contents: [{ parts: [{ text: `Résume ce texte en quelques points clés courts, en français :\n\n${texteSource}` }] }]
    }, { timeout: 45000 });

    const resume = r.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!resume) return ctx.reply('❌ Impossible de résumer ce texte.');
    await ctx.reply(`📝 *Résumé*\n\n${resume}`);
  } catch { await ctx.reply('⚠️ Service IA momentanément indisponible.'); }
} });
