import type { Bit, BitTuple, BitTupleAnd, BitTupleOr } from "./bit";
import type { Blank, Board, Disk } from "./board";
import type { Direction, ShiftToDirection } from "./shift";

type GetLegalMoveCellForDirection<D extends Direction, Turn extends Disk, Current extends Board> =
  Blank<Current> extends Bit[]
    ? BitTupleAnd<
        ShiftToDirection<
          D,
          ComputeGetLegalMoveCellForDirection<
            D,
            Turn,
            Current,
            ComputeGetLegalMoveCellForDirection<
              D,
              Turn,
              Current,
              ComputeGetLegalMoveCellForDirection<
                D,
                Turn,
                Current,
                ComputeGetLegalMoveCellForDirection<
                  D,
                  Turn,
                  Current,
                  ComputeGetLegalMoveCellForDirection<
                    D,
                    Turn,
                    Current,
                    ComputeGetLegalMoveCellForDirection<D, Turn, Current>
                  >
                >
              >
            >
          >
        >,
        Blank<Current>
      >
    : never;

type ComputeGetLegalMoveCellForDirection<
  D extends Direction,
  Turn extends Disk,
  Current extends Board,
  Result extends Bit[] | null = null,
> = BitTupleOr<
  BitTupleAnd<
    Current[Exclude<Disk, Turn>],
    ShiftToDirection<D, Result extends Bit[] ? Result : Current[Turn]>
  >,
  Result extends Bit[] ? Result : BitTuple<Current[Turn]["length"], -1>
>;

type GetLegalMoveCell<Turn extends Disk, Current extends Board> = BitTupleOr<
  BitTupleOr<
    BitTupleOr<
      GetLegalMoveCellForDirection<"N", Turn, Current>,
      GetLegalMoveCellForDirection<"E", Turn, Current>
    >,
    BitTupleOr<
      GetLegalMoveCellForDirection<"W", Turn, Current>,
      GetLegalMoveCellForDirection<"S", Turn, Current>
    >
  >,
  BitTupleOr<
    BitTupleOr<
      GetLegalMoveCellForDirection<"NE", Turn, Current>,
      GetLegalMoveCellForDirection<"SE", Turn, Current>
    >,
    BitTupleOr<
      GetLegalMoveCellForDirection<"NW", Turn, Current>,
      GetLegalMoveCellForDirection<"SW", Turn, Current>
    >
  >
>;

export type { GetLegalMoveCell };
