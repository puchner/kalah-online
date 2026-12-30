export const HUMAN = "human";
export const COMPUTER = "computer";

const HUMAN_PITS = [0, 1, 2, 3, 4, 5];
const COMPUTER_PITS = [7, 8, 9, 10, 11, 12];
const HUMAN_STORE = 6;
const COMPUTER_STORE = 13;

export function createInitialBoard(seedsPerPit = 4) {
  const board = Array(14).fill(0);
  for (const pit of HUMAN_PITS) board[pit] = seedsPerPit;
  for (const pit of COMPUTER_PITS) board[pit] = seedsPerPit;
  return board;
}

export function getLegalMoves(board, player) {
  const pits = player === HUMAN ? HUMAN_PITS : COMPUTER_PITS;
  return pits.filter((pit) => board[pit] > 0);
}

export function isGameOver(board) {
  return HUMAN_PITS.every((pit) => board[pit] === 0)
    || COMPUTER_PITS.every((pit) => board[pit] === 0);
}

export function getWinner(board) {
  if (!isGameOver(board)) return null;
  if (board[HUMAN_STORE] === board[COMPUTER_STORE]) return "tie";
  return board[HUMAN_STORE] > board[COMPUTER_STORE] ? HUMAN : COMPUTER;
}

export function applyMove(currentBoard, player, pit) {
  const legalPits = player === HUMAN ? HUMAN_PITS : COMPUTER_PITS;
  if (!legalPits.includes(pit) || currentBoard[pit] <= 0) {
    throw new Error("Dieser Zug ist nicht erlaubt.");
  }

  const board = [...currentBoard];
  let seeds = board[pit];
  board[pit] = 0;
  let position = pit;

  while (seeds > 0) {
    position = (position + 1) % board.length;
    if ((player === HUMAN && position === COMPUTER_STORE)
      || (player === COMPUTER && position === HUMAN_STORE)) continue;
    board[position] += 1;
    seeds -= 1;
  }

  let captured = 0;
  const ownPits = player === HUMAN ? HUMAN_PITS : COMPUTER_PITS;
  const ownStore = player === HUMAN ? HUMAN_STORE : COMPUTER_STORE;
  if (ownPits.includes(position) && board[position] === 1) {
    const oppositePit = 12 - position;
    if (board[oppositePit] > 0) {
      captured = board[oppositePit] + 1;
      board[ownStore] += captured;
      board[position] = 0;
      board[oppositePit] = 0;
    }
  }

  const extraTurn = position === ownStore;
  const gameOver = isGameOver(board);
  if (gameOver) {
    for (const ownPit of HUMAN_PITS) {
      board[HUMAN_STORE] += board[ownPit];
      board[ownPit] = 0;
    }
    for (const ownPit of COMPUTER_PITS) {
      board[COMPUTER_STORE] += board[ownPit];
      board[ownPit] = 0;
    }
  }

  return {
    board,
    captured,
    extraTurn,
    gameOver,
    nextPlayer: extraTurn ? player : (player === HUMAN ? COMPUTER : HUMAN),
  };
}

function evaluate(board) {
  if (isGameOver(board)) return (board[COMPUTER_STORE] - board[HUMAN_STORE]) * 1000;
  const computerSeeds = COMPUTER_PITS.reduce((total, pit) => total + board[pit], 0);
  const humanSeeds = HUMAN_PITS.reduce((total, pit) => total + board[pit], 0);
  return (board[COMPUTER_STORE] - board[HUMAN_STORE]) * 5 + computerSeeds - humanSeeds;
}

function search(board, player, depth, alpha, beta) {
  if (depth === 0 || isGameOver(board)) return evaluate(board);

  const moves = getLegalMoves(board, player);
  if (moves.length === 0) return evaluate(board);
  const maximizing = player === COMPUTER;
  let best = maximizing ? -Infinity : Infinity;

  for (const move of moves) {
    const result = applyMove(board, player, move);
    const score = search(result.board, result.nextPlayer, depth - 1, alpha, beta);
    best = maximizing ? Math.max(best, score) : Math.min(best, score);
    if (maximizing) alpha = Math.max(alpha, best);
    else beta = Math.min(beta, best);
    if (beta <= alpha) break;
  }
  return best;
}

export function chooseComputerMove(board, depth = 4) {
  const moves = getLegalMoves(board, COMPUTER);
  if (moves.length === 0) return null;

  let bestMove = moves[0];
  let bestScore = -Infinity;
  for (const move of moves) {
    const result = applyMove(board, COMPUTER, move);
    const score = search(result.board, result.nextPlayer, depth - 1, -Infinity, Infinity);
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }
  return bestMove;
}
