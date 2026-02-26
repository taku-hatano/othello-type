import type { Bit, BitTupleNot, BitTupleOr } from "./bit";

type CellIndex =
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20
  | 21
  | 22
  | 23
  | 24
  | 25
  | 26
  | 27
  | 28
  | 29
  | 30
  | 31
  | 32
  | 33
  | 34
  | 35
  | 36
  | 37
  | 38
  | 39
  | 40
  | 41
  | 42
  | 43
  | 44
  | 45
  | 46
  | 47
  | 48
  | 49
  | 50
  | 51
  | 52
  | 53
  | 54
  | 55
  | 56
  | 57
  | 58
  | 59
  | 60
  | 61
  | 62
  | 63;

type NorthEdgeCellIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
type SouthEdgeCellIndex = 56 | 57 | 58 | 59 | 60 | 61 | 62 | 63;
type EastEdgeCellIndex = 7 | 15 | 23 | 31 | 39 | 47 | 55 | 63;
type WestEdgeCellIndex = 0 | 8 | 16 | 24 | 32 | 40 | 48 | 56;

type BitAt<Current extends number, Target extends number> = Current extends Target ? 1 : 0;

// NOTE: BitTupleで64bitを作ると処理しきれない
type MakeBoard<Index extends number> = [
  BitAt<0, Index>,
  BitAt<1, Index>,
  BitAt<2, Index>,
  BitAt<3, Index>,
  BitAt<4, Index>,
  BitAt<5, Index>,
  BitAt<6, Index>,
  BitAt<7, Index>,
  BitAt<8, Index>,
  BitAt<9, Index>,
  BitAt<10, Index>,
  BitAt<11, Index>,
  BitAt<12, Index>,
  BitAt<13, Index>,
  BitAt<14, Index>,
  BitAt<15, Index>,
  BitAt<16, Index>,
  BitAt<17, Index>,
  BitAt<18, Index>,
  BitAt<19, Index>,
  BitAt<20, Index>,
  BitAt<21, Index>,
  BitAt<22, Index>,
  BitAt<23, Index>,
  BitAt<24, Index>,
  BitAt<25, Index>,
  BitAt<26, Index>,
  BitAt<27, Index>,
  BitAt<28, Index>,
  BitAt<29, Index>,
  BitAt<30, Index>,
  BitAt<31, Index>,
  BitAt<32, Index>,
  BitAt<33, Index>,
  BitAt<34, Index>,
  BitAt<35, Index>,
  BitAt<36, Index>,
  BitAt<37, Index>,
  BitAt<38, Index>,
  BitAt<39, Index>,
  BitAt<40, Index>,
  BitAt<41, Index>,
  BitAt<42, Index>,
  BitAt<43, Index>,
  BitAt<44, Index>,
  BitAt<45, Index>,
  BitAt<46, Index>,
  BitAt<47, Index>,
  BitAt<48, Index>,
  BitAt<49, Index>,
  BitAt<50, Index>,
  BitAt<51, Index>,
  BitAt<52, Index>,
  BitAt<53, Index>,
  BitAt<54, Index>,
  BitAt<55, Index>,
  BitAt<56, Index>,
  BitAt<57, Index>,
  BitAt<58, Index>,
  BitAt<59, Index>,
  BitAt<60, Index>,
  BitAt<61, Index>,
  BitAt<62, Index>,
  BitAt<63, Index>,
];

type Disk = "black" | "white";

type Board = {
  black: Bit[];
  white: Bit[];
};

type InitialBoard = {
  black: MakeBoard<28 | 35>;
  white: MakeBoard<27 | 36>;
};

type EmptyBoard = MakeBoard<never>;

type Blank<T extends Board> = BitTupleNot<BitTupleOr<T["black"], T["white"]>>;

export type {
  CellIndex,
  NorthEdgeCellIndex,
  SouthEdgeCellIndex,
  EastEdgeCellIndex,
  WestEdgeCellIndex,
  Disk,
  MakeBoard,
  Board,
  InitialBoard,
  EmptyBoard,
  Blank,
};
