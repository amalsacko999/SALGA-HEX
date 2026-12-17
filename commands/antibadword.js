const { add } = require('../core/registry');
const protection = require('../core/protection');

add({ name: 'antibadword', cat: 'protection', desc: 'Anti-insultes', group: true, admin: true, async run(ctx) {
  const v = (ctx.args[0] || '').toLowerCase();
  const g = protection.groupCfg(ctx.store, ctx.from);
  if (!['on', 'off'].includes(v)) return ctx.reply(`🛡️ *Anti-insultes* : ${g.antibadword ? '🟢 activé' : '🔴 désactivé'}\nUtilise : *antibadword on* ou *antibadword off*`);
  g.antibadword = v === 'on';
  ctx.store.save();
  const need = g.antibadword && !ctx.isBotAdmin ? '\n⚠️ Attention : le bot doit être *admin* pour agir.' : '';
  await ctx.reply(`${g.antibadword ? '🟢' : '🔴'} *Anti-insultes* ${g.antibadword ? 'activé' : 'désactivé'}.${need}`);
} });
