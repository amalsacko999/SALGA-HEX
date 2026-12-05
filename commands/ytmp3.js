// ytmp3 — YouTube en MP3 (code de OLD-STUDIO MD V3 adapté à SALGA-HEX)
const axios = require('axios');
const { add } = require('../core/registry');
const cfg = require('../core/config');
const { ytFind, ytLink } = require('../lib/helpers');

const BASE = 'https://apis.davidcyriltech.my.id';
const YT = /^https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i;
const pickUrl = d => d?.result?.download_url || d?.result?.downloadUrl || d?.result?.url || d?.url || d?.link;

// Source d'origine (OLD-STUDIO) avec 3 essais ; en cas d'échec on bascule sur les sources de SALGA-HEX
async function audioLink(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const { data } = await axios.get(`${BASE}/download/ytmp3?url=${encodeURIComponent(url)}`, { timeout: 30000 });
      const l = pickUrl(data);
      if (l) return l;
    } catch {}
    await new Promise(r => setTimeout(r, 1500));
  }
  return ytLink(url, 'mp3');
}

add({ name: 'ytmp3', cat: 'search', desc: 'YouTube en MP3', async run(ctx) {
  const url = ctx.args[0];
  if (!url || !YT.test(url + '/')) return ctx.reply('🎵 Donne un lien YouTube valide.\nExemple : *ytmp3 https://youtu.be/dQw4w9WgXcQ*');
  let title = 'Audio', artist = '—', duration = '';
  try { const v = await ytFind(url); title = v.title || title; artist = v.author?.name || artist; duration = v.timestamp || ''; } catch {}
  const link = await audioLink(url);
  await ctx.send({ audio: { url: link }, mimetype: 'audio/mpeg', ptt: false, fileName: `${title.replace(/[^\w\s-]/g, '')}.mp3` });
  await ctx.reply(`🎵 *${title}*\n🎤 ${artist}${duration ? '  •  ⏱ ' + duration : ''}\n⬡ ${cfg.BOT_NAME} ⬡`);
} });
