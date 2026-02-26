import type { BitTupleCountOnes, GreaterThan } from "./bit";
import type { Board } from "./board";

type BlackDiskCount<Current extends Board> = BitTupleCountOnes<Current["black"]>;
type WhiteDiskCount<Current extends Board> = BitTupleCountOnes<Current["white"]>;

type WinnerByDiskCount<Current extends Board> =
  BlackDiskCount<Current> extends WhiteDiskCount<Current>
    ? "draw"
    : GreaterThan<BlackDiskCount<Current>, WhiteDiskCount<Current>> extends true
      ? "black"
      : "white";

type BoardResult<Current extends Board> = {
  blackCount: BlackDiskCount<Current>;
  whiteCount: WhiteDiskCount<Current>;
  winner: WinnerByDiskCount<Current>;
};

export type { BlackDiskCount, WhiteDiskCount, WinnerByDiskCount, BoardResult };
