import type { BitTupleOr } from "./bit";
import type { Board, EmptyBoard } from "./board";
import type { GetLegalMoveCell } from "./legalMove";

type IsGameOver<Current extends Board> =
  BitTupleOr<
    GetLegalMoveCell<"black", Current>,
    GetLegalMoveCell<"white", Current>
  > extends EmptyBoard
    ? true
    : false;

export type { IsGameOver };
