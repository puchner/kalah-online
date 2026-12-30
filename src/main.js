import {
  applyMove,
  chooseComputerMove,
  COMPUTER,
  createInitialBoard,
  getLegalMoves,
  getWinner,
  HUMAN,
} from "./game.js";

const boardElement = document.querySelector("#board");
const computerPits = document.querySelector("#pits-computer");
const humanPits = document.querySelector("#pits-human");
const computerStore = document.querySelector("#store-computer");
const humanStore = document.querySelector("#store-human");
const statusTitle = document.querySelector("#status-title");
const statusMessage = document.querySelector("#status-message");
const turnLabel = document.querySelector("#turn-label");
const restartButton = document.querySelector("#restart");

let board = createInitialBoard();
let turn = HUMAN;
let gameOver = false;
let thinking = false;
let computerTimer = null;

function createPit(index, player) {
  const pit = document.createElement("button");
  pit.className = "pit";
  pit.type = "button";
  pit.dataset.pit = String(index);
  pit.dataset.player = player;
  pit.setAttribute("aria-label", `${player === HUMAN ? "Deine" : "Computer"}-Mulde, ${board[index]} Samen`);
  if (player === HUMAN && turn === HUMAN && !gameOver && board[index] > 0) {
    pit.classList.add("pit-playable");
  }

  const seeds = document.createElement("span");
  seeds.className = "seed-count";
  seeds.textContent = String(board[index]);
  pit.append(seeds);
  const decoration = document.createElement("span");
  decoration.className = "seed-decoration";
  decoration.setAttribute("aria-hidden", "true");
  const count = Math.min(board[index], 8);
  const seedPositions = [
    [35, 38], [65, 38], [50, 20], [35, 61],
    [65, 61], [50, 76], [23, 50], [77, 50],
  ];
  for (let i = 0; i < count; i += 1) {
    const seed = document.createElement("i");
    seed.style.left = `${seedPositions[i][0]}%`;
    seed.style.top = `${seedPositions[i][1]}%`;
    decoration.append(seed);
  }
  pit.append(decoration);
  return pit;
}

function renderStore(element, value, label) {
  element.replaceChildren();
  const count = document.createElement("span");
  count.className = "store-count";
  count.textContent = String(value);
  const caption = document.createElement("span");
  caption.className = "store-caption";
  caption.textContent = label;
  element.append(count, caption);
}

function render() {
  computerPits.replaceChildren(...[12, 11, 10, 9, 8, 7].map((pit) => createPit(pit, COMPUTER)));
  humanPits.replaceChildren(...[0, 1, 2, 3, 4, 5].map((pit) => createPit(pit, HUMAN)));
  renderStore(computerStore, board[13], "COMPUTER");
  renderStore(humanStore, board[6], "DU");

  const winner = gameOver ? getWinner(board) : null;
  if (winner) {
    statusTitle.textContent = winner === "tie" ? "Unentschieden" : winner === HUMAN ? "Du hast gewonnen!" : "Der Computer gewinnt";
    statusMessage.textContent = `Endstand: Du ${board[6]} · Computer ${board[13]}. Spiel noch einmal?`;
    turnLabel.textContent = "PARTIE BEENDET";
    boardElement.dataset.turn = "finished";
  } else if (thinking) {
    statusTitle.textContent = "Der Computer denkt …";
    statusMessage.textContent = "Die KI sucht nach ihrem besten Zug.";
    turnLabel.textContent = "COMPUTER AM ZUG";
    boardElement.dataset.turn = COMPUTER;
  } else if (turn === HUMAN) {
    statusTitle.textContent = "Dein Zug";
    statusMessage.textContent = "Wähle eine deiner Mulden, um zu beginnen.";
    turnLabel.textContent = "DU BIST DRAN";
    boardElement.dataset.turn = HUMAN;
  } else {
    statusTitle.textContent = "Der Computer ist dran";
    statusMessage.textContent = "Gleich bist du wieder am Zug.";
    turnLabel.textContent = "COMPUTER AM ZUG";
    boardElement.dataset.turn = COMPUTER;
  }
}

function scheduleComputerTurn() {
  thinking = true;
  render();
  computerTimer = window.setTimeout(() => {
    computerTimer = null;
    const move = chooseComputerMove(board);
    if (move === null) {
      gameOver = true;
      thinking = false;
      render();
      return;
    }
    const result = applyMove(board, COMPUTER, move);
    board = result.board;
    gameOver = result.gameOver;
    if (gameOver || !result.extraTurn) turn = HUMAN;
    thinking = false;
    render();
    if (!gameOver && result.extraTurn) scheduleComputerTurn();
  }, 520);
}

function onPitClick(event) {
  const pitButton = event.target.closest("button[data-pit]");
  if (!pitButton || turn !== HUMAN || thinking || gameOver) return;
  const pit = Number(pitButton.dataset.pit);
  if (!getLegalMoves(board, HUMAN).includes(pit)) {
    return;
  }
  const result = applyMove(board, HUMAN, pit);
  board = result.board;
  gameOver = result.gameOver;
  turn = result.nextPlayer;
  render();
  if (!gameOver && turn === COMPUTER) scheduleComputerTurn();
}

function restart() {
  if (computerTimer !== null) window.clearTimeout(computerTimer);
  computerTimer = null;
  board = createInitialBoard();
  turn = HUMAN;
  gameOver = false;
  thinking = false;
  render();
}

boardElement.addEventListener("click", onPitClick);
restartButton.addEventListener("click", restart);
render();
