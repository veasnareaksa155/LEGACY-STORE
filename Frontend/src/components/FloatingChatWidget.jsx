import React, { useState, useEffect, useRef } from "react";
import { Input, Button, Popconfirm, notification } from "antd";
import {
  MessageOutlined,
  CloseOutlined,
  SendOutlined,
  CustomerServiceOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import {
  sendContactMessage,
  fetchUserContactThread,
  clearUserContactThread,
} from "../services/api";

const FloatingChatWidget = ({ currentUser = null }) => {
  const [open, setOpen] = useState(false);
  const [chatEmail, setChatEmail] = useState("");
  const [chatName, setChatName] = useState("");
  const [setupEmail, setSetupEmail] = useState("");
  const [setupName, setSetupName] = useState("");
  const [messages, setMessages] = useState([]);
  const [inputMsg, setInputMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [unreadAdminCount, setUnreadAdminCount] = useState(0);
  const lastSeenAdminCountRef = useRef(0);
  const bottomRef = useRef(null);

  // Sync identity from logged-in user or saved contact session
  useEffect(() => {
    const email =
      currentUser?.email || localStorage.getItem("legacy_contact_email") || "";
    const name =
      currentUser?.name || localStorage.getItem("legacy_contact_name") || "";
    setChatEmail(email ? email.trim().toLowerCase() : "");
    setChatName(name || "");
  }, [currentUser?.email, currentUser?.name]);

  // Poll live thread when email is known
  useEffect(() => {
    if (!chatEmail) return;
    let active = true;

    const load = async () => {
      const rows = await fetchUserContactThread(chatEmail);
      if (!active) return;
      setMessages(rows);
      const adminCount = rows.filter((m) => m.sender_role === "admin").length;
      if (open) {
        lastSeenAdminCountRef.current = adminCount;
        setUnreadAdminCount(0);
      } else if (adminCount > lastSeenAdminCountRef.current) {
        setUnreadAdminCount(adminCount - lastSeenAdminCountRef.current);
      }
    };

    load();
    const timer = setInterval(load, open ? 4000 : 12000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [chatEmail, open]);

  useEffect(() => {
    if (open && messages.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [open, messages.length]);

  const handleToggleOpen = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        const adminCount = messages.filter((m) => m.sender_role === "admin").length;
        lastSeenAdminCountRef.current = adminCount;
        setUnreadAdminCount(0);
      }
      return next;
    });
  };

  const handleStartChat = (e) => {
    e.preventDefault();
    const cleanEmail = setupEmail.trim().toLowerCase();
    const cleanName = setupName.trim();
    if (!cleanName || !cleanEmail) {
      notification.warning({
        message: "INFO REQUIRED",
        description: "Please enter your name and email to start chatting.",
        placement: "bottomRight",
      });
      return;
    }
    localStorage.setItem("legacy_contact_email", cleanEmail);
    localStorage.setItem("legacy_contact_name", cleanName);
    setChatEmail(cleanEmail);
    setChatName(cleanName);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputMsg.trim() || !chatEmail) return;
    setSending(true);
    try {
      const res = await sendContactMessage({
        name: chatName || "Client",
        email: chatEmail,
        topic: "live_chat",
        message: inputMsg.trim(),
      });
      if (res?.data) {
        setMessages((prev) => [...prev, res.data]);
      }
      setInputMsg("");
    } catch {
      notification.error({
        message: "MESSAGE FAILED",
        description: "Could not send message. Please try again.",
        placement: "bottomRight",
      });
    } finally {
      setSending(false);
    }
  };

  const userAvatar = currentUser?.avatar || currentUser?.avatar_url || null;
  const userInitial = String(chatName || currentUser?.name || "U")
    .trim()
    .charAt(0)
    .toUpperCase();

  const handleClearChat = async () => {
    if (!chatEmail) return;
    try {
      await clearUserContactThread(chatEmail);
      setMessages([]);
      lastSeenAdminCountRef.current = 0;
      setUnreadAdminCount(0);
      notification.success({
        message: "CHAT CLEARED",
        description: "Your chat history has been deleted.",
        placement: "bottomRight",
      });
    } catch {
      notification.error({
        message: "CLEAR FAILED",
        description: "Could not clear chat history.",
        placement: "bottomRight",
      });
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {/* Chat Popup Window */}
      {open && (
        <div className="w-[340px] sm:w-[375px] max-w-[calc(100vw-24px)] bg-white rounded-2xl border border-neutral-200 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.35)] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="bg-neutral-950 text-white px-4 py-3.5 flex items-center justify-between border-b border-neutral-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-neutral-900 border border-amber-400/40 text-amber-400 flex items-center justify-center shrink-0">
                <CustomerServiceOutlined className="text-sm" />
              </div>
              <div>
                <div className="text-xs font-serif font-extrabold uppercase tracking-wider leading-none">
                  LEGACY CONCIERGE
                </div>
                <div className="text-[10px] font-mono text-emerald-400 flex items-center gap-1 mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Direct Admin Support</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {chatEmail && messages.length > 0 && (
                <Popconfirm
                  title="Clear chat history?"
                  description="This will delete all messages in this chat."
                  onConfirm={handleClearChat}
                  okText="Clear"
                  okButtonProps={{ danger: true }}
                  cancelText="Cancel"
                >
                  <button
                    type="button"
                    aria-label="Clear chat"
                    title="Clear chat"
                    className="w-7 h-7 rounded-full bg-neutral-900 hover:bg-red-600/90 text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <DeleteOutlined className="text-xs" />
                  </button>
                </Popconfirm>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="w-7 h-7 rounded-full bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <CloseOutlined className="text-xs" />
              </button>
            </div>
          </div>

          {/* Body */}
          {!chatEmail ? (
            <form onSubmit={handleStartChat} className="p-4 space-y-3 bg-white">
              <p className="text-xs text-neutral-600 m-0 leading-relaxed">
                Start a direct conversation with our team. Enter your details below:
              </p>
              <Input
                placeholder="Your Name"
                value={setupName}
                onChange={(e) => setSetupName(e.target.value)}
                className="rounded-xl text-xs h-9"
              />
              <Input
                type="email"
                placeholder="Your Email"
                value={setupEmail}
                onChange={(e) => setSetupEmail(e.target.value)}
                className="rounded-xl text-xs h-9"
              />
              <Button
                type="primary"
                htmlType="submit"
                className="w-full !bg-neutral-950 hover:!bg-black text-white font-bold text-xs uppercase rounded-xl h-9 border-none"
              >
                Start Direct Chat
              </Button>
            </form>
          ) : (
            <>
              <div className="h-72 overflow-y-auto p-3.5 space-y-2.5 bg-neutral-50/70">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center px-4 text-neutral-400">
                    <MessageOutlined className="text-2xl mb-1.5" />
                    <p className="text-xs font-mono m-0">
                      Send a message below to chat directly with our Admin team.
                    </p>
                  </div>
                ) : (
                  messages.map((m) => {
                    const isAdmin = m.sender_role === "admin";
                    return (
                      <div
                        key={m.id}
                        className={`flex items-end gap-2 ${isAdmin ? "flex-row" : "flex-row-reverse"}`}
                      >
                        {isAdmin ? (
                          <div className="w-6 h-6 rounded-full bg-neutral-950 text-amber-400 border border-amber-400/40 flex items-center justify-center text-[9px] font-serif font-bold shrink-0 mb-0.5">
                            A
                          </div>
                        ) : userAvatar ? (
                          <img
                            src={userAvatar}
                            alt={chatName || "You"}
                            className="w-6 h-6 rounded-full object-cover border border-neutral-300 shrink-0 mb-0.5"
                          />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-neutral-200 text-neutral-800 flex items-center justify-center text-[9px] font-serif font-bold shrink-0 mb-0.5">
                            {userInitial}
                          </div>
                        )}
                        <div
                          className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                            isAdmin
                              ? "bg-white text-neutral-900 border border-neutral-200 rounded-bl-xs shadow-2xs"
                              : "bg-neutral-950 text-white rounded-br-xs"
                          }`}
                        >
                          <div className="text-[9px] font-mono font-bold uppercase opacity-60 mb-0.5">
                            {isAdmin ? "Admin" : chatName || "You"}
                          </div>
                          <div className="whitespace-pre-wrap break-words">{m.message}</div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              <form
                onSubmit={handleSend}
                className="p-3 bg-white border-t border-neutral-200 flex items-center gap-2"
              >
                <Input
                  placeholder="Type a message..."
                  value={inputMsg}
                  onChange={(e) => setInputMsg(e.target.value)}
                  className="rounded-xl text-xs h-9"
                />
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={sending}
                  icon={<SendOutlined />}
                  className="!bg-neutral-950 hover:!bg-black text-white rounded-xl h-9 px-3.5 border-none"
                />
              </form>
            </>
          )}
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={handleToggleOpen}
        aria-label="Chat with Admin"
        className="relative h-12 px-4 rounded-full bg-neutral-950 hover:bg-black text-white border border-amber-400/40 shadow-[0_12px_30px_-6px_rgba(0,0,0,0.45)] flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer"
      >
        {open ? (
          <CloseOutlined className="text-sm text-amber-400" />
        ) : (
          <MessageOutlined className="text-base text-amber-400" />
        )}
        <span className="text-xs font-mono font-bold uppercase tracking-wider">
          {open ? "Close" : "Chat"}
        </span>
        {!open && unreadAdminCount > 0 && (
          <span className="absolute -top-1.5 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-red-600 text-white text-[10px] font-mono font-black flex items-center justify-center shadow">
            {unreadAdminCount}
          </span>
        )}
      </button>
    </div>
  );
};

export default FloatingChatWidget;
