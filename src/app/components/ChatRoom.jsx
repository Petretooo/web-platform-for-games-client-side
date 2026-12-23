import { useEffect, useRef, useState } from "react";
import { useStompConnection } from "../hooks/useStompConnection";
import "../css/components/chat.css";
import { WS_PATHS, chatMessageDestination, chatTopicDestination } from "../constants/websocket";
import { applyChatDiscussion } from "../utils/chatDiscussion";

/**
 * @param {{ username?: string, roomId?: string }} props
 */
const ChatRoom = ({ username, roomId }) => {
  const [publicChats, setPublicChats] = useState([]);
  const [draft, setDraft] = useState("");
  const scrollRef = useRef(null);

  const { send, subscribe, connected } = useStompConnection(WS_PATHS.CHAT, {
    onConnected: () => {
      subscribe(chatTopicDestination(roomId), handleBroadcast);
      joinChat();
    },
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [publicChats]);

  const joinChat = () => {
    send(chatMessageDestination(roomId), {
      senderName: username,
      status: "JOIN",
    });
  };

  const handleBroadcast = (payload) => {
    let discussion;
    try {
      discussion = JSON.parse(payload.body);
    } catch {
      return; // Rejected / malformed payload: keep the current history.
    }
    // JOIN replaces with the history snapshot, MESSAGE appends the delta,
    // LEAVE preserves the history (CHAT-03) — never overwrite history on a new message.
    setPublicChats((prev) => applyChatDiscussion(prev, discussion));
  };

  const sendMessage = () => {
    send(chatMessageDestination(roomId), {
      senderName: username,
      message: draft,
      status: "MESSAGE",
    });
    setDraft("");
  };

  return (
    <div className="container">
      {connected && username && (
        <div className="chat-box">
          <div className="chat-content">
            <div ref={scrollRef} className="scrollbar">
              <ul className="chat-messages">
                {publicChats.map((chat, index) => (
                  <li
                    className={`message ${chat.senderName === username && "self"}`}
                    // CHAT-04: stable server id as the key; fall back to the
                    // composite only for messages that arrived without one.
                    key={chat.id ?? `${chat.senderName}-${chat.date || ""}-${chat.message}-${index}`}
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
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <button type="button" className="send-button" onClick={sendMessage}>
              send
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatRoom;
