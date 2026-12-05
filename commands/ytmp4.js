// ytmp4 — YouTube en MP4, 10 minutes maximum (code de OLD-STUDIO MD V3 adapté à SALGA-HEX)
const axios = require('axios');
const { add } = require('../core/registry');
const cfg = require('../core/config');
const { ytFind, ytBuffer } = require('../lib/helpers');

const BASE = 'https://apis.davidcyriltech.my.id';
const YT = /^https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i;
const pickUrl = d => d?.result?.download_url || d?.result?.downloadUrl || d?.result?.url || d?.url || d?.link;

async function videoLink(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const { data } = await axios.get(`${BASE}/download/ytmp4?url=${encodeURIComponent(url)}`, { timeout: 30000 });
      const l = pickUrl(data);
      if (l) return l;
    } catch {}
    await new Promise(r => setTimeout(r, 1500));
  }
  return null;
}

add({ name: 'ytmp4', cat: 'search', desc: 'YouTube en MP4', async run(ctx) {
  const url = ctx.args[0];
  if (!url || !YT.test(url + '/')) return ctx.reply('🎬 Donne un lien YouTube valide.\nExemple : *ytmp4 https://youtu.be/dQw4w9WgXcQ*');
  let title = 'Vidéo', artist = '—', duration = '', sec = 0;
  try { const v = await ytFind(url); title = v.title || title; artist = v.author?.name || artist; duration = v.timestamp || ''; sec = v.seconds || 0; } catch {}
  if (sec > 600) return ctx.reply('⏱️ Vidéo trop longue (10 minutes maximum). Utilise *ytmp3* ou *song* pour l\'audio seul.');
  const caption = `▶️ *${title}*\n👤 ${artist}${duration ? '  •  ⏱ ' + duration : ''}\n⬡ ${cfg.BOT_NAME} ⬡`;
  const link = await videoLink(url);
  if (link) return ctx.send({ video: { url: link }, mimetype: 'video/mp4', caption });
  const buf = await ytBuffer(url, 'mp4');
  await ctx.send({ video: buf, mimetype: 'video/mp4', caption });
} });
