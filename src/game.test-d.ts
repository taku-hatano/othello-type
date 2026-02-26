import { expectTypeOf, test } from "vitest";
import type { LegalMoves, Othello, Play, Result, View } from "./game";
import type { MakeBoard } from "./board";

test("初期盤面の合法手を座標文字列のユニオンで取得できる", () => {
  expectTypeOf<LegalMoves<Othello>>().toEqualTypeOf<"d3" | "c4" | "f5" | "e6">();
});

test("初手を打つと手番が白に切り替わりゲーム続行中になる", () => {
  type G1 = Play<"e6">;
  expectTypeOf<G1["turn"]>().toEqualTypeOf<"white">();
  expectTypeOf<G1["status"]>().toEqualTypeOf<"playing">();
});

test("2手連続で打つと手番が黒に戻りゲーム続行中になる", () => {
  type G1 = Play<"e6">;
  type G2 = Play<"d6", G1>;
  expectTypeOf<G2["turn"]>().toEqualTypeOf<"black">();
  expectTypeOf<G2["status"]>().toEqualTypeOf<"playing">();
});

test("初期盤面を座標ラベル付きで可視化できる", () => {
  expectTypeOf<View<Othello>>().toEqualTypeOf<{
    cols: "  abcdefgh";
    row1: "1|--------|";
    row2: "2|--------|";
    row3: "3|--------|";
    row4: "4|---OX---|";
    row5: "5|---XO---|";
    row6: "6|--------|";
    row7: "7|--------|";
    row8: "8|--------|";
  }>();
});

test("着手後の盤面を反転結果を含めて可視化できる", () => {
  type G1 = Play<"e6">;
  expectTypeOf<View<G1>>().toEqualTypeOf<{
    cols: "  abcdefgh";
    row1: "1|--------|";
    row2: "2|--------|";
    row3: "3|--------|";
    row4: "4|---OX---|";
    row5: "5|---XX---|";
    row6: "6|----X---|";
    row7: "7|--------|";
    row8: "8|--------|";
  }>();
});

test("合法手でない位置を指定すると型エラーになる", () => {
  // @ts-expect-error "a1" は合法手に含まれない
  type _Bad = Play<"a1">;
});

test("合法手がある局面でpassを指定すると型エラーになる", () => {
  // @ts-expect-error 初期盤面には合法手があるためpassは不正
  type _Bad = Play<"pass">;
});

test("初期盤面の石数と勝者を取得できる", () => {
  expectTypeOf<Result<Othello>>().toEqualTypeOf<{
    blackCount: 2;
    whiteCount: 2;
    winner: "draw";
  }>();
});

test("合法手がない局面ではLegalMovesがpassを返す", () => {
  // W@a1, B@b1 のみの盤面。黒は白を挟める場所がない
  type PassState = {
    board: { black: MakeBoard<1>; white: MakeBoard<0> };
    turn: "black";
    status: "playing";
  };
  expectTypeOf<LegalMoves<PassState>>().toEqualTypeOf<"pass">();
});

test("パスすると手番が切り替わり盤面は変わらない", () => {
  type PassState = {
    board: { black: MakeBoard<1>; white: MakeBoard<0> };
    turn: "black";
    status: "playing";
  };
  type AfterPass = Play<"pass", PassState>;
  expectTypeOf<AfterPass["turn"]>().toEqualTypeOf<"white">();
  expectTypeOf<AfterPass["board"]>().toEqualTypeOf<PassState["board"]>();
  expectTypeOf<AfterPass["status"]>().toEqualTypeOf<"playing">();
});

test("パスが必要な局面で座標を指定すると型エラーになる", () => {
  type PassState = {
    board: { black: MakeBoard<1>; white: MakeBoard<0> };
    turn: "black";
    status: "playing";
  };
  // @ts-expect-error 合法手がpassのみの局面で座標は指定できない
  type _Bad = Play<"c1", PassState>;
});

test("パス後に相手が通常の着手を行える", () => {
  type PassState = {
    board: { black: MakeBoard<1>; white: MakeBoard<0> };
    turn: "black";
    status: "playing";
  };
  type AfterPass = Play<"pass", PassState>;
  // パス後は白の手番。白はc1に着手できる（c1→b1(B)→a1(W)で挟める）
  type AfterWhiteMove = Play<"c1", AfterPass>;
  expectTypeOf<AfterWhiteMove["turn"]>().toEqualTypeOf<"black">();
});

test("決着後の型", () => {
  // oxfmt-ignore
  type _G60 = {
    board: {
      black: [
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        1,
        1,
        0,
        1,
        0,
        0,
        0,
        0,
        0,
        0,
        1,
        0,
        1,
        0,
        0,
        0,
        0,
        1,
        1,
        1,
        1,
        1,
        0,
        0,
        0,
        0,
        0,
        1,
        1,
        1,
        0,
        0,
        0,
        0,
        0,
        0,
        1,
        1,
        0,
        0,
        0,
        0,
        0,
        1,
        1,
        1,
        0,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
      ];
      white: [
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        1,
        0,
        0,
        1,
        0,
        1,
        1,
        1,
        1,
        1,
        1,
        0,
        1,
        0,
        1,
        1,
        1,
        1,
        0,
        0,
        0,
        0,
        0,
        1,
        1,
        1,
        1,
        1,
        0,
        0,
        0,
        1,
        1,
        1,
        1,
        1,
        1,
        0,
        0,
        1,
        1,
        1,
        1,
        1,
        0,
        0,
        0,
        1,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
      ];
    };
    turn: "black";
    status: "finished";
  };

  type V60 = View<_G60>;
  expectTypeOf<V60>().toEqualTypeOf<{
    cols: "  abcdefgh";
    row1: "1|OOOOOOOO|";
    row2: "2|OOXXOXOO|";
    row3: "3|OOOOXOXO|";
    row4: "4|OOOXXXXX|";
    row5: "5|OOOOOXXX|";
    row6: "6|OOOOOOXX|";
    row7: "7|OOOOOXXX|";
    row8: "8|OXXXXXXX|";
  }>();
  expectTypeOf<Result<_G60>>().toEqualTypeOf<{
    blackCount: 25;
    whiteCount: 39;
    winner: "white";
  }>();
});
