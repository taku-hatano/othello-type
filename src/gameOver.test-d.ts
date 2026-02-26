import { expectTypeOf, test } from "vitest";
import type { CellIndex, EmptyBoard, InitialBoard, MakeBoard } from "./board";
import type { IsGameOver } from "./gameOver";
import type { GetLegalMoveCell } from "./legalMove";

test("初期盤面はゲーム終了していない", () => {
  expectTypeOf<IsGameOver<InitialBoard>>().toEqualTypeOf<false>();
});

test("黒白とも合法手がない盤面はゲーム終了", () => {
  type FullBlackBoard = {
    black: MakeBoard<CellIndex>;
    white: EmptyBoard;
  };

  expectTypeOf<IsGameOver<FullBlackBoard>>().toEqualTypeOf<true>();
});

test("片方のみ合法手がある盤面はゲーム終了ではない", () => {
  type OneSidedLegalMoveBoard = {
    black: MakeBoard<0>;
    white: MakeBoard<1>;
  };

  expectTypeOf<GetLegalMoveCell<"black", OneSidedLegalMoveBoard>>().toEqualTypeOf<MakeBoard<2>>();
  expectTypeOf<GetLegalMoveCell<"white", OneSidedLegalMoveBoard>>().toEqualTypeOf<EmptyBoard>();
  expectTypeOf<IsGameOver<OneSidedLegalMoveBoard>>().toEqualTypeOf<false>();
});
