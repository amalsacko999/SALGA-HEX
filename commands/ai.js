const { add } = require('../core/registry');
const cfg = require('../core/config');
const axios = require('axios');

add({ name: 'ai', cat: 'search', desc: 'intelligence artificielle', async run(ctx) {
  if (!cfg.GEMINI_API_KEY) return ctx.reply('⚠️ Aucune clé Google AI Studio configurée (GEMINI_API_KEY manquant côté serveur).');

  const question = ctx.q || ctx.quoted?.conversation || ctx.quoted?.extendedTextMessage?.text;
  if (!question) return ctx.reply('👉 Exemple : *ai explique-moi la photosynthèse*');

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${cfg.GEMINI_API_KEY}`;
    const r = await axios.post(url, {
      contents: [{ parts: [{ text: question }] }]
    }, { timeout: 45000 });

    const texte = r.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!texte) return ctx.reply("❌ L'IA n'a pas pu répondre à cette question.");
    await ctx.reply(texte);
  } catch (e) {
    await ctx.reply('⚠️ Service IA momentanément indisponible.');
  }
} });
