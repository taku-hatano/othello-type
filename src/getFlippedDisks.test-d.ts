import { expectTypeOf, test } from "vitest";
import type { InitialBoard, MakeBoard } from "./board";
import type { GetFlippedDisks } from "./getFlippedDisks";

// oxfmt-ignore
type FlippedAt36 = [
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 1, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
];

// oxfmt-ignore
type FlippedAt35 = [
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 1, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
];

// oxfmt-ignore
type FlippedAt20And28And36 = [
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 1, 0, 0, 0,
  0, 0, 0, 0, 1, 0, 0, 0,
  0, 0, 0, 0, 1, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
];

// oxfmt-ignore
type FlippedAt28And36 = [
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 1, 0, 0, 0,
  0, 0, 0, 0, 1, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
];

test("黒番で下側の合法手に置いたとき北方向の反転石ビットを返す", () => {
  expectTypeOf<GetFlippedDisks<"black", InitialBoard, 44>>().toEqualTypeOf<FlippedAt36>();
});

test("白番で下側の合法手に置いたとき北方向の反転石ビットを返す", () => {
  expectTypeOf<GetFlippedDisks<"white", InitialBoard, 43>>().toEqualTypeOf<FlippedAt35>();
});

test("初期盤面では置き場所に応じた方向の反転石ビットを返す", () => {
  expectTypeOf<GetFlippedDisks<"black", InitialBoard, 19>>().toEqualTypeOf<MakeBoard<27>>();
  expectTypeOf<GetFlippedDisks<"white", InitialBoard, 20>>().toEqualTypeOf<MakeBoard<28>>();
});

test("相手の駒が連続して並んでいる場合は連続分の反転石ビットを返す", () => {
  type ContinuousOpponentBoard = {
    black: MakeBoard<12>;
    white: MakeBoard<20 | 28 | 36>;
  };

  expectTypeOf<
    GetFlippedDisks<"black", ContinuousOpponentBoard, 44>
  >().toEqualTypeOf<FlippedAt20And28And36>();
});

test("隣が相手石1つかつその先が自分石の場合はその相手石だけ反転する", () => {
  type SingleOpponentThenOwnBoard = {
    black: MakeBoard<28>;
    white: MakeBoard<36>;
  };

  expectTypeOf<
    GetFlippedDisks<"black", SingleOpponentThenOwnBoard, 44>
  >().toEqualTypeOf<FlippedAt36>();
});

test("隣から複数の相手石が続きその先が自分石の場合は連続分を反転する", () => {
  type MultipleOpponentThenOwnBoard = {
    black: MakeBoard<20>;
    white: MakeBoard<28 | 36>;
  };

  expectTypeOf<
    GetFlippedDisks<"black", MultipleOpponentThenOwnBoard, 44>
  >().toEqualTypeOf<FlippedAt28And36>();
});

test("北方向が不成立でも他方向で挟める相手石は反転する", () => {
  type SingleOpponentThenBlankBoard = {
    black: MakeBoard<42>;
    white: MakeBoard<36 | 43>;
  };

  expectTypeOf<GetFlippedDisks<"black", SingleOpponentThenBlankBoard, 44>>().toEqualTypeOf<
    MakeBoard<43>
  >();
});

test("北方向が空マスで不成立でも西方向で挟める石は反転する", () => {
  type MultipleOpponentThenBlankBoard = {
    black: MakeBoard<42>;
    white: MakeBoard<28 | 36 | 43>;
  };

  expectTypeOf<GetFlippedDisks<"black", MultipleOpponentThenBlankBoard, 44>>().toEqualTypeOf<
    MakeBoard<43>
  >();
});

test("北方向が端まで続いて不成立でも西方向で挟める石は反転する", () => {
  type OpponentToEdgeBoard = {
    black: MakeBoard<42>;
    white: MakeBoard<4 | 12 | 20 | 28 | 36 | 43>;
  };

  expectTypeOf<GetFlippedDisks<"black", OpponentToEdgeBoard, 44>>().toEqualTypeOf<MakeBoard<43>>();
});

test("北方向が飛び地で不成立でも西方向で挟める石は反転する", () => {
  type OpponentBlankOpponentOwnBoard = {
    black: MakeBoard<12 | 42>;
    white: MakeBoard<20 | 36 | 43>;
  };

  expectTypeOf<GetFlippedDisks<"black", OpponentBlankOpponentOwnBoard, 44>>().toEqualTypeOf<
    MakeBoard<43>
  >();
});

test("北方向と西方向の両方で挟める場合は両方向を反転する", () => {
  type OpponentOwnOpponentOwnBoard = {
    black: MakeBoard<12 | 28 | 42>;
    white: MakeBoard<20 | 36 | 43>;
  };

  expectTypeOf<GetFlippedDisks<"black", OpponentOwnOpponentOwnBoard, 44>>().toEqualTypeOf<
    MakeBoard<36 | 43>
  >();
});

test("東方向で挟んだ相手石を反転する", () => {
  type EastFlipBoard = {
    black: MakeBoard<28>;
    white: MakeBoard<27>;
  };

  expectTypeOf<GetFlippedDisks<"black", EastFlipBoard, 26>>().toEqualTypeOf<MakeBoard<27>>();
});

test("北と西の2方向で同時に挟んだ相手石を合成して反転する", () => {
  type NorthAndWestFlipBoard = {
    black: MakeBoard<28 | 42>;
    white: MakeBoard<36 | 43>;
  };

  expectTypeOf<GetFlippedDisks<"black", NorthAndWestFlipBoard, 44>>().toEqualTypeOf<
    MakeBoard<36 | 43>
  >();
});
