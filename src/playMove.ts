import type { Bit, BitIndexOf, BitTupleAnd, BitTupleNot, BitTupleOr } from "./bit";
import type { Board, Disk, MakeBoard } from "./board";
import type { GetFlippedDisks } from "./getFlippedDisks";
import type { GetLegalMoveCell } from "./legalMove";

type Opponent<T extends Disk> = Exclude<Disk, T>;

type UpdatedTurnDisks<
  Turn extends Disk,
  Current extends Board,
  PutIndex extends number,
> = BitTupleOr<
  BitTupleOr<Current[Turn], MakeBoard<PutIndex>>,
  GetFlippedDisks<Turn, Current, PutIndex>
>;

type UpdatedOpponentDisks<Turn extends Disk, Current extends Board, PutIndex extends number> =
  BitTupleNot<GetFlippedDisks<Turn, Current, PutIndex>> extends Bit[]
    ? BitTupleAnd<Current[Opponent<Turn>], BitTupleNot<GetFlippedDisks<Turn, Current, PutIndex>>>
    : never;

type ComputePlayMove<
  Turn extends Disk,
  Current extends Board,
  PutIndex extends number,
> = Turn extends "black"
  ? {
      black: UpdatedTurnDisks<Turn, Current, PutIndex>;
      white: UpdatedOpponentDisks<Turn, Current, PutIndex>;
    }
  : {
      black: UpdatedOpponentDisks<Turn, Current, PutIndex>;
      white: UpdatedTurnDisks<Turn, Current, PutIndex>;
    };

type PlayMove<
  Turn extends Disk,
  Current extends Board,
  PutIndex extends BitIndexOf<GetLegalMoveCell<Turn, Current>, 1>,
> = [PutIndex] extends [number] ? ComputePlayMove<Turn, Current, PutIndex> : never;

export type { PlayMove };
