const { add } = require('../core/registry');

add({ name: 'delete', cat: 'admin', desc: 'suppr message', group: true, admin: true, botAdmin: true, async run(ctx) {
  const info = ctx.ctxInfo;
  if (!info?.stanzaId) return ctx.reply('👉 Réponds au message à supprimer avec *delete*.');
  try {
    await ctx.sock.sendMessage(ctx.from, {
      delete: { remoteJid: ctx.from, id: info.stanzaId, participant: info.participant, fromMe: false }
    });
  } catch {
    await ctx.reply("⚠️ Je ne peux supprimer que les messages envoyés par le bot, ou par un membre si je suis admin du groupe.");
  }
} });
