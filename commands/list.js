// list — message avec liste de choix : list Titre | Bouton | option1 | option2 …
// Code de OLD-STUDIO MD V3 adapté. Si WhatsApp refuse la liste, le bot envoie une liste numérotée.
const { add } = require('../core/registry');
const cfg = require('../core/config');

add({ name: 'list', cat: 'editing', desc: 'message avec liste', async run(ctx) {
  const input = ctx.q.trim();
  if (!input.includes('|')) {
    return ctx.reply('📋 *LIST*\n\nUtilisation :\n*list Titre | Bouton | Option1 | Option2 | Option3*\n\nExemple :\n*list Menu principal | Ouvrir | Musique | Vidéo | Statut*\n\n_Les options deviennent des lignes à choisir (10 maximum)._');
  }
  const parts = input.split('|').map(p => p.trim()).filter(Boolean);
  if (parts.length < 3) return ctx.reply('❌ Il faut : Titre | Bouton | au moins 1 option.');
  const [title, buttonText] = parts;
  const rows = parts.slice(2, 12).map((opt, i) => ({ id: `list_${i + 1}_${opt.replace(/\s+/g, '_').slice(0, 15)}`, title: opt, description: `Option ${i + 1}` }));
  try {
    await ctx.send({
      text: title, footer: cfg.BOT_NAME,
      interactiveButtons: [{ name: 'single_select', buttonParamsJson: JSON.stringify({ title: buttonText, sections: [{ title: 'Options', rows }] }) }]
    });
  } catch {
    await ctx.reply(`📋 *${title}*\n\n${rows.map((r, i) => `${i + 1}. ${r.title}`).join('\n')}\n\n_Réponds avec le numéro_`);
  }
} });
