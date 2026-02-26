import type { Bit, BitTupleAnd, BitTupleOr } from "./bit";
import type { Board, Disk, EmptyBoard, MakeBoard } from "./board";
import type { Direction, ShiftToDirection } from "./shift";

type GetFlippedDisks<
  Turn extends Disk,
  Current extends Board,
  PutIndex extends number,
> = BitTupleOr<
  BitTupleOr<
    BitTupleOr<
      GetFlippedDisksForDirection<"N", Turn, Current, PutIndex>,
      GetFlippedDisksForDirection<"E", Turn, Current, PutIndex>
    >,
    BitTupleOr<
      GetFlippedDisksForDirection<"W", Turn, Current, PutIndex>,
      GetFlippedDisksForDirection<"S", Turn, Current, PutIndex>
    >
  >,
  BitTupleOr<
    BitTupleOr<
      GetFlippedDisksForDirection<"NE", Turn, Current, PutIndex>,
      GetFlippedDisksForDirection<"SE", Turn, Current, PutIndex>
    >,
    BitTupleOr<
      GetFlippedDisksForDirection<"NW", Turn, Current, PutIndex>,
      GetFlippedDisksForDirection<"SW", Turn, Current, PutIndex>
    >
  >
>;

type GetFlippedDisksForDirection<
  D extends Direction,
  Turn extends Disk,
  Current extends Board,
  PutIndex extends number,
> = ComputeGetFlippedDisksForDirection<
  D,
  Turn,
  Current,
  ShiftToDirection<D, MakeBoard<PutIndex>>,
  EmptyBoard
>;

type ComputeGetFlippedDisksForDirection<
  D extends Direction,
  Turn extends Disk,
  Current extends Board,
  PutIndex extends Bit[],
  Result extends Bit[],
> = PutIndex extends EmptyBoard
  ? EmptyBoard
  : BitTupleAnd<Current[Exclude<Disk, Turn>], PutIndex> extends EmptyBoard
    ? BitTupleAnd<Current[Turn], PutIndex> extends PutIndex
      ? Result
      : EmptyBoard
    : ComputeGetFlippedDisksForDirection<
        D,
        Turn,
        Current,
        ShiftToDirection<D, PutIndex>,
        BitTupleOr<Result, BitTupleAnd<Current[Exclude<Disk, Turn>], PutIndex>>
      >;

export type { GetFlippedDisks };
