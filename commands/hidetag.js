const { add } = require('../core/registry');

add({ name: 'hidetag', cat: 'admin', desc: 'tag discret', group: true, admin: true, async run(ctx) {
  const meta = await ctx.sock.groupMetadata(ctx.from).catch(() => null);
  if (!meta) return ctx.reply('⚠️ Impossible de récupérer les membres du groupe.');
  const mentions = meta.participants.map(p => p.id);
  await ctx.send({ text: ctx.q || '📢 Message important', mentions });
} });
