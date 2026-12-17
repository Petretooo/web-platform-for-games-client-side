import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { over } from "stompjs";
import SockJS from "sockjs-client";
import getWsUrl from "../services/WebSocketUrl";

import "../css/chat.css";

var stompClient = null;
const ChatRoom = ({ username, roomId }) => {
  const [publicChats, setPublicChats] = useState([]);
  const [userData, setUserData] = useState({
    username: "",
    receivername: "",
    connected: false,
    message: "",
  });

  useEffect(() => {
    console.log(username);
    setUserData({ ...userData, username: username });
    connect(username);
  }, []);

  const connect = (username) => {
    let Sock = new SockJS(getWsUrl("/chat-ws"));
    stompClient = over(Sock);
    stompClient.connect({}, () => onConnected(username), onError);
  };

  const onConnected = (username) => {
    setUserData({ ...userData, connected: true });
    stompClient.subscribe(`/chatroom/${roomId}`, onMessageReceived);
    userJoin(username);
  };

  const userJoin = (username) => {
    var chatMessage = {
      senderName: username,
      status: "JOIN",
    };
    stompClient.send(`/app/message/${roomId}`, {}, JSON.stringify(chatMessage));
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
    console.log(err);
  };

  const handleMessage = (event) => {
    const { value } = event.target;
    setUserData({ ...userData, message: value });
  };
  const sendValue = () => {
    if (stompClient) {
      var chatMessage = {
        senderName: username,
        message: userData.message,
        status: "MESSAGE",
      };
      console.log(chatMessage);
      stompClient.send(
        `/app/message/${roomId}`,
        {},
        JSON.stringify(chatMessage)
      );
      setUserData({ ...userData, message: "" });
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
