// song — télécharge une musique (code de OLD-STUDIO MD V3 adapté à SALGA-HEX)
//   song <nom ou lien YouTube>
const axios = require('axios');
const yts = require('yt-search');
const { add } = require('../core/registry');
const { ytLink } = require('../lib/helpers');

const BASE = 'https://apis.davidcyriltech.my.id';
const pickUrl = d => d?.result?.download_url || d?.result?.downloadUrl || d?.result?.url || d?.url || d?.link;

add({ name: 'song', cat: 'search', desc: 'musique', async run(ctx) {
  const query = ctx.q.trim();
  if (!query) return ctx.reply('🎵 *Téléchargeur de musique*\n\nUtilisation :\n*song <nom de la chanson | lien YouTube>*');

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
    caption: `🎶 *${videoTitle || 'Musique YouTube'}*\n⏱ ${videoDuration || 'Inconnue'}\n\n⏳ Téléchargement de l'audio…`
  });

  // Source de OLD-STUDIO : 3 essais, 2 s d'attente
  let data, downloadUrl;
  for (let retries = 3; retries > 0 && !downloadUrl; retries--) {
    try {
      data = (await axios.get(`${BASE}/download/ytmp3?url=${encodeURIComponent(videoUrl)}`, { timeout: 30000 })).data;
      downloadUrl = pickUrl(data);
    } catch {}
    if (!downloadUrl && retries > 1) await new Promise(r => setTimeout(r, 2000));
  }
  // Secours : sources de SALGA-HEX
  if (!downloadUrl) downloadUrl = await ytLink(videoUrl, 'mp3');

  await ctx.send({ audio: { url: downloadUrl }, mimetype: 'audio/mpeg', fileName: `${data?.result?.title || videoTitle || 'song'}.mp3`, ptt: false });
} });
