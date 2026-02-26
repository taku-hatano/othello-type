import { expectTypeOf, test } from "vitest";
import type { CellIndex, EmptyBoard, InitialBoard, MakeBoard } from "./board";
import type { BlackDiskCount, BoardResult, WhiteDiskCount, WinnerByDiskCount } from "./result";

test("初期盤面の石数と勝者を取得する", () => {
  expectTypeOf<BlackDiskCount<InitialBoard>>().toEqualTypeOf<2>();
  expectTypeOf<WhiteDiskCount<InitialBoard>>().toEqualTypeOf<2>();
  expectTypeOf<WinnerByDiskCount<InitialBoard>>().toEqualTypeOf<"draw">();
  expectTypeOf<BoardResult<InitialBoard>>().toEqualTypeOf<{
    blackCount: 2;
    whiteCount: 2;
    winner: "draw";
  }>();
});

test("黒が多い盤面の勝者を取得する", () => {
  type FullBlackBoard = {
    black: MakeBoard<CellIndex>;
    white: EmptyBoard;
  };

  expectTypeOf<BoardResult<FullBlackBoard>>().toEqualTypeOf<{
    blackCount: 64;
    whiteCount: 0;
    winner: "black";
  }>();
});

test("白が多い盤面の勝者を取得する", () => {
  type WhiteLeadBoard = {
    black: MakeBoard<0>;
    white: MakeBoard<1 | 2>;
  };

  expectTypeOf<BoardResult<WhiteLeadBoard>>().toEqualTypeOf<{
    blackCount: 1;
    whiteCount: 2;
    winner: "white";
  }>();
});
