const BOARD_SIZE = 64;
const FULL_MASK = (1n << 64n) - 1n;

const DIRECTIONS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

function createMask(excludedIndices) {
  let mask = FULL_MASK;
  for (const index of excludedIndices) {
    mask &= ~(1n << BigInt(index));
  }
  return mask;
}

const NORTH_EDGE = [0, 1, 2, 3, 4, 5, 6, 7];
const SOUTH_EDGE = [56, 57, 58, 59, 60, 61, 62, 63];
const EAST_EDGE = [7, 15, 23, 31, 39, 47, 55, 63];
const WEST_EDGE = [0, 8, 16, 24, 32, 40, 48, 56];

const EDGE_MASK = {
  N: createMask(NORTH_EDGE),
  S: createMask(SOUTH_EDGE),
  E: createMask(EAST_EDGE),
  W: createMask(WEST_EDGE),
  NE: createMask([...NORTH_EDGE, ...EAST_EDGE]),
  SE: createMask([...SOUTH_EDGE, ...EAST_EDGE]),
  SW: createMask([...SOUTH_EDGE, ...WEST_EDGE]),
  NW: createMask([...NORTH_EDGE, ...WEST_EDGE]),
};

const OPPOSITE = {
  black: "white",
  white: "black",
};

function shift(bits, direction) {
  const source = bits & EDGE_MASK[direction];
  switch (direction) {
    case "E":
      return (source << 1n) & FULL_MASK;
    case "W":
      return source >> 1n;
    case "S":
      return (source << 8n) & FULL_MASK;
    case "N":
      return source >> 8n;
    case "SE":
      return (source << 9n) & FULL_MASK;
    case "SW":
      return (source << 7n) & FULL_MASK;
    case "NE":
      return source >> 7n;
    case "NW":
      return source >> 9n;
    default:
      throw new Error(`Unknown direction: ${direction}`);
  }
}

function boardArrayToBitboard(bits) {
  if (!Array.isArray(bits) || bits.length !== BOARD_SIZE) {
    throw new Error("board must be an array of length 64");
  }

  let result = 0n;
  for (let i = 0; i < BOARD_SIZE; i += 1) {
    const value = bits[i];
    if (value !== 0 && value !== 1) {
      throw new Error("board entries must be 0 or 1");
    }
    if (value === 1) {
      result |= 1n << BigInt(i);
    }
  }
  return result;
}

function bitboardToBoardArray(bitboard) {
  const result = Array.from({ length: BOARD_SIZE }, () => 0);
  for (let i = 0; i < BOARD_SIZE; i += 1) {
    result[i] = Number((bitboard >> BigInt(i)) & 1n);
  }
  return result;
}

function coordToIndex(coord) {
  if (!/^[a-h][1-8]$/.test(coord)) {
    throw new Error(`Invalid coordinate: ${coord}`);
  }

  const col = coord.charCodeAt(0) - 97;
  const row = Number(coord[1]) - 1;
  return row * 8 + col;
}

function getLegalMoveBitboard(self, opp) {
  const blank = ~(self | opp) & FULL_MASK;
  let legal = 0n;

  for (const direction of DIRECTIONS) {
    let candidates = shift(self, direction) & opp;

    // 盤面サイズ上、最大6回で opponent 連鎖を十分に伸ばせる
    for (let i = 0; i < 5; i += 1) {
      candidates |= shift(candidates, direction) & opp;
    }

    legal |= shift(candidates, direction) & blank;
  }

  return legal;
}

function getFlippedBitboard(moveBit, self, opp) {
  let flips = 0n;

  for (const direction of DIRECTIONS) {
    let cursor = shift(moveBit, direction);
    let captured = 0n;

    while ((cursor & opp) !== 0n) {
      captured |= cursor;
      cursor = shift(cursor, direction);
    }

    if ((cursor & self) !== 0n) {
      flips |= captured;
    }
  }

  return flips;
}

function normalizeState(state) {
  if (state == null) {
    return createInitialState();
  }

  if (state.status !== "playing" && state.status !== "finished") {
    throw new Error(`Invalid status: ${state.status}`);
  }

  if (state.turn !== "black" && state.turn !== "white") {
    throw new Error(`Invalid turn: ${state.turn}`);
  }

  const black = boardArrayToBitboard(state.board?.black);
  const white = boardArrayToBitboard(state.board?.white);

  if ((black & white) !== 0n) {
    throw new Error("black and white stones overlap");
  }

  return {
    board: {
      black: bitboardToBoardArray(black),
      white: bitboardToBoardArray(white),
    },
    turn: state.turn,
    status: state.status,
  };
}

function isGameOver(black, white) {
  return (getLegalMoveBitboard(black, white) | getLegalMoveBitboard(white, black)) === 0n;
}

function createInitialState() {
  const black = (1n << 28n) | (1n << 35n);
  const white = (1n << 27n) | (1n << 36n);

  return {
    board: {
      black: bitboardToBoardArray(black),
      white: bitboardToBoardArray(white),
    },
    turn: "black",
    status: "playing",
  };
}

function play(move, state) {
  const current = normalizeState(state);

  if (current.status === "finished") {
    throw new Error("Cannot play on a finished game");
  }

  const selfColor = current.turn;
  const oppColor = OPPOSITE[selfColor];

  const self = boardArrayToBitboard(current.board[selfColor]);
  const opp = boardArrayToBitboard(current.board[oppColor]);
  const legal = getLegalMoveBitboard(self, opp);

  if (move === "pass") {
    if (legal !== 0n) {
      throw new Error("pass is allowed only when there are no legal moves");
    }

    return {
      board: {
        black: [...current.board.black],
        white: [...current.board.white],
      },
      turn: oppColor,
      status: "playing",
    };
  }

  if (typeof move !== "string") {
    throw new Error("move must be a coordinate string or 'pass'");
  }

  if (legal === 0n) {
    throw new Error("No legal coordinate moves are available; use 'pass'");
  }

  const moveIndex = coordToIndex(move);
  const moveBit = 1n << BigInt(moveIndex);

  if ((legal & moveBit) === 0n) {
    throw new Error(`Illegal move: ${move}`);
  }

  const flips = getFlippedBitboard(moveBit, self, opp);
  const newSelf = self | moveBit | flips;
  const newOpp = opp & ~flips & FULL_MASK;

  const nextBlack = selfColor === "black" ? newSelf : newOpp;
  const nextWhite = selfColor === "white" ? newSelf : newOpp;

  return {
    board: {
      black: bitboardToBoardArray(nextBlack),
      white: bitboardToBoardArray(nextWhite),
    },
    turn: oppColor,
    status: isGameOver(nextBlack, nextWhite) ? "finished" : "playing",
  };
}

export { createInitialState, play, play as secret };
