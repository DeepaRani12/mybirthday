export function solvedBoard(size) {
  return [...Array(size * size - 1)].map((_, i) => ({ id: i + 1, rotation: 0 })).concat(null);
}

export function validMoves(board, size) {
  const empty = board.findIndex((tile) => tile === null), row = Math.floor(empty / size), col = empty % size;
  return [row > 0 ? empty - size : -1, row < size - 1 ? empty + size : -1, col > 0 ? empty - 1 : -1, col < size - 1 ? empty + 1 : -1].filter((index) => index >= 0);
}

export function moveTile(board, from, size) {
  if (!validMoves(board, size).includes(from)) return board;
  const next = board.slice(); [next[from], next[board.indexOf(null)]] = [next[board.indexOf(null)], next[from]]; return next;
}

export function rotateTile(board, index) {
  if (!board[index]) return board;
  const next = board.slice(); next[index] = { ...next[index], rotation: (next[index].rotation + 90) % 360 }; return next;
}

export function isSolved(board) {
  return board.every((tile, i) => i === board.length - 1 ? tile === null : tile?.id === i + 1 && tile.rotation === 0);
}

export function shuffleBoard(size, random = Math.random, twisted = false) {
  const board = solvedBoard(size); let previous = -1;
  for (let i = 0; i < size * size * 30; i++) {
    let choices = validMoves(board, size).filter((x) => x !== previous);
    if (!choices.length) choices = validMoves(board, size);
    const from = choices[Math.floor(random() * choices.length)], empty = board.indexOf(null);
    [board[from], board[empty]] = [board[empty], board[from]]; previous = empty;
  }
  if (twisted) {
    const indexes = board.map((tile, i) => tile ? i : -1).filter((i) => i >= 0);
    const count = Math.max(1, Math.round(indexes.length * 0.3));
    for (let i = 0; i < count; i++) { const tile = board[indexes[i]]; tile.rotation = [90, 180, 270][Math.floor(random() * 3)]; }
  }
  return board;
}

export function scorePuzzle(level, moves, seconds, peeks = 0, revealed = false) {
  const base = [1000, 1800, 3000][level] || 1000;
  return Math.max(100, base - moves * 8 - seconds * 2 - peeks * 100 + (peeks === 0 ? 250 : 0) - (revealed ? 500 : 0));
}
