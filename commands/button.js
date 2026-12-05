// button — message avec boutons : button Titre | Bouton1 | Bouton2 | Bouton3
// Code de OLD-STUDIO MD V3 adapté. WhatsApp n'affiche pas toujours les boutons avec le Baileys officiel :
// dans ce cas le bot bascule sur une liste numérotée.
const { add } = require('../core/registry');
const cfg = require('../core/config');

add({ name: 'button', cat: 'editing', desc: 'message avec boutons', async run(ctx) {
  const input = ctx.q.trim();
  if (!input.includes('|')) {
    return ctx.reply('🔘 *BUTTON*\n\nUtilisation :\n*button Titre | Bouton1 | Bouton2 | Bouton3*\n\nExemple :\n*button Tu choisis ? | Oui | Non | Peut-être*\n\n_3 boutons maximum. Marche mieux en discussion privée._');
  }
  const parts = input.split('|').map(p => p.trim()).filter(Boolean);
  if (parts.length < 2) return ctx.reply('❌ Il faut un titre + au moins 1 bouton.\nExemple : *button Salut | OK*');
  const title = parts[0];
  const labels = parts.slice(1, 4);
  const buttons = labels.map((t, i) => ({
    name: 'quick_reply',
    buttonParamsJson: JSON.stringify({ display_text: t, id: `btn_${i + 1}_${t.replace(/\s+/g, '_').slice(0, 20)}` })
  }));
  try {
    await ctx.send({ text: title, footer: cfg.BOT_NAME, interactiveButtons: buttons });
  } catch {
    await ctx.reply(`🔘 *${title}*\n\n${labels.map((t, i) => `${i + 1}. ${t}`).join('\n')}\n\n_Réponds avec le numéro_`);
  }
} });
