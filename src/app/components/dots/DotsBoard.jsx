import { DotsCell } from "./DotsCell";

/**
 * Pure renderer for the Dots and Boxes board (FE-07): renders the typed
 * model built by `buildDotsBoard` and nothing else - no fetching, no
 * socket, no state. Edges are real buttons, so keyboard users can tab
 * to and activate them; `disabled` locks the whole board (the
 * `gridLocked` class also blocks pointer events, as before).
 */
export const DotsBoard = ({ board, disabled, onEdgeSelect }) => (
  <div className={disabled ? "gridLocked" : "gridUnlocked"}>
    {board.cells.map((cell) => (
      <DotsCell
        key={`${cell.row}-${cell.col}`}
        cell={cell}
        disabled={disabled}
        onEdgeSelect={onEdgeSelect}
      />
    ))}
  </div>
);
