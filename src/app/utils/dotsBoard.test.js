import { buildDotsBoard, dotsBoardOrigin, CELL_OFFSET } from "./dotsBoard";

// Synthetic payload in the backend's consumption order: row-major cells,
// box then horizontal edge then vertical edge within a cell.
function payloadFor(gameSize) {
  const boxDetails = [];
  const edges = [];
  for (let row = 0; row < gameSize; row++) {
    for (let col = 0; col < gameSize; col++) {
      if (row <= gameSize - 2 && col <= gameSize - 2) {
        boxDetails.push({ boxName: `box-${row}-${col}`, boxColor: "#ffffff46" });
      }
      if (col <= gameSize - 2) {
        edges.push({
          fromDot: `R${row}C${col}`,
          toDot: `R${row}C${col + 1}`,
          edgeColor: "whitesmoke",
          edgeAvailable: true,
        });
      }
      if (row <= gameSize - 2) {
        edges.push({
          fromDot: `R${row}C${col}`,
          toDot: `R${row + 1}C${col}`,
          edgeColor: "whitesmoke",
          edgeAvailable: true,
        });
      }
    }
  }
  return { boxDetails, edges, gameSize };
}

describe("buildDotsBoard", () => {
  test("default size 7 renders 49 cells, 36 boxes and 84 edges", () => {
    const board = buildDotsBoard(payloadFor(7), { x: 0, y: 0 });

    expect(board.gameSize).toBe(7);
    expect(board.cells).toHaveLength(49);
    expect(board.cells.filter((cell) => cell.box)).toHaveLength(36);
    expect(
      board.cells.flatMap((cell) => [cell.horizontalEdge, cell.verticalEdge].filter(Boolean)),
    ).toHaveLength(84);
  });

  test("preserves the backend consumption order within a cell", () => {
    const board = buildDotsBoard(payloadFor(7), { x: 0, y: 0 });
    const first = board.cells[0];

    expect(first.box).toMatchObject({ id: "box-0-0", name: "box-0-0" });
    expect(first.horizontalEdge).toMatchObject({
      id: "edge-R0C0-R0C1",
      fromDot: "R0C0",
      toDot: "R0C1",
      orientation: "horizontal",
    });
    expect(first.verticalEdge).toMatchObject({
      id: "edge-R0C0-R1C0",
      fromDot: "R0C0",
      toDot: "R1C0",
      orientation: "vertical",
    });
    expect(first.dot).toEqual({ id: "dot-0-0", index: 0 });
  });

  test("last row and column have no box or trailing edges", () => {
    const board = buildDotsBoard(payloadFor(7), { x: 0, y: 0 });
    const last = board.cells[48];

    expect(last).toMatchObject({
      row: 6,
      col: 6,
      box: null,
      horizontalEdge: null,
      verticalEdge: null,
    });
    expect(last.dot.index).toBe(48);
  });

  test("positions cells from the origin with CELL_OFFSET spacing", () => {
    const board = buildDotsBoard(payloadFor(3), { x: 100, y: 150 });

    expect(board.cells[0]).toMatchObject({ x: 100, y: 150 });
    expect(board.cells[1]).toMatchObject({ x: 100 + CELL_OFFSET, y: 150 });
    expect(board.cells[3]).toMatchObject({ x: 100, y: 150 + CELL_OFFSET });
  });

  test("dotsBoardOrigin centers the board horizontally", () => {
    expect(dotsBoardOrigin(7, 1000)).toEqual({
      x: 500 - (7 * CELL_OFFSET) / 2,
      y: CELL_OFFSET * 2.5,
    });
  });

  test("malformed payloads return null", () => {
    expect(buildDotsBoard(null, { x: 0, y: 0 })).toBeNull();
    expect(buildDotsBoard({ gameSize: 7 }, { x: 0, y: 0 })).toBeNull();
    expect(buildDotsBoard({ boxDetails: [], edges: [], gameSize: 7.5 }, { x: 0, y: 0 })).toBeNull();
    const truncated = payloadFor(7);
    truncated.edges.pop();
    expect(buildDotsBoard(truncated, { x: 0, y: 0 })).toBeNull();
  });
});
