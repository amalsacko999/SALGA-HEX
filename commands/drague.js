const { add } = require('../core/registry');
const { pick } = require('../lib/util');

const PHRASES = [
  "Tu es wifi et moi je cherche du réseau, on se connecte ? 📶",
  "Si être beau/belle était un crime, tu serais en prison à vie.",
  "Tu crois au coup de foudre ou je repasse dans le groupe ?",
  "T'es pas Google, mais t'as tout ce que je cherche.",
  "On dirait que tu es fatigué(e)... t'as dû courir dans mes pensées toute la nuit.",
  "Si je pouvais réarranger l'alphabet, je mettrais U et I ensemble."
];

add({ name: 'drague', cat: 'search', desc: 'phrase drague', async run(ctx) {
  await ctx.reply(`💘 ${pick(PHRASES)}`);
} });
