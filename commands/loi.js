const { add } = require('../core/registry');
const cfg = require('../core/config');

add({ name: 'loi', cat: 'general', desc: 'règles groupe', async run(ctx) {
  await ctx.reply(
    `📜 *RÈGLES DE ${cfg.BOT_NAME}*\n\n` +
    `1. Respect entre membres.\n` +
    `2. Pas de spam ni de liens non autorisés.\n` +
    `3. Pas d'insultes ni de contenu inapproprié.\n` +
    `4. Les décisions des admins sont à respecter.\n\n` +
    `⬡ ${cfg.BOT_NAME} ⬡`
  );
} });
