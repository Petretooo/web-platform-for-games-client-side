import React from "react";
import PropTypes from "prop-types";
import { Modal } from "react-bootstrap";
import ChatRoom from "../../ChatRoom";

import "../../../css/chatPopup.css";

const ChatPopup = ({ showChatPopup, setShowChatPopup, username, roomId }) => {
  const handleClose = () => setShowChatPopup(false);

  return (
    <>
      <Modal
        className="modal-chat-popup"
        show={showChatPopup}
        onHide={handleClose}
        backdrop="static"
        keyboard={false}
      >
        <Modal.Header
          className="modal-header-chat-popup"
          closeButton
        ></Modal.Header>
        <Modal.Body className="modal-body-chat-popup" closeButton>
          <div className="chatRoomPopup">
            <ChatRoom username={username} roomId={roomId} />
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
};

ChatPopup.propTypes = {
  showChatPopup: PropTypes.bool,
  setShowChatPopup: PropTypes.bool,
  username: PropTypes.string,
  roomId: PropTypes.string,
};

ChatPopup.defaultProps = {
  showChatPopup: false,
};

export default ChatPopup;
