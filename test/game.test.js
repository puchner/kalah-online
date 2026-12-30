import test from "node:test";
import assert from "node:assert/strict";
import {
  applyMove,
  chooseComputerMove,
  COMPUTER,
  createInitialBoard,
  getLegalMoves,
  getWinner,
  HUMAN,
  isGameOver,
} from "../src/game.js";

test("starts with four seeds in each of twelve pits and empty stores", () => {
  assert.deepEqual(createInitialBoard(), [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0]);
});

test("a move into the player's store grants an extra turn", () => {
  const result = applyMove(createInitialBoard(), HUMAN, 2);
  assert.equal(result.board[6], 1);
  assert.equal(result.extraTurn, true);
  assert.equal(result.nextPlayer, HUMAN);
  assert.equal(result.gameOver, false);
});

test("skips the opposing store while sowing", () => {
  const board = Array(14).fill(0);
  board[5] = 14;
  board[7] = 1;
  const result = applyMove(board, HUMAN, 5);
  assert.equal(result.board[13], 0);
  assert.equal(result.board[6], 2);
  assert.equal(result.board[7], 2);
  assert.equal(result.board[0], 1);
  assert.equal(result.board[1], 1);
});

test("captures the opposite pit when the last seed lands in an empty own pit", () => {
  const board = Array(14).fill(0);
  board[0] = 2;
  board[2] = 1;
  board[7] = 1;
  board[9] = 3;
  const result = applyMove(board, HUMAN, 2);
  assert.equal(result.captured, 4);
  assert.equal(result.board[6], 4);
  assert.equal(result.board[3], 0);
  assert.equal(result.board[9], 0);
});

test("ends when one side is empty and sweeps remaining seeds into stores", () => {
  const board = Array(14).fill(0);
  board[5] = 1;
  board[7] = 2;
  const result = applyMove(board, HUMAN, 5);
  assert.equal(result.gameOver, true);
  assert.equal(result.board[6], 1);
  assert.equal(result.board[13], 2);
  assert.equal(getWinner(result.board), COMPUTER);
});

test("rejects empty or opponent pits", () => {
  const board = createInitialBoard();
  assert.throws(() => applyMove(board, HUMAN, 7), /nicht erlaubt/);
  board[3] = 0;
  assert.throws(() => applyMove(board, HUMAN, 3), /nicht erlaubt/);
});

test("computer chooses a legal move when a move is available", () => {
  const board = createInitialBoard();
  assert.ok(getLegalMoves(board, COMPUTER).includes(chooseComputerMove(board)));
  assert.equal(isGameOver(board), false);
});
