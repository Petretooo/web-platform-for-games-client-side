import Square from "./Square";

/**
 * @param {{ disabled?: boolean, squares: Array<string | null>, onClick: (index: number) => void }} props
 */
const Board = ({ disabled = false, squares, onClick }) => (
  <div className="board">
    {squares.map((square, index) => (
      <Square disabled={disabled} key={index} value={square} onClick={() => onClick(index)} />
    ))}
  </div>
);

export default Board;
