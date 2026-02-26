import type { BitIndexOf, BitTuple } from "./bit";
import type { Board, CellIndex, Disk } from "./board";
import type { GetLegalMoveCell } from "./legalMove";

type Col = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h";
type Row = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8";
type Coord = `${Col}${Row}`;

type ColToNumber = { a: 0; b: 1; c: 2; d: 3; e: 4; f: 5; g: 6; h: 7 };
type RowOffset = {
  "1": 0;
  "2": 8;
  "3": 16;
  "4": 24;
  "5": 32;
  "6": 40;
  "7": 48;
  "8": 56;
};

type Add<L extends number, R extends number> = [...BitTuple<L, -1>, ...BitTuple<R, -1>]["length"];

type CoordToIndexMap = {
  [C in Coord]: C extends `${infer ColChar extends Col}${infer RowChar extends Row}`
    ? Add<RowOffset[RowChar], ColToNumber[ColChar]> & CellIndex
    : never;
};

type CoordToIndex<C extends Coord> = CoordToIndexMap[C];

type IndexToCoordMap = {
  [C in Coord as CoordToIndex<C>]: C;
};

type IndexToCoord<I extends CellIndex> = IndexToCoordMap[I];

type CoordOf<Turn extends Disk, Current extends Board> = IndexToCoord<
  BitIndexOf<GetLegalMoveCell<Turn, Current>, 1> & CellIndex
>;

export type { Col, Row, Coord, CoordToIndex, IndexToCoord, CoordOf };
