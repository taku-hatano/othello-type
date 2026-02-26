import type { Bit, BitTupleAnd, BitTupleShiftLeft, BitTupleShiftRight } from "./bit";
import type {
  EastEdgeMask,
  NorthEastEdgeMask,
  NorthEdgeMask,
  NorthWestEdgeMask,
  SouthEastEdgeMask,
  SouthEdgeMask,
  SouthWestEdgeMask,
  WestEdgeMask,
} from "./edgeMask";

type Direction = "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW";
type DirectionToEdgeMask<D extends Direction> = D extends "N"
  ? NorthEdgeMask
  : D extends "NE"
    ? NorthEastEdgeMask
    : D extends "E"
      ? EastEdgeMask
      : D extends "SE"
        ? SouthEastEdgeMask
        : D extends "S"
          ? SouthEdgeMask
          : D extends "SW"
            ? SouthWestEdgeMask
            : D extends "W"
              ? WestEdgeMask
              : NorthWestEdgeMask;

type MaskedShiftSource<D extends Direction, B extends Bit[]> = B["length"] extends 64
  ? BitTupleAnd<B, DirectionToEdgeMask<D>>
  : B;

type ShiftToDirection<D extends Direction, B extends Bit[]> = D extends "W"
  ? BitTupleShiftRight<MaskedShiftSource<D, B>, 1>
  : D extends "E"
    ? BitTupleShiftLeft<MaskedShiftSource<D, B>, 1>
    : D extends "N"
      ? BitTupleShiftRight<MaskedShiftSource<D, B>, 8>
      : D extends "S"
        ? BitTupleShiftLeft<MaskedShiftSource<D, B>, 8>
        : D extends "NE"
          ? BitTupleShiftRight<MaskedShiftSource<D, B>, 7>
          : D extends "NW"
            ? BitTupleShiftRight<MaskedShiftSource<D, B>, 9>
            : D extends "SE"
              ? BitTupleShiftLeft<MaskedShiftSource<D, B>, 9>
              : D extends "SW"
                ? BitTupleShiftLeft<MaskedShiftSource<D, B>, 7>
                : never;

export type { Direction, ShiftToDirection };
