import React from "react";
import PropTypes from "prop-types";

const Square = ({ disableBoard, value, onClick }) => {
  const style = value ? `squares ${value}` : `squares`;

  return (
    <button disabled={disableBoard} className={style} onClick={onClick}>
      {value}
    </button>
  );
};

Square.propTypes = {
  disableBoard: PropTypes.bool,
  value: PropTypes.string,
  onClick: PropTypes.func.isRequired,
};

Square.defaultProps = {
  disableBoard: false,
  value: null,
};

export default Square;
