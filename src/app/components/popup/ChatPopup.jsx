import { Modal } from "react-bootstrap";
import ChatRoom from "../ChatRoom";

import "../../css/components/chatPopup.css";

/**
 * @param {{
 *   showChatPopup?: boolean,
 *   setShowChatPopup: (open: boolean) => void,
 *   username: string,
 *   roomId: string,
 * }} props
 */
const ChatPopup = ({ showChatPopup = false, setShowChatPopup, username, roomId }) => {
  return (
    <>
      <Modal
        className="modal-chat-popup"
        show={showChatPopup}
        onHide={() => setShowChatPopup(false)}
        backdrop="static"
        keyboard={false}
      >
        <Modal.Header className="modal-header-chat-popup" closeButton></Modal.Header>
        <Modal.Body className="modal-body-chat-popup" closeButton>
          <div className="chatRoomPopup">
            <ChatRoom username={username} roomId={roomId} />
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default ChatPopup;
