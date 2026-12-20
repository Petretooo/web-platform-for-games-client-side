import React, { useEffect, useState, useRef } from "react";
import PropTypes from "prop-types";
import { over } from "stompjs";
import SockJS from "sockjs-client";
import getWsUrl from "../services/WebSocketUrl";

import "../css/chat.css";

const ChatRoom = ({ username, roomId }) => {
  const stompClientRef = useRef(null);
  const [publicChats, setPublicChats] = useState([]);
  const [userData, setUserData] = useState({
    username: "",
    receivername: "",
    connected: false,
    message: "",
  });

  useEffect(() => {
    setUserData((prev) => ({ ...prev, username }));
    connect(username);
    return () => {
      if (stompClientRef.current) {
        try {
          stompClientRef.current.disconnect();
        } catch (e) {
          // Socket already closed; nothing to clean up.
        }
        stompClientRef.current = null;
      }
    };
  }, []);

  const connect = (username) => {
    if (stompClientRef.current) {
      return;
    }
    let Sock = new SockJS(getWsUrl("/chat-ws"));
    stompClientRef.current = over(Sock);
    stompClientRef.current.connect({}, () => onConnected(username), onError);
  };

  const onConnected = (username) => {
    setUserData((prev) => ({ ...prev, connected: true }));
    stompClientRef.current.subscribe(`/chatroom/${roomId}`, onMessageReceived);
    userJoin(username);
  };

  const userJoin = (username) => {
    var chatMessage = {
      senderName: username,
      status: "JOIN",
    };
    stompClientRef.current.send(`/app/message/${roomId}`, {}, JSON.stringify(chatMessage));
  };

  const onMessageReceived = (payload) => {
    var payloadData = JSON.parse(payload.body);
    setPublicChats(payloadData.messages);
    let scroll = document.getElementById("scrollbar");
    if (scroll && scroll.scrollHeight) {
      scroll.scrollTop = scroll.scrollHeight;
    }
  };

  const onError = (err) => {
    console.error("STOMP connection error:", err);
  };

  const handleMessage = (event) => {
    const { value } = event.target;
    setUserData((prev) => ({ ...prev, message: value }));
  };
  const sendValue = () => {
    if (stompClientRef.current) {
      var chatMessage = {
        senderName: username,
        message: userData.message,
        status: "MESSAGE",
      };
      stompClientRef.current.send(
        `/app/message/${roomId}`,
        {},
        JSON.stringify(chatMessage)
      );
      setUserData((prev) => ({ ...prev, message: "" }));
    }
  };

  return (
    <div className="container">
      {userData.connected && username && (
        <div className="chat-box">
          <div className="chat-content">
            <div id="scrollbar" className="scrollbar">
              <ul className="chat-messages">
                {publicChats.map((chat, index) => (
                  <li
                    className={`message ${
                      chat.senderName === userData.username && "self"
                    }`}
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
