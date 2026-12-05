// video — télécharge une vidéo (code de OLD-STUDIO MD V3 adapté à SALGA-HEX)
//   video <nom ou lien YouTube>
const axios = require('axios');
const yts = require('yt-search');
const { add } = require('../core/registry');
const { ytBuffer } = require('../lib/helpers');

const BASE = 'https://apis.davidcyriltech.my.id';
const pickUrl = d => d?.result?.download_url || d?.result?.downloadUrl || d?.result?.url || d?.url || d?.link;

add({ name: 'video', cat: 'search', desc: 'recherche vidéo', async run(ctx) {
  const query = ctx.q.trim();
  if (!query) return ctx.reply('📹 *Téléchargeur de vidéo*\n\nUtilisation :\n*video <nom de la vidéo | lien YouTube>*');

  let videoUrl, videoTitle, videoThumbnail, videoDuration;
  if (query.includes('youtube.com') || query.includes('youtu.be')) {
    videoUrl = query;
  } else {
    const { videos } = await yts(query);
    if (!videos?.length) return ctx.reply('❌ Aucun résultat.');
    ({ url: videoUrl, title: videoTitle, thumbnail: videoThumbnail, timestamp: videoDuration } = videos[0]);
  }

  await ctx.send({
    image: { url: videoThumbnail || 'https://i.ytimg.com/vi/' + (videoUrl.split('v=')[1] || videoUrl.split('/').pop()) + '/hqdefault.jpg' },
    caption: `🎬 *${videoTitle || 'Vidéo YouTube'}*\n⏱ ${videoDuration || 'Inconnue'}\n\n⏳ Téléchargement de la vidéo…`
  });

  // Source de OLD-STUDIO : 3 essais, 2 s d'attente
  let data, downloadUrl;
  for (let retries = 3; retries > 0 && !downloadUrl; retries--) {
    try {
      data = (await axios.get(`${BASE}/download/ytmp4?url=${encodeURIComponent(videoUrl)}`, { timeout: 30000 })).data;
      downloadUrl = pickUrl(data);
    } catch {}
    if (!downloadUrl && retries > 1) await new Promise(r => setTimeout(r, 2000));
  }
  const caption = `✅ *${data?.result?.title || videoTitle || 'Vidéo'}*`;
  if (downloadUrl) return ctx.send({ video: { url: downloadUrl }, caption, mimetype: 'video/mp4' });
  // Secours : sources de SALGA-HEX
  const buf = await ytBuffer(videoUrl, 'mp4');
  await ctx.send({ video: buf, caption, mimetype: 'video/mp4' });
} });
