// Menu SALGA-HEX — mise en page choisie par le client, 50 commandes réparties en 8 catégories.
const os = require('os');
const cfg = require('./config');

// [nom de commande, libellé affiché, description]
const SECTIONS = [
  ['𝗚𝗘́𝗡𝗘́𝗥𝗔𝗟-𝗛𝗘𝗫', [
    ['menu', 'menu', 'menu'],
    ['help', 'help', 'aide'],
    ['ping', 'ping', 'vitesse'],
    ['alive', 'alive', 'statut bot'],
    ['uptime', 'uptime', 'temps actif'],
    ['owner', 'owner', 'contact owner'],
    ['weather', 'weather', 'météo'],
    ['trt', 'trt', 'traduction'],
    ['tts', 'tts', 'texte en audio'],
    ['groupinfo', 'groupinfo', 'infos groupe'],
    ['loi', 'loi', 'règles groupe']]],
  ['𝗔𝗗𝗠𝗜𝗡-𝗛𝗘𝗫', [
    ['tagall', 'tagall', 'tag tous'],
    ['hidetag', 'hidetag', 'tag discret'],
    ['kick', 'kick', 'expulser'],
    ['promote', 'promote', 'rendre admin'],
    ['warn', 'warn', 'avertir'],
    ['welcome', 'welcome', 'msg bienvenue'],
    ['open', 'open', 'ouvrir groupe'],
    ['close', 'close', 'fermer groupe'],
    ['kickall', 'kickall', 'vider groupe'],
    ['delete', 'delete', 'suppr message'],
    ['save', 'save', 'récup média cité']]],
  ['𝗣𝗥𝗢𝗧𝗘𝗖𝗧𝗜𝗢𝗡-𝗛𝗘𝗫', [
    ['antilink', 'antilink', 'bloque liens'],
    ['antibadword', 'antibadword', 'filtre insultes'],
    ['antibot', 'antibot', 'bloque bots'],
    ['antitag', 'antitag', 'bloque tags'],
    ['antidelete', 'antidelete', 'réaffiche suppr'],
    ['antistatus', 'antistatus', 'bloque statuts'],
    ['antisticker', 'antisticker', 'bloque stickers']]],
  ['𝗧𝗘́𝗟𝗘́𝗖𝗛𝗔𝗥𝗚𝗘𝗠𝗘𝗡𝗧-𝗛𝗘𝗫', [
    ['song', 'song', 'télécharge musique'],
    ['video', 'video', 'télécharge vidéo'],
    ['tiktok', 'tiktok', 'télécharge TikTok'],
    ['facebook', 'facebook', 'télécharge FB'],
    ['play', 'play', 'joue musique'],
    ['ytmp3', 'ytmp3', 'YouTube en MP3'],
    ['ytmp4', 'ytmp4', 'YouTube en MP4'],
    ['lyrics', 'lyrics', 'paroles chanson']]],
  ['𝗜𝗠𝗔𝗚𝗘𝗦-𝗛𝗘𝗫', [
    ['sticker', 'sticker', 'crée sticker'],
    ['take', 'take', 'renomme sticker'],
    ['toimg', 'toimage', 'sticker en image'],
    ['stickersearch', 'stickersearch', 'cherche sticker'],
    ['waouh', 'waouh', 'vue unique'],
    ['humm', 'humm', 'vue unique'],
    ['album', 'album', 'renvoie média'],
    ['image', 'image', 'génère image']]],
  ['𝗙𝗨𝗡-𝗛𝗘𝗫', [
    ['trivia', 'trivia', 'quiz culture'],
    ['tictactoe', 'tictactoe', 'jeu morpion'],
    ['drague', 'drague', 'phrase drague'],
    ['footballnews', 'footballnews', 'actus foot']]],
  ['𝗢𝗪𝗡𝗘𝗥-𝗛𝗘𝗫', [
    ['pair', 'pair', 'code connexion'],
    ['menustyle', 'menustyle', 'style menu'],
    ['autoreacts', 'autoreacts', 'réactions auto'],
    ['setmsgpic', 'setmsgpic', 'média sur réponses']]],
  ['𝗢𝗨𝗧𝗜𝗟𝗦-𝗛𝗘𝗫', [
    ['status', 'status', 'statut + auto on/off'],
    ['button', 'button', 'message boutons'],
    ['list', 'list', 'message liste'],
    ['antireadmore', 'antireadmore', 'texte sans lire +'],
    ['google', 'google', 'recherche web'],
    ['profile', 'profile', 'enregistre photo profil']]]
];

function ramBar() {
  const used = 1 - os.freemem() / os.totalmem();
  const blocks = Math.max(1, Math.round(used * 5));
  return '■'.repeat(blocks) + '□'.repeat(5 - blocks) + ' ' + Math.round(used * 100) + '%';
}

function fmtUptime(s) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return `${h}h ${m}m`;
}

function header(ctx) {
  const ownerName = cfg.OWNER.name || 'CENTRAL-HEX';
  return [
    '╔═〔 🚀 𝗠𝗘𝗡𝗨 🚀 〕═❒',
    '║╭─────────────◆',
    `║│   ❍ ${cfg.BOT_NAME} ❍`,
    '║╰─────────────◆',
    '╚══════════════════❒',
    ` 👤 ${ownerName}`,
    '╔══════════════════🥷',
    '║ ◈ *ᴘʀᴇғɪx:* aucun',
    `║ ◈ *ᴏᴡɴᴇʀ:* ${ownerName}`,
    `║ ◈ *ᴍᴏᴅᴇ:* ${ctx?.store?.data?.mode || 'public'}`,
    '║ ◈ *sᴘᴇᴇᴅ:* rapide ⚡',
    `║ ◈ *ᴜᴘᴛɪᴍᴇ:* ${fmtUptime(process.uptime())}`,
    `║ ◈ *ʀᴀᴍ:* ${ramBar()}`,
    `║ ◈ *ᴠᴇʀsɪᴏɴ:* v${cfg.VERSION}`,
    '╚══════════════════🥷',
    ' 🥷 𝗟𝗜𝗦𝗧𝗘 𝗗𝗘𝗦 𝗖𝗢𝗠𝗠𝗔𝗡𝗗𝗘𝗦'
  ].join('\n');
}

function build(ctx) {
  const out = [header(ctx)];
  SECTIONS.forEach(([title, items]) => {
    out.push('╔══════════════════🥷', `║ ❍ ${title} ❍`);
    items.forEach(([, label, desc]) => out.push(`║ ◈ ${label} → ${desc}`));
    out.push('╚══════════════════❒', '');
  });
  out.push('🥷═══ © 𝗖𝗘𝗡𝗧𝗥𝗔𝗟-𝗛𝗘𝗫 ═══🥷');
  return out.join('\n');
}

// allmenu : version compacte (noms seulement)
function compact() {
  return SECTIONS.map(([title, items]) => `❍ *${title}*\n${items.map(i => i[1]).join(' • ')}`).join('\n\n');
}

module.exports = { build, compact, SECTIONS };
