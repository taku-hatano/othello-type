import { describe, expect, it } from "vitest";
import { createInitialState, play } from "./play.js";

function boardView(board) {
  const cellAt = (index) => {
    if (board.black[index] === 1) return "X";
    if (board.white[index] === 1) return "O";
    return "-";
  };

  const rows = [];
  for (let row = 0; row < 8; row += 1) {
    let line = "";
    for (let col = 0; col < 8; col += 1) {
      line += cellAt(row * 8 + col);
    }
    rows.push(line);
  }
  return rows;
}

function makeBoard(blackIndices, whiteIndices) {
  const black = Array.from({ length: 64 }, () => 0);
  const white = Array.from({ length: 64 }, () => 0);

  for (const index of blackIndices) black[index] = 1;
  for (const index of whiteIndices) white[index] = 1;

  return { black, white };
}

describe("play(move, state?) の挙動", () => {
  it("state を省略した場合は初期盤面から開始する", () => {
    const next = play("e6");

    expect(next.turn).toBe("white");
    expect(next.status).toBe("playing");
    expect(boardView(next.board)).toEqual([
      "--------",
      "--------",
      "--------",
      "---OX---",
      "---XX---",
      "----X---",
      "--------",
      "--------",
    ]);
  });

  it("戻り値の state を次の play に連結して渡せる", () => {
    const g1 = play("e6");
    const g2 = play("d6", g1);

    expect(g2.turn).toBe("black");
    expect(g2.status).toBe("playing");
  });

  it("不正な座標を指定すると例外になる", () => {
    expect(() => play("a1")).toThrow(/Illegal move/);
  });

  it("合法手がある局面で pass を指定すると例外になる", () => {
    const state = createInitialState();
    expect(() => play("pass", state)).toThrow(/pass is allowed/);
  });

  it("合法手がない局面では pass でき、盤面は維持される", () => {
    const passState = {
      board: makeBoard([1], [0]),
      turn: "black",
      status: "playing",
    };

    const afterPass = play("pass", passState);

    expect(afterPass.turn).toBe("white");
    expect(afterPass.status).toBe("playing");
    expect(afterPass.board).toEqual(passState.board);

    const afterWhiteMove = play("c1", afterPass);
    expect(afterWhiteMove.turn).toBe("black");
    expect(afterWhiteMove.status).toBe("finished");
  });

  it("着手後に両者の合法手がなくなれば finished になる", () => {
    const nearEnd = {
      board: makeBoard(
        Array.from({ length: 64 }, (_, i) => i).filter((i) => i !== 1 && i !== 2),
        [1],
      ),
      turn: "black",
      status: "playing",
    };

    const end = play("c1", nearEnd);

    expect(end.status).toBe("finished");
    expect(end.turn).toBe("white");
    expect(end.board.white.every((x) => x === 0)).toBe(true);
    expect(end.board.black.every((x) => x === 1)).toBe(true);
  });
});
