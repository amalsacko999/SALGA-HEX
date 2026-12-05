const { add } = require('../core/registry');
const { getJson } = require('../lib/util');

add({ name: 'trt', cat: 'general', desc: 'traduction', async run(ctx) {
  if (ctx.args.length < 2) return ctx.reply('👉 Exemple : *trt en Bonjour tout le monde*');
  const lang = ctx.args[0];
  const texte = ctx.args.slice(1).join(' ');
  try {
    const r = await getJson('https://api.mymemory.translated.net/get', { params: { q: texte, langpair: `fr|${lang}` } });
    const out = r?.responseData?.translatedText;
    if (!out) return ctx.reply('⚠️ Traduction indisponible pour cette langue.');
    await ctx.reply(`🌐 ${out}`);
  } catch { await ctx.reply('⚠️ Service de traduction momentanément indisponible.'); }
} });
