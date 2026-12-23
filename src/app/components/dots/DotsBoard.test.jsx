import { vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DotsBoard } from "./DotsBoard";
import { buildDotsBoard } from "../../utils/dotsBoard";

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

function renderBoard({ disabled = false, onEdgeSelect = () => {} } = {}) {
  const board = buildDotsBoard(payloadFor(7), { x: 0, y: 0 });
  return render(<DotsBoard board={board} disabled={disabled} onEdgeSelect={onEdgeSelect} />);
}

describe("DotsBoard", () => {
  test("renders 84 edges, 36 boxes and 49 dots for the default size", () => {
    const { container } = renderBoard();

    expect(container.querySelectorAll("button.line")).toHaveLength(84);
    expect(container.querySelectorAll(".box")).toHaveLength(36);
    expect(container.querySelectorAll(".dot")).toHaveLength(49);
  });

  test("clicking an available edge reports it", async () => {
    const onEdgeSelect = vi.fn();
    renderBoard({ onEdgeSelect });

    await userEvent.click(screen.getByLabelText("Edge R0C0 to R0C1"));

    expect(onEdgeSelect).toHaveBeenCalledTimes(1);
    expect(onEdgeSelect).toHaveBeenCalledWith(
      expect.objectContaining({ fromDot: "R0C0", toDot: "R0C1", orientation: "horizontal" }),
    );
  });

  test("keyboard activation selects an edge", async () => {
    const onEdgeSelect = vi.fn();
    renderBoard({ onEdgeSelect });

    const edge = screen.getByLabelText("Edge R0C0 to R1C0");
    edge.focus();
    await userEvent.keyboard("{Enter}");

    expect(onEdgeSelect).toHaveBeenCalledWith(
      expect.objectContaining({ fromDot: "R0C0", toDot: "R1C0", orientation: "vertical" }),
    );
  });

  test("unavailable edges are disabled and do not report", async () => {
    const payload = payloadFor(7);
    payload.edges[0].edgeAvailable = false;
    const board = buildDotsBoard(payload, { x: 0, y: 0 });
    const onEdgeSelect = vi.fn();
    render(<DotsBoard board={board} disabled={false} onEdgeSelect={onEdgeSelect} />);

    const edge = screen.getByLabelText("Edge R0C0 to R0C1");
    expect(edge).toBeDisabled();
    await userEvent.click(edge);
    expect(onEdgeSelect).not.toHaveBeenCalled();
  });

  test("a disabled board locks every edge", () => {
    const { container } = renderBoard({ disabled: true });

    expect(container.querySelector(".gridLocked")).not.toBeNull();
    expect([...container.querySelectorAll("button.line")].every((button) => button.disabled)).toBe(
      true,
    );
  });

  test("an enabled board unlocks the edges", () => {
    const { container } = renderBoard({ disabled: false });

    expect(container.querySelector(".gridUnlocked")).not.toBeNull();
    expect([...container.querySelectorAll("button.line")].every((button) => !button.disabled)).toBe(
      true,
    );
  });
});
