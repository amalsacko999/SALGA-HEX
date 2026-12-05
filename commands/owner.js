const { add } = require('../core/registry');
const cfg = require('../core/config');

// Fiche de contact WhatsApp (boutons « Message » et « Ajouter aux contacts »)
const vcard = (name, number) => ({
  displayName: name,
  vcard: `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nORG:${cfg.BOT_NAME};\nTEL;type=CELL;type=VOICE;waid=${number}:+${number}\nEND:VCARD`
});

add({ name: 'owner', cat: 'general', desc: 'contact owner', async run(ctx) {
  const [c1, c2] = cfg.CREATORS;

  const texte = `┌─────────────────────────┐
│      𝗖𝗢𝗡𝗧𝗔𝗖𝗧 𝗢𝗪𝗡𝗘𝗥       │
└─────────────────────────┘

👑 Propriétaire : *${cfg.OWNER.name}*

📞 Numéros officiels
1️⃣ ${c1.name} — wa.me/${c1.number}
2️⃣ ${c2.name} — wa.me/${c2.number}

📶 Chaîne officielle
${cfg.CHANNEL_LINK}

─────────────────────────
Merci de contacter uniquement ces
numéros pour toute demande liée
à *${cfg.BOT_NAME}*.
─────────────────────────`;

  await ctx.send({ image: { url: cfg.MENU_IMAGE }, caption: texte });

  for (const c of [c1, c2]) {
    await ctx.send({ contacts: { displayName: c.name, contacts: [vcard(c.name, c.number)] } });
    await new Promise(r => setTimeout(r, 400));
  }
} });
