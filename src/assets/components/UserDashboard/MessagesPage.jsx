import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from "../../../context/AuthContext.jsx";
import { getConversations, getMessages, sendMessage } from "../../../services/chatApi.js";
import { supabase } from "../../../supabaseClient";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://nexus-backend.nexus-hub.workers.dev";
const REALTIME_WS_URL = import.meta.env.VITE_REALTIME_WS_URL ?? "ws://127.0.0.1:4001/ws";
const PAGE_SIZE = 10;
const DEFAULT_AVATAR =
  "https://ui-avatars.com/api/?name=N&background=1A2230&color=ffffff&size=128";

export default function MessagesPage() {
  const [message, setMessage] = useState("");
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [realtimeChannel, setRealtimeChannel] = useState(null);
  const [realtimeReady, setRealtimeReady] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const textareaRef = useRef(null);
  const chatScrollRef = useRef(null);
  const skipAutoScrollRef = useRef(false);
  const realtimeTokenRef = useRef(null);
  const websocketRef = useRef(null);
  const [messagePagination, setMessagePagination] = useState({ nextOffset: 0, hasMore: false });
  const [loadingOlder, setLoadingOlder] = useState(false);
  const { conversationId } = useParams();
  const { session } = useAuth();
  const navigate = useNavigate();

  // Fetch conversations and messages
  useEffect(() => {
    if (session?.access_token) {
      loadConversations();
    }
  }, [session?.access_token]); // Only run when access_token changes

  // Load messages when selected conversation changes
  useEffect(() => {
    if (selectedConversation?.id && session?.access_token) {
      setMessagePagination({ nextOffset: 0, hasMore: false });
      setLoadingOlder(false);
      loadMessages(selectedConversation.id, { offset: 0 });
    }
  }, [selectedConversation?.id, session?.access_token]);

  // (Re)subscribe once Supabase realtime auth is ready
  // useEffect(() => {
  //   if (selectedConversation?.id && session?.access_token && realtimeReady) {
  //     subscribeToRealtime(selectedConversation.id);
  //   }
  // }, [selectedConversation?.id, session?.access_token, realtimeReady]);

  // Handle initial load when conversationId is provided in URL
  useEffect(() => {
    if (conversationId && session?.access_token) {
      // Load conversations to make sure we have the specific one
      loadConversations();
    }
  }, [conversationId, session?.access_token]);

  // Auto-expand textarea height as user types
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "40px"; 
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [message]);

  // Keep chat view pinned to most recent message
  useEffect(() => {
    const container = chatScrollRef.current;
    if (!container) {
      return;
    }

    if (skipAutoScrollRef.current) {
      skipAutoScrollRef.current = false;
      return;
    }

    container.scrollTop = container.scrollHeight;
  }, [messages.length]);

  // Keep Supabase client authenticated so realtime can pass RLS checks
  useEffect(() => {
    let cancelled = false;

    const syncRealtimeAuth = async () => {
      if (!session?.access_token) {
        console.log("[MessagesPage] No session token; clearing Supabase auth");
        realtimeTokenRef.current = null;
        setRealtimeReady(false);
        try {
          await supabase.auth.signOut();
        } catch (signOutError) {
          console.warn("Failed to clear Supabase session", signOutError);
        }
        return;
      }

      if (realtimeTokenRef.current === session.access_token) {
        console.log("[MessagesPage] Supabase realtime already authenticated with current token");
        supabase.realtime.setAuth(session.access_token);
        setRealtimeReady(true);
        return;
      }

      setRealtimeReady(false);

      if (!session?.refresh_token) {
        console.log("[MessagesPage] Setting Supabase realtime auth without refresh token");
        supabase.realtime.setAuth(session.access_token);
        realtimeTokenRef.current = session.access_token;
        setRealtimeReady(true);
        return;
      }

      try {
        console.log("[MessagesPage] Syncing Supabase session for realtime");
        const { error } = await supabase.auth.setSession({
          access_token: session.access_token,
          refresh_token: session.refresh_token,
        });

        if (error) {
          console.error("Failed to sync Supabase session for realtime", error);
          return;
        }

        realtimeTokenRef.current = session.access_token;
        supabase.realtime.setAuth(session.access_token);
        if (!cancelled) {
          setRealtimeReady(true);
        }
      } catch (syncError) {
        console.error("Error syncing Supabase session for realtime", syncError);
        if (!cancelled) {
          setRealtimeReady(false);
        }
      }
    };

    syncRealtimeAuth();

    return () => {
      cancelled = true;
    };
  }, [session?.access_token, session?.refresh_token]);

  const loadConversations = async () => {
    try {
      setLoading(true);
      const data = await getConversations();
      setConversations(data.conversations || []);

      // If we have a conversationId in the URL, set it as selected
      if (conversationId) {
        const conv = data.conversations?.find(c => c.id === conversationId);
        if (conv) {
          setSelectedConversation(conv);
        }
      } else if (data.conversations && data.conversations.length > 0) {
        // Otherwise, select the first conversation
        setSelectedConversation(data.conversations[0]);
      }
    } catch (error) {
      console.error("Error loading conversations:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (convId, { appendOnly = false, appendOlder = false, offset, limit = PAGE_SIZE } = {}) => {
    try {
      const resolvedOffset = typeof offset === 'number'
        ? offset
        : appendOlder
          ? messagePagination.nextOffset
          : 0;

      const data = await getMessages(convId, { limit, offset: resolvedOffset });
      const nextMessages = data.messages || [];
      const nextOffset = resolvedOffset + nextMessages.length;

      if (appendOlder) {
        skipAutoScrollRef.current = true;
        setMessages((prev) => [...nextMessages, ...prev]);
      } else if (appendOnly) {
        skipAutoScrollRef.current = false;
        setMessages((prev) => {
          const existingIds = new Set(prev.map((msg) => msg.id));
          const merged = [...prev];
          nextMessages.forEach((incoming) => {
            if (!existingIds.has(incoming.id)) {
              merged.push(incoming);
            }
          });
          return merged;
        });
      } else {
        skipAutoScrollRef.current = false;
        setMessages(nextMessages);
      }

      if (!appendOnly) {
        setMessagePagination({
          nextOffset,
          hasMore: Boolean(data.has_more)
        });
      }
    } catch (error) {
      console.error("Error loading messages:", error);
    }
  };

  const handleLoadOlderMessages = async () => {
    if (!selectedConversation?.id || !messagePagination.hasMore || loadingOlder) {
      return;
    }

    try {
      setLoadingOlder(true);
      await loadMessages(selectedConversation.id, {
        appendOlder: true,
        offset: messagePagination.nextOffset
      });
    } catch (error) {
      console.error("Error loading older messages:", error);
    } finally {
      setLoadingOlder(false);
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim() || !selectedConversation?.id) return;

    try {
      console.log("Sending message:", message);
      const sentMessage = await sendMessage(selectedConversation.id, message);
      
      console.log("Message sent successfully:", sentMessage);
      
      // Add the new message to the messages array
      setMessages(prev => [...prev, {
        id: sentMessage?.message_id,
        conversation_id: selectedConversation.id,
        sender_id: session.user?.id || "current_user_id",
        content: sentMessage?.content,
        created_at: sentMessage?.sent_at,
        sender_avatar_url: sentMessage?.sender_avatar_url
      }]);
      
      setMessage(""); // Clear the input
    } catch (error) {
      console.error("Error sending message:", error);
      alert(`Error sending message: ${error.message}`);
    }
  };

  const handleComposerKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  // Subscribe to Supabase realtime broadcasts for the conversation
  // const subscribeToRealtime = (convId) => {
  //   if (!convId || !realtimeReady) {
  //     console.log("[MessagesPage] Skipping realtime subscription", {
  //       convId,
  //       realtimeReady
  //     });
  //     return;
  //   }

  //   if (realtimeChannel) {
  //     console.log("[MessagesPage] Cleaning up previous realtime channel before subscribing", {
  //       previousChannel: realtimeChannel.topic
  //     });
  //     supabase.removeChannel(realtimeChannel);
  //     setRealtimeChannel(null);
  //   }

  //   console.log("[MessagesPage] Subscribing to Supabase realtime channel", {
  //     channel: `conversation:${convId}`
  //   });

  //   const channel = supabase
  //     .channel(`conversation:${convId}`)
  //     .on(
  //       "postgres_changes",
  //       {
  //         event: "INSERT",
  //         schema: "public",
  //         table: "messages",
  //         filter: `conversation_id=eq.${convId}`,
  //       },
  //       (payload) => {
  //         console.log("Realtime payload received for conversation", convId, payload);
  //         const message = payload?.new;
  //         if (!message) {
  //           console.log("Realtime payload missing message:", payload);
  //           return;
  //         }

  //         setMessages((prev) => {
  //           const exists = prev.some((msg) => msg.id === message.id);
  //           if (!exists) {
  //             return [...prev, message];
  //           }
  //           return prev;
  //         });
  //       }
  //     );

  //   channel.subscribe((status) => {
  //     console.log(`Realtime channel status for ${convId}:`, status);
  //   });

  //   setRealtimeChannel(channel);
  // };

  // Clean up realtime subscriptions when component unmounts or conversation changes
  useEffect(() => {
    return () => {
      if (realtimeChannel) {
        console.log("[MessagesPage] Component unmount cleanup - removing realtime channel", {
          channel: realtimeChannel.topic
        });
        supabase.removeChannel(realtimeChannel);
      }
    };
  }, [realtimeChannel]);

  // Poll the messages endpoint every 5 seconds as a fallback for realtime
  useEffect(() => {
    if (!selectedConversation?.id || !session?.access_token) {
      setIsPolling(false);
      return;
    }

    setIsPolling(true);

    const intervalId = window.setInterval(() => {
      loadMessages(selectedConversation.id, { appendOnly: true });
    }, 5000);

    return () => {
      window.clearInterval(intervalId);
      setIsPolling(false);
    };
  }, [selectedConversation?.id, session?.access_token]);

  // Connect to the dedicated realtime microservice for push updates
  // useEffect(() => {
  //   if (!selectedConversation?.id || !session?.access_token) {
  //     if (websocketRef.current) {
  //       websocketRef.current.close();
  //       websocketRef.current = null;
  //     }
  //     return;
  //   }

  //   try {
  //     const wsUrl = new URL(REALTIME_WS_URL);
  //     wsUrl.searchParams.set('conversationId', selectedConversation.id);
  //     wsUrl.searchParams.set('token', session.access_token);

  //     const socket = new WebSocket(wsUrl.toString());

  //     socket.onopen = () => {
  //       console.log(`[MessagesPage] Microservice WebSocket connected for conversation ${selectedConversation.id}`);
  //     };

  //     socket.onmessage = (event) => {
  //       try {
  //         const payload = JSON.parse(event.data);
  //         if (payload?.type === 'new_message') {
  //           const incoming = payload.message || payload.data?.message;
  //           if (incoming) {
  //             setMessages((prev) => {
  //               const exists = prev.some((msg) => msg.id === incoming.id);
  //               if (exists) {
  //                 return prev;
  //               }
  //               return [...prev, incoming];
  //             });
  //           }
  //         }
  //       } catch (err) {
  //         console.error('[MessagesPage] Failed to parse websocket payload', err);
  //       }
  //     };

  //     socket.onerror = (err) => {
  //       console.error('[MessagesPage] WebSocket error', err);
  //     };

  //     socket.onclose = () => {
  //       console.log(`[MessagesPage] WebSocket closed for conversation ${selectedConversation.id}`);
  //     };

  //     websocketRef.current = socket;
  //   } catch (err) {
  //     console.error('[MessagesPage] Failed to initialize realtime socket', err);
  //   }

  //   return () => {
  //     if (websocketRef.current) {
  //       websocketRef.current.close();
  //       websocketRef.current = null;
  //     }
  //   };
  // }, [selectedConversation?.id, session?.access_token]);

  // Drop realtime connection if the user loses their session
  useEffect(() => {
    if (!session?.access_token && realtimeChannel) {
      console.log("[MessagesPage] Session lost; removing realtime channel");
      supabase.removeChannel(realtimeChannel);
      setRealtimeChannel(null);
      setRealtimeReady(false);
    }
    if (!session?.access_token && websocketRef.current) {
      websocketRef.current.close();
      websocketRef.current = null;
    }
  }, [session?.access_token, realtimeChannel]);

  const selectConversation = (conversation) => {
    setSelectedConversation(conversation);

    // Update URL to reflect the selected conversation
    navigate(`/messagepage/${conversation.id}`);
  };

  const userdashboard = () => {
    navigate('/userdashboard');
  };

  return (
    <section className="msgWrap">
      {/* Top bar */}
      <header className="msgTop">
        <h1>Messages</h1>

        <div className="searchBox">
          <input placeholder="Search" />
        </div>

        <div className="topProfile">{/* optional profile section */}</div>
      </header>

      {/* Three column layout */}
      <div className="msgGrid">
        {/* Left column - Conversation List */}
        <aside className="threadList">
          <button onClick={userdashboard} className="backBtn" aria-label="Back">
            <svg viewBox="0 0 24 24" width="16" height="16">
              <path
                d="M14.5 6.5L9 12l5.5 5.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div className="list">
            {loading ? (
              <div className="loading">Loading conversations...</div>
            ) : conversations.length > 0 ? (
              conversations.map((conv) => {
                const participant = conv.participants?.find(p => p.id !== session?.user?.id);
                const lastMessage = conv.last_message?.content || 'No messages yet';
                const lastMessageTime = conv.last_message?.created_at ? 
                  new Date(conv.last_message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 
                  '';
                
                return (
                  <button
                    key={conv.id}
                    className={`threadItem ${selectedConversation?.id === conv.id ? 'active' : ''}`}
                    onClick={() => selectConversation(conv)}
                  >
                    <img
                      className="avatar sm"
                      src={participant?.avatar_url || participant?.avatarUrl || DEFAULT_AVATAR}
                      alt={`${participant?.first_name || participant?.user_name || "User"} avatar`}
                    />
                    <span className="tiName">{participant?.first_name || participant?.user_name || 'Unknown User'}</span>
                    <span className="tiTime">{lastMessageTime}</span>
                  </button>
                );
              })
            ) : (
              <div className="no-conversations">No conversations yet</div>
            )}
          </div>
        </aside>

        {/* Middle column - Chat Messages */}
        <main className="chatPane">
          {selectedConversation ? (
            <>
              <div className="chatHead">
                {selectedConversation.participants?.find(p => p.id !== session?.user?.id)?.first_name || 
                 selectedConversation.participants?.find(p => p.id !== session?.user?.id)?.user_name || 
                 'Unknown User'}
              </div>

              <div className="chatScroll" ref={chatScrollRef}>
                {messagePagination.hasMore && (
                  <button
                    className="loadMoreBtn"
                    onClick={handleLoadOlderMessages}
                    disabled={loadingOlder}
                  >
                    {loadingOlder ? 'Loading…' : 'Show older messages'}
                  </button>
                )}
                {messages.length > 0 ? (
                  messages.map((msg, index) => {
                    const isCurrentUser = msg.sender_id === session?.user?.id;
                    const sender = selectedConversation.participants?.find(p => p.id === msg.sender_id);
                    
                    return (
                      <div key={msg.id || index} className={`msgRow ${isCurrentUser ? 'msg-right' : 'msg-left'}`}>
                        {!isCurrentUser && (
                          <img
                            className="avatar xs"
                            src={msg.sender_avatar_url || sender?.avatar_url || sender?.avatarUrl || DEFAULT_AVATAR}
                            alt={`${sender?.first_name || sender?.user_name || "User"} avatar`}
                          />
                        )}
                        <div className={`bubble ${isCurrentUser ? 'bubble-right' : 'bubble-left'}`} 
                             style={{background: isCurrentUser ? "#0C0E13" : "#000000"}}>
                          <div className="bHead">
                            <span className="bName">{isCurrentUser ? 'You' : (sender?.first_name || sender?.user_name || 'Unknown')}</span>
                            <span className="bTime">
                              {msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                            </span>
                          </div>
                          <div className="bText">{msg.content}</div>
                        </div>
                        {isCurrentUser && (
                          <img
                            className="avatar xs"
                            src={msg.sender_avatar_url || session?.user?.user_metadata?.avatar_url || DEFAULT_AVATAR}
                            alt="Your avatar"
                          />
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="no-messages">No messages yet. Start the conversation!</div>
                )}
              </div>

              {/* Composer */}
              <div className="composer">
                <textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={handleComposerKeyDown}
                  className="composeInput"
                  placeholder="Send message..."
                  rows={1}
                />
                <button 
                  className="sendBtn" 
                  onClick={handleSendMessage}
                  disabled={!message.trim()}
                >
                  Send
                </button>
              </div>
            </>
          ) : (
            <div className="no-conversation-selected">
              <p>Select a conversation to start chatting</p>
            </div>
          )}
        </main>

        {/* Right column - User Details */}
        <aside className="detailPane">
          <div className="detailTop">
            <img
              className="avatar xl"
              src={
                selectedConversation?.participants?.find(p => p.id !== session?.user?.id)?.avatar_url ||
                selectedConversation?.participants?.find(p => p.id !== session?.user?.id)?.avatarUrl ||
                DEFAULT_AVATAR
              }
              alt="Participant avatar"
            />
            <div className="detailTitle">
              {selectedConversation?.participants?.find(p => p.id !== session?.user?.id)?.first_name || 
               selectedConversation?.participants?.find(p => p.id !== session?.user?.id)?.user_name || 
               'User Details'}
            </div>
          </div>
          
          {/* Additional user details would go here */}
        </aside>
      </div>

      <style>{`
:root{
  --bg:#0b0d12;
  --panel:#0f141c;
  --panel2:#0d1219;
  --text:#eaf0ff;
  --muted:#aeb9d6;
  --border:#1a2230;
  --accent:#7c4dff;
  --accent-2:#5b39d9;
}

/* Reset */
*{box-sizing:border-box}

/* Page shell */
.msgWrap{
  background:#000000;
  color:var(--text);
  font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
  padding:20px 22px 22px;
  height:100vh;
  overflow:hidden;
}

/* Top bar */
.msgTop{
  display:grid;
  grid-template-columns:auto 1fr auto;
  align-items:center;
  gap:16px;
  margin-bottom:12px;
}
.msgTop h1{
  margin:0;
  font-size:28px;
  font-weight:900;
  letter-spacing:.2px;
  font-family: Poppins;
}
.searchBox{display:flex; justify-content:center}
.searchBox input{
  width: 1229px;
  max-width: 100%;
  height:36px;
  padding:0 16px;
  border-radius:999px;
  border:1px solid var(--border);
  background:#0C0E13;
  color:var(--text);
  outline:none;
  margin-left:-160px;
}

/* Grid layout aligned to screenshot */
.msgGrid{
  display:grid;
  grid-template-columns: 278px 1fr 300px;
  gap:22px;
  height: calc(100vh - 72px);
}

/* Left list */
.threadList{
  background:#0C0E13;
  border:1px solid var(--border);
  border-radius:22px;
  padding:12px 10px;
  display:flex;
  flex-direction:column;
  overflow:hidden;
}
.backBtn{
  width:38px; height:38px;
  border-radius:50%;
  border:1.4px solid var(--accent);
  color:var(--accent);
  background:transparent;
  display:grid; place-items:center;
  margin-left:4px;
  cursor:pointer
}
.list{
  margin-top:10px;
  padding:6px;
  border-radius:18px;
  background:#0C0E13;
  border:1px solid var(--border);
  overflow:auto;
  height:100%;
}

/* Thread row */
.threadItem{
  width:100%;
  display:grid;
  grid-template-columns: 34px 1fr auto;
  align-items:center;
  gap:12px;
  padding:12px 12px;
  border-radius:14px;
  border:1px solid var(--border);
  background:#0d1118;
  color:var(--text);
  cursor:pointer;
  text-align:left;
}
.threadItem + .threadItem{margin-top:8px}
.threadItem.active{
  background:#5d2deb;
  border-color:#3a26a6;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.08);
}
.tiName{font-weight:800; font-size:13px;font-family: Poppins;}
.tiTime{font-size:11px; color:#e2dfff;font-family: Poppins;}

/* Chat section */
.chatPane{
  background:#000000;
  border:1px solid var(--border);
  border-radius:22px;
  display:grid;
  grid-template-rows: auto 1fr auto;
  min-width:0;
  overflow:hidden;
}
.chatHead{
  padding:14px 16px;
  font-weight:800;
  border-bottom:1px solid var(--border);
  font-family: Poppins;
}

.chatScroll{
  padding:16px;
  overflow:auto;
  display:flex;
  flex-direction:column;
  gap:10px;
}
.msgRow{
  display:flex;
  align-items:flex-start;
  gap:10px;
  align-self: flex-start;
}
.msgRow.msg-right {
  align-self: flex-end;
  flex-direction: row-reverse;
}
.bubble{
  background:#000000;
  border:1px solid var(--border);
  border-radius:10px;
  padding:10px 12px;
  max-width: 70%;
  word-wrap: break-word;
}
.bubble-right {
  background:#0C0E13;
  border-color: #3a26a6;
}
.bHead{
  display:flex; align-items:center; gap:8px; margin-bottom:2px;
}
.bName{font-size:16px; font-weight:800;font-family: Poppins;}
.bTime{margin-left:auto; font-size:11px; color:var(--muted);font-family: Poppins;}
.bText{font-size:14px; color:#cfd7ea;font-family: Poppins;}

/* Composer auto-expand */
.composer{
  display:grid;
  grid-template-columns: 1fr auto;
  gap:10px;
  padding:12px;
  border-top:1px solid var(--border);
  background:#0C0E13;
  align-items:end;
}
.composeInput{
  border:1px solid var(--border);
  border-radius:12px;
  background:#0C0E13;
  color:var(--text);
  padding:10px 12px;
  outline:none;
  font-size:14px;
  resize:none;
  overflow:hidden;
  min-height:40px;
  max-height:240px;
}
.sendBtn{
  padding:0 16px;
  height:40px;
  border-radius:12px;
  border:1px solid #3d2fd8;
  background:linear-gradient(90deg,#6b26d9,#3f39e6);
  color:#fff;
  font-weight:800;
  font-family: Poppins;
}
.sendBtn:disabled{
  opacity: 0.5;
  cursor: not-allowed;
}

/* Right panel */
.detailPane{
  background:#0C0E13;
  border:1px solid var(--border);
  border-radius:22px;
  display:flex;
  flex-direction:column;
  overflow:hidden;
}
.detailTop{
  display:flex; align-items:center; gap:10px;
  padding:16px;
  border-bottom:1px solid var(--border);
  justify-content:center;
  flex-direction:column;
}
.detailTitle{font-size:16px; color:#dbe2f7;font-family: Poppins;}

/* Avatars */
.avatar{background:#d9d9d9; border-radius:50%;}
.avatar.xl{width:42px; height:42px;}
.avatar.sm{width:35px; height:35px;}
.avatar.xs{width:42px; height:42px;}

/* Additional styles */
.no-conversations, .no-messages, .no-conversation-selected {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: var(--muted);
  font-style: italic;
}

.loadMoreBtn {
  margin: 0 auto 12px auto;
  padding: 6px 14px;
  border-radius: 16px;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text);
  cursor: pointer;
  font-size: 13px;
}

.loadMoreBtn:disabled {
  opacity: 0.5;
  cursor: default;
}

/* Responsive */
@media (max-width: 900px){
  .msgGrid{grid-template-columns:1fr;}
  .detailPane{display:none;}
}
      `}</style>
    </section>
  );
}
