import { expectTypeOf, test } from "vitest";
import type { InitialBoard, MakeBoard } from "./board";
import type { PlayMove } from "./playMove";
import type { BoardView } from "./view";

test("黒番の着手で盤面が意図どおり進む（着手前/着手後）", () => {
  expectTypeOf<BoardView<InitialBoard>>().toEqualTypeOf<{
    row1: "--------";
    row2: "--------";
    row3: "--------";
    row4: "---OX---";
    row5: "---XO---";
    row6: "--------";
    row7: "--------";
    row8: "--------";
  }>();

  expectTypeOf<BoardView<PlayMove<"black", InitialBoard, 44>>>().toEqualTypeOf<{
    row1: "--------";
    row2: "--------";
    row3: "--------";
    row4: "---OX---";
    row5: "---XX---";
    row6: "----X---";
    row7: "--------";
    row8: "--------";
  }>();
});

test("白番の着手で盤面が意図どおり進む（着手前/着手後）", () => {
  expectTypeOf<BoardView<InitialBoard>>().toEqualTypeOf<{
    row1: "--------";
    row2: "--------";
    row3: "--------";
    row4: "---OX---";
    row5: "---XO---";
    row6: "--------";
    row7: "--------";
    row8: "--------";
  }>();

  expectTypeOf<BoardView<PlayMove<"white", InitialBoard, 43>>>().toEqualTypeOf<{
    row1: "--------";
    row2: "--------";
    row3: "--------";
    row4: "---OX---";
    row5: "---OO---";
    row6: "---O----";
    row7: "--------";
    row8: "--------";
  }>();
});

test("北方向の連続反転ケースで盤面が進む（着手前/着手後）", () => {
  type ContinuousOpponentBoard = {
    black: MakeBoard<12>;
    white: MakeBoard<20 | 28 | 36>;
  };

  expectTypeOf<BoardView<ContinuousOpponentBoard>>().toEqualTypeOf<{
    row1: "--------";
    row2: "----X---";
    row3: "----O---";
    row4: "----O---";
    row5: "----O---";
    row6: "--------";
    row7: "--------";
    row8: "--------";
  }>();

  expectTypeOf<BoardView<PlayMove<"black", ContinuousOpponentBoard, 44>>>().toEqualTypeOf<{
    row1: "--------";
    row2: "----X---";
    row3: "----X---";
    row4: "----X---";
    row5: "----X---";
    row6: "----X---";
    row7: "--------";
    row8: "--------";
  }>();
});

test("北方向不成立でも他方向反転で盤面が進む（着手前/着手後）", () => {
  type SingleOpponentThenBlankBoard = {
    black: MakeBoard<42>;
    white: MakeBoard<36 | 43>;
  };

  expectTypeOf<BoardView<SingleOpponentThenBlankBoard>>().toEqualTypeOf<{
    row1: "--------";
    row2: "--------";
    row3: "--------";
    row4: "--------";
    row5: "----O---";
    row6: "--XO----";
    row7: "--------";
    row8: "--------";
  }>();

  expectTypeOf<BoardView<PlayMove<"black", SingleOpponentThenBlankBoard, 44>>>().toEqualTypeOf<{
    row1: "--------";
    row2: "--------";
    row3: "--------";
    row4: "--------";
    row5: "----O---";
    row6: "--XXX---";
    row7: "--------";
    row8: "--------";
  }>();
});

test("東方向反転ケースで盤面が進む（着手前/着手後）", () => {
  type EastFlipBoard = {
    black: MakeBoard<28>;
    white: MakeBoard<27>;
  };

  expectTypeOf<BoardView<EastFlipBoard>>().toEqualTypeOf<{
    row1: "--------";
    row2: "--------";
    row3: "--------";
    row4: "---OX---";
    row5: "--------";
    row6: "--------";
    row7: "--------";
    row8: "--------";
  }>();

  expectTypeOf<BoardView<PlayMove<"black", EastFlipBoard, 26>>>().toEqualTypeOf<{
    row1: "--------";
    row2: "--------";
    row3: "--------";
    row4: "--XXX---";
    row5: "--------";
    row6: "--------";
    row7: "--------";
    row8: "--------";
  }>();
});

test("北+西の同時反転ケースで盤面が進む（着手前/着手後）", () => {
  type NorthAndWestFlipBoard = {
    black: MakeBoard<28 | 42>;
    white: MakeBoard<36 | 43>;
  };

  expectTypeOf<BoardView<NorthAndWestFlipBoard>>().toEqualTypeOf<{
    row1: "--------";
    row2: "--------";
    row3: "--------";
    row4: "----X---";
    row5: "----O---";
    row6: "--XO----";
    row7: "--------";
    row8: "--------";
  }>();

  expectTypeOf<BoardView<PlayMove<"black", NorthAndWestFlipBoard, 44>>>().toEqualTypeOf<{
    row1: "--------";
    row2: "--------";
    row3: "--------";
    row4: "----X---";
    row5: "----X---";
    row6: "--XXX---";
    row7: "--------";
    row8: "--------";
  }>();
});

test("合法手でない位置は型エラーになる", () => {
  // @ts-expect-error 0は初期盤面の黒番における合法手ではない
  // oxlint-disable-next-line no-unused-vars
  type InvalidMove = PlayMove<"black", InitialBoard, 0>;
  expectTypeOf<true>().toEqualTypeOf<true>();
});
