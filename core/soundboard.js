// Associe un sticker précis (par son empreinte) à un son, stocké globalement (data/global.json)
const db = require('./db');

const pending = new Map(); // expéditeur -> { hash, until }
const MAX_SOUNDS = 200;
const MAX_BYTES = 1024 * 1024; // 1 Mo par son

function requestLink(sender, hash) {
  pending.set(sender, { hash, until: Date.now() + 60000 });
}

function consumePending(sender) {
  const p = pending.get(sender);
  pending.delete(sender);
  if (!p || Date.now() > p.until) return null;
  return p;
}

function store() {
  const g = db.global();
  g.data.sounds = g.data.sounds || {};
  return g;
}

function saveSound(hash, buf, mimetype) {
  if (buf.length > MAX_BYTES) return false;
  const g = store();
  const keys = Object.keys(g.data.sounds);
  if (!g.data.sounds[hash] && keys.length >= MAX_SOUNDS) delete g.data.sounds[keys[0]];
  g.data.sounds[hash] = { b64: buf.toString('base64'), mimetype: mimetype || 'audio/ogg; codecs=opus' };
  g.save();
  return true;
}

function getSound(hash) {
  const g = store();
  const s = g.data.sounds[hash];
  return s ? { buffer: Buffer.from(s.b64, 'base64'), mimetype: s.mimetype } : null;
}

function removeSound(hash) {
  const g = store();
  if (!g.data.sounds[hash]) return false;
  delete g.data.sounds[hash];
  g.save();
  return true;
}

module.exports = { requestLink, consumePending, saveSound, getSound, removeSound };
