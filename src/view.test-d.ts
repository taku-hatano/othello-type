import { expectTypeOf, test } from "vitest";
import type { InitialBoard } from "./board";
import type { BoardView } from "./view";

test("Boardを8x8オブジェクトで可視化する", () => {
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
});
