const { add } = require('../core/registry');
const { num } = require('../lib/util');

add({ name: 'promote', cat: 'admin', desc: 'rendre admin', group: true, admin: true, botAdmin: true, async run(ctx) {
  const t = ctx.target();
  if (!t) return ctx.reply('👉 Mentionne le membre ou réponds à son message : *promote @user*');
  await ctx.sock.groupParticipantsUpdate(ctx.from, [t], 'promote');
  await ctx.reply(`👑 @${num(t)} est maintenant admin.`, { mentions: [t] });
} });
