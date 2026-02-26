import type { BitTuple } from "./bit";
import type { Board } from "./board";

type CellAt<B extends Board, Index extends number> = B["black"][Index] extends 1
  ? "X"
  : B["white"][Index] extends 1
    ? "O"
    : "-";

type Add<L extends number, R extends number> = [...BitTuple<L, -1>, ...BitTuple<R, -1>]["length"];

type BuildRowString<
  B extends Board,
  Start extends number,
  Offset extends 0[] = [],
  Result extends string = "",
> = Offset["length"] extends 8
  ? Result
  : BuildRowString<
      B,
      Start,
      [...Offset, 0],
      `${Result}${CellAt<B, Add<Start, Offset["length"]> & number>}`
    >;

type BoardView<B extends Board> = {
  row1: BuildRowString<B, 0>;
  row2: BuildRowString<B, 8>;
  row3: BuildRowString<B, 16>;
  row4: BuildRowString<B, 24>;
  row5: BuildRowString<B, 32>;
  row6: BuildRowString<B, 40>;
  row7: BuildRowString<B, 48>;
  row8: BuildRowString<B, 56>;
};

export type { BoardView };
