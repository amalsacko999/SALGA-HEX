const { add } = require('../core/registry');
const protection = require('../core/protection');

add({ name: 'antitag', cat: 'protection', desc: 'Anti-tag abusif', group: true, admin: true, async run(ctx) {
  const v = (ctx.args[0] || '').toLowerCase();
  const g = protection.groupCfg(ctx.store, ctx.from);
  if (!['on', 'off'].includes(v)) return ctx.reply(`🛡️ *Anti-tag* : ${g.antitag ? '🟢 activé' : '🔴 désactivé'}\nUtilise : *antitag on* ou *antitag off*\n(bloque une mention de 6 membres ou plus par un non-admin)`);
  g.antitag = v === 'on';
  ctx.store.save();
  const need = g.antitag && !ctx.isBotAdmin ? '\n⚠️ Attention : le bot doit être *admin* pour agir.' : '';
  await ctx.reply(`${g.antitag ? '🟢' : '🔴'} *Anti-tag* ${g.antitag ? 'activé' : 'désactivé'}.${need}`);
} });
