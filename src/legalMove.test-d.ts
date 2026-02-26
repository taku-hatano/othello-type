import { expectTypeOf, test } from "vitest";
import type { InitialBoard, MakeBoard } from "./board";
import type { GetLegalMoveCell } from "./legalMove";

// oxfmt-ignore
type EmptyLegalMoves = [
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
];

// oxfmt-ignore
type BlackInitialLegalMoves = [
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 1, 0, 0, 0, 0,
  0, 0, 1, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 1, 0, 0,
  0, 0, 0, 0, 1, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
];

// oxfmt-ignore
type WhiteInitialLegalMoves = [
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 1, 0, 0, 0,
  0, 0, 0, 0, 0, 1, 0, 0,
  0, 0, 1, 0, 0, 0, 0, 0,
  0, 0, 0, 1, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
];

test("初期盤面の黒番で8方向を合成した合法手を取得できる", () => {
  expectTypeOf<GetLegalMoveCell<"black", InitialBoard>>().toEqualTypeOf<BlackInitialLegalMoves>();
});

test("初期盤面の白番で8方向を合成した合法手を取得できる", () => {
  expectTypeOf<GetLegalMoveCell<"white", InitialBoard>>().toEqualTypeOf<WhiteInitialLegalMoves>();
});

test("端で列が回り込む配置では合法手が誤って発生しない", () => {
  type EdgeCaseBoard = {
    black: MakeBoard<7>;
    white: MakeBoard<8>;
  };

  expectTypeOf<GetLegalMoveCell<"black", EdgeCaseBoard>>().toEqualTypeOf<EmptyLegalMoves>();
});
