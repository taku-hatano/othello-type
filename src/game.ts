import type { BitIndexOf } from "./bit";
import type { Board, Disk, InitialBoard } from "./board";
import type { Coord, CoordOf, CoordToIndex, IndexToCoordMap } from "./coord";
import type { IsGameOver } from "./gameOver";
import type { GetLegalMoveCell } from "./legalMove";
import type { PlayMove } from "./playMove";
import type { BoardResult } from "./result";
import type { BoardView } from "./view";

type GameState = {
  board: Board;
  turn: Disk;
  status: "playing" | "finished";
};

type Othello = {
  board: InitialBoard;
  turn: "black";
  status: "playing";
};

type OppositeDisk<D extends Disk> = D extends "black" ? "white" : "black";

type LegalMoves<State extends GameState> = State["status"] extends "finished"
  ? never
  : CoordOf<State["turn"], State["board"]> extends never
    ? "pass"
    : CoordOf<State["turn"], State["board"]>;

type PlayMoveAndContinue<State extends GameState, Move extends Coord> =
  CoordToIndex<Move> extends infer Index
    ? Index extends BitIndexOf<GetLegalMoveCell<State["turn"], State["board"]>, 1>
      ? PlayMove<State["turn"], State["board"], Index> extends infer NewBoard extends Board
        ? {
            board: NewBoard;
            turn: OppositeDisk<State["turn"]>;
            status: IsGameOver<NewBoard> extends true ? "finished" : "playing";
          }
        : never
      : never
    : never;

type Play<
  Move extends CoordOf<State["turn"], State["board"]> extends never
    ? "pass"
    : CoordOf<State["turn"], State["board"]> extends keyof IndexToCoordMap
      ? IndexToCoordMap[CoordOf<State["turn"], State["board"]>]
      : "pass",
  State extends GameState = Othello,
> = State["status"] extends "finished"
  ? never
  : [CoordOf<State["turn"], State["board"]>] extends [never]
    ? Move extends "pass"
      ? {
          board: State["board"];
          turn: OppositeDisk<State["turn"]>;
          status: "playing";
        }
      : never
    : Move extends Coord
      ? PlayMoveAndContinue<State, Move>
      : never;

type View<State extends GameState> = {
  cols: "  abcdefgh";
  row1: `1|${BoardView<State["board"]>["row1"]}|`;
  row2: `2|${BoardView<State["board"]>["row2"]}|`;
  row3: `3|${BoardView<State["board"]>["row3"]}|`;
  row4: `4|${BoardView<State["board"]>["row4"]}|`;
  row5: `5|${BoardView<State["board"]>["row5"]}|`;
  row6: `6|${BoardView<State["board"]>["row6"]}|`;
  row7: `7|${BoardView<State["board"]>["row7"]}|`;
  row8: `8|${BoardView<State["board"]>["row8"]}|`;
};

type Result<State extends GameState> = BoardResult<State["board"]>;

export type { GameState, Othello, Play, LegalMoves, View, Result };
