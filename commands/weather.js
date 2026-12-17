const { add } = require('../core/registry');
const { getJson } = require('../lib/util');

add({ name: 'weather', cat: 'search', desc: 'météo', async run(ctx) {
  const ville = ctx.args.join(' ');
  if (!ville) return ctx.reply('👉 Exemple : *weather Conakry*');
  try {
    const geo = await getJson('https://geocoding-api.open-meteo.com/v1/search', { params: { name: ville, count: 1, language: 'fr' } });
    const lieu = geo?.results?.[0];
    if (!lieu) return ctx.reply('❌ Ville introuvable.');
    const w = await getJson('https://api.open-meteo.com/v1/forecast', { params: { latitude: lieu.latitude, longitude: lieu.longitude, current_weather: true } });
    const cw = w?.current_weather;
    if (!cw) return ctx.reply('⚠️ Météo indisponible pour le moment.');
    await ctx.reply(`🌍 *Météo à ${lieu.name}, ${lieu.country}*\n🌡️ Température : ${cw.temperature}°C\n💨 Vent : ${cw.windspeed} km/h`);
  } catch { await ctx.reply('⚠️ Service météo momentanément indisponible.'); }
} });
