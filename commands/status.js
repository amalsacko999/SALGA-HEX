const { add } = require('../core/registry');
const { download, textOf } = require('../lib/util');
const { statusMedia, sendPrivate, notifyPrivate } = require('../lib/helpers');

// Télécharger un statut WhatsApp : on répond au statut avec « status ».
// Totalement discret : aucun message, aucune réaction dans la discussion — le statut arrive en privé.
const FLAGS = { seen: 'autoSeen', like: 'autoLike', download: 'autoDownload' };
const yn = v => (v ? '🟢 ON' : '🔴 OFF');

// Réglages automatiques (OLD-STUDIO MD V3) : status on/off, status seen|like|download on/off
async function settings(ctx) {
  const st = ctx.store.data.statusSettings = ctx.store.data.statusSettings || { autoStatus: false, autoSeen: false, autoLike: false, autoDownload: false };
  const a = (ctx.args[0] || '').toLowerCase();
  const v = (ctx.args[1] || '').toLowerCase();
  const save = () => ctx.store.save();
  if (a === 'on' || a === 'off') {
    const on = a === 'on';
    Object.assign(st, { autoStatus: on, autoSeen: on, autoLike: on, autoDownload: on }); save();
    return ctx.reply(on ? '✅ *Toutes les fonctions statut : ON*\n👀 vu • ❤️ like • 💾 téléchargement' : '❌ *Toutes les fonctions statut : OFF*');
  }
  if (FLAGS[a] && (v === 'on' || v === 'off')) {
    st[FLAGS[a]] = v === 'on';
    if (v === 'on') st.autoStatus = true;
    save();
    return ctx.reply(`${v === 'on' ? '✅' : '❌'} *Auto ${a} : ${v.toUpperCase()}*`);
  }
  return ctx.reply(`📊 *RÉGLAGES STATUT*\n\n👀 Auto vu : ${yn(st.autoSeen)}\n❤️ Auto like : ${yn(st.autoLike)}\n💾 Auto téléchargement : ${yn(st.autoDownload)}\n\n*status on* / *status off* → tout\n*status seen on|off*\n*status like on|off*\n*status download on|off*`);
}

async function run(ctx) {
  const first = (ctx.args[0] || '').toLowerCase();
  if (['on', 'off', 'seen', 'like', 'download', 'settings', 'reglages', 'réglages'].includes(first)) {
    if (!ctx.isOwner) return ctx.reply('🔒 Réservé au propriétaire du bot.');
    return settings(ctx);
  }
  const m = statusMedia(ctx);

  if (!m) {
    // Statut texte : on envoie son contenu
    if (ctx.ctxInfo?.remoteJid === 'status@broadcast') {
      const cached = ctx.s?.statusCache?.get(ctx.ctxInfo?.stanzaId)?.message;
      const t = (ctx.quoted ? textOf(ctx.quoted) : cached?.conversation || '').trim();
      if (t) await sendPrivate(ctx, { text: `📝 *Statut*\n\n${t}` }).catch(e => console.error(`[${ctx.s?.id}] status:`, e.message));
    }
    return; // pas de statut cité : on ne fait rien (le mot « status » peut être une simple discussion)
  }

  try {
    if (!m.ok) throw new Error("WhatsApp n'a pas transmis ce statut au bot (ouvre-le puis réessaie)");
    const buf = await download(m.content, m.type);
    const p = { [m.type]: buf };
    if (m.type === 'audio') { p.mimetype = m.content.mimetype || 'audio/mp4'; p.ptt = !!m.content.ptt; }
    if (m.content.caption) p.caption = m.content.caption;
    await sendPrivate(ctx, p);
  } catch (e) {
    console.error(`[${ctx.s?.id}] status:`, e.message);
    await notifyPrivate(ctx, `⚠️ status : ${e.message}`);
  }
}

for (const name of ['status', 'statut']) {
  add({ name, cat: 'editing', desc: 'télécharger un statut WhatsApp', silent: true, run });
}
