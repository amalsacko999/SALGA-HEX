// autoreacts on/off — le bot réagit automatiquement aux messages reçus (OLD-STUDIO MD V3, adapté)
// La réaction elle-même est déclenchée dans core/handler.js.
const { add } = require('../core/registry');

add({ name: 'autoreacts', cat: 'owner', desc: 'réactions automatiques', owner: true, async run(ctx) {
  const a = (ctx.args[0] || '').toLowerCase();
  if (a === 'on') { ctx.store.data.autoReacts = true; ctx.store.save(); return ctx.reply('✅ *Auto-réactions activées !*'); }
  if (a === 'off') { ctx.store.data.autoReacts = false; ctx.store.save(); return ctx.reply('❌ *Auto-réactions désactivées.*'); }
  await ctx.reply(`⚙️ *AUTOREACTS* : ${ctx.store.data.autoReacts ? '🟢 activé' : '🔴 désactivé'}\n\nUtilise : *autoreacts on* ou *autoreacts off*`);
} });
