import { memo } from "react";

/**
 * @param {{ disabled?: boolean, value?: string | null, onClick: (index: number) => void }} props
 */
const Square = ({ disabled = false, value = null, onClick }) => {
  const style = value ? `squares ${value}` : `squares`;

  return (
    <button disabled={disabled} className={style} onClick={onClick}>
      {value}
    </button>
  );
};

export default memo(Square);
