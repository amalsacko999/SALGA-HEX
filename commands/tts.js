const { add } = require('../core/registry');

add({ name: 'tts', cat: 'general', desc: 'texte en audio', async run(ctx) {
  const texte = ctx.args.join(' ');
  if (!texte) return ctx.reply('👉 Exemple : *tts Bonjour la famille*');
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=fr&client=tw-ob&q=${encodeURIComponent(texte)}`;
  try { await ctx.send({ audio: { url }, mimetype: 'audio/mp4', ptt: true }); }
  catch { await ctx.reply('⚠️ Service de synthèse vocale momentanément indisponible.'); }
} });
