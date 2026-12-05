// Fonctions automatiques sur les statuts (réglées avec : status on/off, status seen|like|download on/off)
// Code de OLD-STUDIO MD V3 adapté à SALGA-HEX.
const { download, unwrap, typeOf } = require('../lib/util');

async function run(s, msg) {
  const cfg = s.store?.data?.statusSettings;
  if (!cfg?.autoStatus || msg.key.fromMe) return;
  const sock = s.sock;
  const poster = msg.key.participant || msg.participant;

  if (cfg.autoSeen) await sock.readMessages([msg.key]).catch(() => {});

  if (cfg.autoLike && poster) {
    const me = sock.user?.id?.split(':')[0] + '@s.whatsapp.net';
    await sock.sendMessage('status@broadcast', { react: { text: '❤️', key: msg.key } }, { statusJidList: [poster, me] }).catch(() => {});
  }

  if (cfg.autoDownload && msg.message) {
    try {
      const m = unwrap(msg.message);
      const t = typeOf(m);
      if (t === 'imageMessage' || t === 'videoMessage') {
        const kind = t === 'imageMessage' ? 'image' : 'video';
        const buf = await download(m[t], kind);
        if (buf.length > 50 * 1024 * 1024) return;
        const who = msg.pushName || String(poster || '').split('@')[0];
        const caption = `💾 *Statut enregistré*\n\n👤 ${who}${m[t].caption ? `\n📝 ${m[t].caption}` : ''}`;
        const me = sock.user.id.split(':')[0] + '@s.whatsapp.net';
        await sock.sendMessage(me, { [kind]: buf, caption });
      }
    } catch (e) { console.error(`[${s.id}] autostatus:`, e.message); }
  }
}

module.exports = { run };
