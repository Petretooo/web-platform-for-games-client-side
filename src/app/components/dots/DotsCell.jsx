/**
 * One cell of the Dots and Boxes board: the box (when the cell is not
 * on the last row/column), the horizontal and vertical edges, and the
 * dot. Pure presentation of the model built by `buildDotsBoard`.
 */
export const DotsCell = ({ cell, disabled, onEdgeSelect }) => (
  <div>
    {cell.box && (
      <div
        className="box"
        style={{
          zIndex: cell.col - 1,
          left: `${cell.x + 2.5}px`,
          top: `${cell.y + 2.5}px`,
          backgroundColor: cell.box.color,
        }}
        data-id={cell.box.name}
      />
    )}
    {cell.horizontalEdge && (
      <EdgeButton
        edge={cell.horizontalEdge}
        x={cell.x}
        y={cell.y}
        zIndex={cell.col}
        disabled={disabled}
        onSelect={onEdgeSelect}
      />
    )}
    {cell.verticalEdge && (
      <EdgeButton
        edge={cell.verticalEdge}
        x={cell.x}
        y={cell.y}
        zIndex={cell.col}
        disabled={disabled}
        onSelect={onEdgeSelect}
      />
    )}
    <div
      className="dot"
      style={{ zIndex: cell.col, left: `${cell.x - 5}px`, top: `${cell.y - 5}px` }}
      data-box={cell.dot.index}
    />
  </div>
);

const EdgeButton = ({ edge, x, y, zIndex, disabled, onSelect }) => (
  <button
    type="button"
    className={`line ${edge.orientation === "horizontal" ? "lineh" : "linev"}`}
    style={{
      zIndex,
      left: `${x}px`,
      top: `${y}px`,
      backgroundColor: edge.color,
    }}
    data-active={edge.available}
    data-from-dot={edge.fromDot}
    data-to-dot={edge.toDot}
    aria-label={`Edge ${edge.fromDot} to ${edge.toDot}`}
    disabled={disabled || !edge.available}
    onClick={() => onSelect(edge)}
  />
);
