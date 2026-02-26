import { expectTypeOf, test } from "vitest";
import type { InitialBoard } from "./board";
import type { CoordOf, CoordToIndex, IndexToCoord } from "./coord";

test("座標文字列からセルインデックスに変換できる", () => {
  expectTypeOf<CoordToIndex<"a1">>().toEqualTypeOf<0>();
  expectTypeOf<CoordToIndex<"h1">>().toEqualTypeOf<7>();
  expectTypeOf<CoordToIndex<"a8">>().toEqualTypeOf<56>();
  expectTypeOf<CoordToIndex<"h8">>().toEqualTypeOf<63>();
  expectTypeOf<CoordToIndex<"d3">>().toEqualTypeOf<19>();
  expectTypeOf<CoordToIndex<"e6">>().toEqualTypeOf<44>();
  expectTypeOf<CoordToIndex<"c4">>().toEqualTypeOf<26>();
  expectTypeOf<CoordToIndex<"f5">>().toEqualTypeOf<37>();
});

test("セルインデックスから座標文字列に変換できる", () => {
  expectTypeOf<IndexToCoord<0>>().toEqualTypeOf<"a1">();
  expectTypeOf<IndexToCoord<7>>().toEqualTypeOf<"h1">();
  expectTypeOf<IndexToCoord<56>>().toEqualTypeOf<"a8">();
  expectTypeOf<IndexToCoord<63>>().toEqualTypeOf<"h8">();
  expectTypeOf<IndexToCoord<19>>().toEqualTypeOf<"d3">();
  expectTypeOf<IndexToCoord<44>>().toEqualTypeOf<"e6">();
});

test("合法手のセルインデックスを座標文字列のユニオンに変換できる", () => {
  expectTypeOf<CoordOf<"black", InitialBoard>>().toEqualTypeOf<"d3" | "c4" | "f5" | "e6">();
  expectTypeOf<CoordOf<"white", InitialBoard>>().toEqualTypeOf<"e3" | "f4" | "c5" | "d6">();
});
