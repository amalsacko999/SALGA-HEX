const { add } = require('../core/registry');

async function run(ctx) {
  await ctx.sock.groupSettingUpdate(ctx.from, 'not_announcement');
  await ctx.reply('🔊 Groupe ouvert : tout le monde peut écrire.');
}

for (const name of ['unmute', 'open']) {
  add({ name, cat: 'admin', desc: 'ouvrir le groupe', group: true, admin: true, botAdmin: true, run });
}
