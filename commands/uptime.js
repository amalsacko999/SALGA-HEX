const { add } = require('../core/registry');

add({ name: 'uptime', cat: 'general', desc: 'temps actif', async run(ctx) {
  const s = Math.floor(process.uptime());
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  await ctx.reply(`⏱️ Le bot tourne depuis : *${h}h ${m}m ${sec}s*`);
} });
