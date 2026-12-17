const { add } = require('../core/registry');

add({ name: 'groupinfo', cat: 'general', desc: 'infos groupe', group: true, async run(ctx) {
  const meta = await ctx.sock.groupMetadata(ctx.from).catch(() => null);
  if (!meta) return ctx.reply('⚠️ Impossible de récupérer les infos du groupe.');
  const admins = meta.participants.filter(p => p.admin).length;
  await ctx.reply(
    `📋 *${meta.subject}*\n` +
    `👥 Membres : ${meta.participants.length} (👑 ${admins} admins)\n` +
    `📝 Description : ${meta.desc || 'Aucune'}\n` +
    `🆔 ID : ${meta.id}`
  );
} });
