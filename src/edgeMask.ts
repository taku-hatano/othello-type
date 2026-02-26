import type { BitTupleAnd } from "./bit";
import type {
  CellIndex,
  EastEdgeCellIndex,
  MakeBoard,
  NorthEdgeCellIndex,
  SouthEdgeCellIndex,
  WestEdgeCellIndex,
} from "./board";

type NorthEdgeMask = MakeBoard<Exclude<CellIndex, NorthEdgeCellIndex>>;
type SouthEdgeMask = MakeBoard<Exclude<CellIndex, SouthEdgeCellIndex>>;
type EastEdgeMask = MakeBoard<Exclude<CellIndex, EastEdgeCellIndex>>;
type WestEdgeMask = MakeBoard<Exclude<CellIndex, WestEdgeCellIndex>>;

type NorthEastEdgeMask = BitTupleAnd<NorthEdgeMask, EastEdgeMask>;
type SouthEastEdgeMask = BitTupleAnd<SouthEdgeMask, EastEdgeMask>;
type SouthWestEdgeMask = BitTupleAnd<SouthEdgeMask, WestEdgeMask>;
type NorthWestEdgeMask = BitTupleAnd<NorthEdgeMask, WestEdgeMask>;
type HorizontalEdgeMask = BitTupleAnd<NorthEdgeMask, SouthEdgeMask>;
type VerticalEdgeMask = BitTupleAnd<EastEdgeMask, WestEdgeMask>;
type AllEdgeMask = BitTupleAnd<HorizontalEdgeMask, VerticalEdgeMask>;

export type {
  NorthEdgeMask,
  SouthEdgeMask,
  EastEdgeMask,
  WestEdgeMask,
  NorthEastEdgeMask,
  SouthEastEdgeMask,
  SouthWestEdgeMask,
  NorthWestEdgeMask,
  HorizontalEdgeMask,
  VerticalEdgeMask,
  AllEdgeMask,
};
