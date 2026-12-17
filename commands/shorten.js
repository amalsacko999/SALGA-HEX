const { add } = require('../core/registry');
const { getJson } = require('../lib/util');

add({ name: 'shorten', cat: 'search', desc: 'raccourcir un lien', async run(ctx) {
  const lien = (ctx.q || '').trim();
  if (!/^https?:\/\//i.test(lien)) return ctx.reply('👉 Exemple : *shorten https://exemple.com/un-tres-long-lien*');
  try {
    const r = await getJson('https://is.gd/create.php', { params: { format: 'simple', url: lien } });
    const court = typeof r === 'string' ? r.trim() : null;
    if (!court || !court.startsWith('http')) return ctx.reply('❌ Impossible de raccourcir ce lien.');
    await ctx.reply(`🔗 ${court}`);
  } catch { await ctx.reply('⚠️ Service de raccourcissement momentanément indisponible.'); }
} });
