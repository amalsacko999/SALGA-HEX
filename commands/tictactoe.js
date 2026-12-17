const { add } = require('../core/registry');
const { num } = require('../lib/util');

// Une partie active par discussion : { board:[9], players:[p1,p2], turn:0|1 }
const games = new Map();

function render(board) {
  const c = board.map((v, i) => v || String(i + 1));
  return `${c[0]} ${c[1]} ${c[2]}\n${c[3]} ${c[4]} ${c[5]}\n${c[6]} ${c[7]} ${c[8]}`;
}
const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function winner(board) {
  for (const [a, b, c] of LINES) if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  return board.every(Boolean) ? 'nul' : null;
}

add({ name: 'tictactoe', cat: 'search', desc: 'jeu morpion', async run(ctx) {
  const arg = (ctx.args[0] || '').toLowerCase();
  const existing = games.get(ctx.from);

  if (arg === 'cancel') {
    if (!existing) return ctx.reply('ℹ️ Aucune partie en cours ici.');
    games.delete(ctx.from);
    return ctx.reply('🛑 Partie annulée.');
  }

  // Démarrer une partie : tictactoe @adversaire
  if (!existing) {
    const t = ctx.target();
    if (!t) return ctx.reply('👉 Mentionne ton adversaire : *tictactoe @user* (puis joue avec *tictactoe 1* à *9*)');
    if (num(t) === num(ctx.sender)) return ctx.reply('😅 Tu ne peux pas jouer contre toi-même.');
    games.set(ctx.from, { board: Array(9).fill(''), players: [ctx.sender, t], turn: 0, marks: ['❌', '⭕'] });
    return ctx.send({ text: `🎮 *MORPION*\n@${num(ctx.sender)} (❌) vs @${num(t)} (⭕)\n\n${render(Array(9).fill(''))}\n\nC'est à @${num(ctx.sender)} de jouer (*tictactoe <1-9>*).`, mentions: [ctx.sender, t] });
  }

  // Coup joué : tictactoe <1-9>
  const pos = parseInt(ctx.args[0], 10);
  if (!pos || pos < 1 || pos > 9) return ctx.reply('👉 Joue une case libre : *tictactoe 1* à *tictactoe 9*');
  const g = existing;
  const playerIdx = g.players.findIndex(p => num(p) === num(ctx.sender));
  if (playerIdx === -1) return ctx.reply('ℹ️ Une partie est déjà en cours entre deux autres joueurs ici.');
  if (playerIdx !== g.turn) return ctx.reply("⏳ Ce n'est pas ton tour.");
  if (g.board[pos - 1]) return ctx.reply('❌ Case déjà prise, choisis-en une autre.');

  g.board[pos - 1] = g.marks[playerIdx];
  const win = winner(g.board);
  if (win) {
    games.delete(ctx.from);
    const txt = win === 'nul' ? '🤝 Match nul !' : `🏆 @${num(g.players[playerIdx])} gagne la partie !`;
    return ctx.send({ text: `${render(g.board)}\n\n${txt}`, mentions: g.players });
  }
  g.turn = 1 - g.turn;
  await ctx.send({ text: `${render(g.board)}\n\nÀ @${num(g.players[g.turn])} de jouer.`, mentions: g.players });
} });
