const { add } = require('../core/registry');
const { num } = require('../lib/util');
const protection = require('../core/protection');

add({ name: 'msgcount', cat: 'search', desc: 'messages du membre', group: true, async run(ctx) {
  const target = ctx.target() || ctx.sender;
  const g = protection.groupCfg(ctx.store, ctx.from);
  const count = (g.counts || {})[num(target)] || 0;
  await ctx.send({ text: `📨 @${num(target)} a envoyé *${count}* message(s) dans ce groupe.`, mentions: [target] });
} });
