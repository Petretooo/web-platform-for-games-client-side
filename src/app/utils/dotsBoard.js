// Pure coordinate model for the Dots and Boxes board (FE-07): turns the
// backend's flat boxDetails/edges arrays into a typed, render-ready grid
// without touching the DOM or React. The consumption order of the flat
// arrays is preserved exactly from the original imperative renderer:
// row-major cells, and within a cell the box, then the horizontal edge,
// then the vertical edge.

export const CELL_OFFSET = 60;

/** Stable React key / data id for the box at the given cell. */
export function boxId(row, col) {
  return `box-${row}-${col}`;
}

/** Stable React key / data id for the edge between two dots. */
export function edgeId(fromDot, toDot) {
  return `edge-${fromDot}-${toDot}`;
}

/** Stable React key / data id for the dot at the given cell. */
export function dotId(row, col) {
  return `dot-${row}-${col}`;
}

/**
 * The pixel origin of the board for a viewport width, centering the
 * board horizontally and offsetting it below the navbar.
 */
export function dotsBoardOrigin(gameSize, viewportWidth) {
  return {
    x: viewportWidth / 2 - (gameSize * CELL_OFFSET) / 2,
    y: CELL_OFFSET * 2.5,
  };
}

/**
 * Builds the render model for a game-details payload, or null when the
 * payload is malformed (missing arrays, non-integer size, or fewer
 * boxes/edges than the size requires) so callers keep the current board.
 *
 * @param {object} gameDetails payload with boxDetails, edges and gameSize
 * @param {{x: number, y: number}} origin pixel origin of the board
 * @returns {{gameSize: number, cells: Array<object>} | null}
 */
export function buildDotsBoard(gameDetails, origin) {
  if (
    !gameDetails ||
    !Array.isArray(gameDetails.boxDetails) ||
    !Array.isArray(gameDetails.edges) ||
    !Number.isInteger(gameDetails.gameSize)
  ) {
    return null;
  }
  const { boxDetails, edges, gameSize } = gameDetails;

  let boxIndex = 0;
  let edgeIndex = 0;
  let dotIndex = 0;
  const cells = [];
  for (let row = 0; row < gameSize; row++) {
    for (let col = 0; col < gameSize; col++) {
      const x = origin.x + col * CELL_OFFSET;
      const y = origin.y + row * CELL_OFFSET;

      let box = null;
      if (row <= gameSize - 2 && col <= gameSize - 2) {
        if (boxIndex >= boxDetails.length) {
          return null;
        }
        const detail = boxDetails[boxIndex++];
        box = { id: boxId(row, col), name: detail.boxName, color: detail.boxColor };
      }

      let horizontalEdge = null;
      if (col <= gameSize - 2) {
        if (edgeIndex >= edges.length) {
          return null;
        }
        horizontalEdge = toEdge(edges[edgeIndex++], "horizontal");
      }

      let verticalEdge = null;
      if (row <= gameSize - 2) {
        if (edgeIndex >= edges.length) {
          return null;
        }
        verticalEdge = toEdge(edges[edgeIndex++], "vertical");
      }

      cells.push({
        row,
        col,
        x,
        y,
        box,
        horizontalEdge,
        verticalEdge,
        dot: { id: dotId(row, col), index: dotIndex++ },
      });
    }
  }
  return { gameSize, cells };
}

function toEdge(detail, orientation) {
  return {
    id: edgeId(detail.fromDot, detail.toDot),
    fromDot: detail.fromDot,
    toDot: detail.toDot,
    color: detail.edgeColor,
    available: detail.edgeAvailable,
    orientation,
  };
}
