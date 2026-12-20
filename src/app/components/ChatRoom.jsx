import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useStompConnection } from "../hooks/useStompConnection";
import "../css/components/chat.css";
import { WS_PATHS, chatMessageDestination, chatTopicDestination } from "../constants/websocket";

const ChatRoom = ({ username, roomId }) => {
  const [publicChats, setPublicChats] = useState([]);
  const [userData, setUserData] = useState({
    username: "",
    receivername: "",
    connected: false,
    message: "",
  });

  const { send, subscribe, connected } = useStompConnection(WS_PATHS.CHAT, {
    onConnected: () => {
      setUserData((prev) => ({ ...prev, connected: true }));
      subscribe(chatTopicDestination(roomId), onMessageReceived);
      userJoin();
    },
  });

  useEffect(() => {
    setUserData((prev) => ({ ...prev, username }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const userJoin = () => {
    send(chatMessageDestination(roomId), {
      senderName: username,
      status: "JOIN",
    });
  };

  const onMessageReceived = (payload) => {
    const payloadData = JSON.parse(payload.body);
    setPublicChats(payloadData.messages);
    const scroll = document.getElementById("scrollbar");
    if (scroll && scroll.scrollHeight) {
      scroll.scrollTop = scroll.scrollHeight;
    }
  };

  const handleMessage = (event) => {
    const { value } = event.target;
    setUserData((prev) => ({ ...prev, message: value }));
  };

  const sendValue = () => {
    send(chatMessageDestination(roomId), {
      senderName: username,
      message: userData.message,
      status: "MESSAGE",
    });
    setUserData((prev) => ({ ...prev, message: "" }));
  };

  return (
    <div className="container">
      {connected && username && (
        <div className="chat-box">
          <div className="chat-content">
            <div id="scrollbar" className="scrollbar">
              <ul className="chat-messages">
                {publicChats.map((chat, index) => (
                  <li
                    className={`message ${chat.senderName === userData.username && "self"}`}
                    key={index}
                  >
                    {chat.senderName !== username ? (
                      <div className="message-other-user">
                        <div className="avatar">{chat.senderName}</div>
                        <div className="message-data-other">{chat.message}</div>
                      </div>
                    ) : (
                      <div className="message-me">
                        <div className="avatar self">{chat.senderName}</div>
                        <div className="message-data-me">{chat.message}</div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="send-message">
            <input
              type="text"
              className="input-message"
              placeholder="enter the message"
              value={userData.message}
              onChange={handleMessage}
            />
            <button type="button" className="send-button" onClick={sendValue}>
              send
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

ChatRoom.propTypes = {
  username: PropTypes.string,
  roomId: PropTypes.string,
};

export default ChatRoom;
