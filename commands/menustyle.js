const { add } = require('../core/registry');

add({ name: 'menustyle', cat: 'general', desc: 'style menu', owner: true, async run(ctx) {
  await ctx.reply('🎨 Un seul style de menu est actif pour le moment sur SALGA-HEX. D\'autres styles pourront être ajoutés plus tard.');
} });
