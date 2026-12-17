const { add } = require('../core/registry');

async function run(ctx) {
  await ctx.sock.groupSettingUpdate(ctx.from, 'announcement');
  await ctx.reply('🔇 Groupe fermé : seuls les admins peuvent écrire.');
}

for (const name of ['mute', 'close']) {
  add({ name, cat: 'admin', desc: 'fermer le groupe', group: true, admin: true, botAdmin: true, run });
}
