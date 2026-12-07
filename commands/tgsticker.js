const { add } = require('../core/registry');
const cfg = require('../core/config');
const { getJson, getBuffer, sleep } = require('../lib/util');
const media = require('../lib/media');

const MAX_STICKERS = 25; // un peu moins qu'avant : les vidéos pèsent plus lourd à convertir

function extractPackName(input) {
  const m = input.match(/(?:t\.me\/addstickers\/|^)([a-zA-Z0-9_]+)/);
  return m ? m[1] : null;
}

add({ name: 'tgsticker', cat: 'editing', desc: 'stickers Telegram → WhatsApp (animés inclus)', async run(ctx) {
  if (!cfg.TELEGRAM_BOT_TOKEN) return ctx.reply('⚠️ Aucun token Telegram configuré (TELEGRAM_BOT_TOKEN manquant côté serveur).');

  const packName = extractPackName(ctx.q || '');
  if (!packName) return ctx.reply('👉 Exemple : *tgsticker https://t.me/addstickers/NomDuPack*');

  const api = `https://api.telegram.org/bot${cfg.TELEGRAM_BOT_TOKEN}`;

  let set;
  try {
    const r = await getJson(`${api}/getStickerSet`, { params: { name: packName } });
    if (!r.ok) return ctx.reply('❌ Pack introuvable. Vérifie le lien.');
    set = r.result;
  } catch { return ctx.reply('⚠️ Impossible de contacter Telegram pour le moment.'); }

  // is_video  -> stickers vidéo (.webm) : convertibles en vrai sticker animé
  // is_animated (et pas is_video) -> vieux format Lottie (.tgs) : non pris en charge
  const utilisables = set.stickers.filter(s => !s.is_animated || s.is_video);
  const lottieIgnores = set.stickers.length - utilisables.length;
  if (!utilisables.length) return ctx.reply("⚠️ Ce pack ne contient que de vieux stickers Lottie (.tgs), non pris en charge pour l'instant.");

  const toSend = utilisables.slice(0, MAX_STICKERS);
  const nbAnimes = toSend.filter(s => s.is_video).length;
  await ctx.reply(
    `📦 *${set.title}*\n${toSend.length} sticker(s) en cours d'envoi ` +
    `(${nbAnimes} animé(s), ${toSend.length - nbAnimes} statique(s))` +
    `${lottieIgnores ? `\n⏭️ ${lottieIgnores} vieux sticker(s) Lottie ignoré(s)` : ''}...`
  );

  let envoyes = 0;
  for (const s of toSend) {
    try {
      const f = await getJson(`${api}/getFile`, { params: { file_id: s.file_id } });
      const filePath = f?.result?.file_path;
      if (!filePath) continue;
      const buf = await getBuffer(`https://api.telegram.org/file/bot${cfg.TELEGRAM_BOT_TOKEN}/${filePath}`);

      const webp = s.is_video
        ? await media.videoToWebp(buf, 'webm')   // sticker vidéo -> vrai webp animé
        : await media.imageToWebp(buf);          // sticker statique -> webp fixe

      const withExif = await media.addExif(webp, set.title, cfg.BOT_NAME);
      await ctx.send({ sticker: withExif });
      envoyes++;
      await sleep(s.is_video ? 1200 : 600); // les conversions vidéo sont plus lourdes, on laisse plus de marge
    } catch { /* un sticker qui échoue ne bloque pas les suivants */ }
  }

  if (!envoyes) await ctx.reply("❌ Aucun sticker n'a pu être envoyé.");
} });
