
"use client";

import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import {
    Send,
    Paperclip,
    MoreVertical,
    MessageCircle,
} from "lucide-react";
import { clientApi } from "@/app/lib/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function ChatBox({ conversation,
    currentUserRole, onNewMessage }) {
    const [messages, setMessages] = useState([]);
    const [messageText, setMessageText] = useState("");
    const [socket, setSocket] = useState(null);
    const [connected, setConnected] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    const bottomRef = useRef(null);

    const currentUser = (() => {
        try {
            return JSON.parse(localStorage.getItem("user") || "null");
        } catch {
            return null;
        }
    })();

    const currentUserId = currentUser?.id || currentUser?._id;

    const clientId =
        conversation.client?._id || conversation.client;

    const otherPerson =
        currentUserRole === "client"
            ? conversation.freelancer
            : conversation.client;

    const otherPersonName =
        otherPerson?.name ||
        otherPerson?.fullName ||
        `${otherPerson?.firstName || ""} ${otherPerson?.lastName || ""
            }`.trim() ||
        otherPerson?.email ||
        "Workora User";

    useEffect(() => {
        let activeSocket;

        const initializeChat = async () => {
            try {
                setError("");

                const result = await clientApi(
                    `/api/chat/${conversation._id}/messages`
                );

                setMessages(result.messages || []);

                const token = localStorage.getItem("token");

                activeSocket = io(API_URL, {
                    auth: { token },
                });

                setSocket(activeSocket);

                activeSocket.on("connect", () => {
                    setConnected(true);

                    activeSocket.emit(
                        "join_conversation",
                        { conversationId: conversation._id },
                        (result) => {
                            if (!result?.success) {
                                setError(result?.message || "Unable to join chat.");
                            }
                        }
                    );
                });

                activeSocket.on("connect_error", (err) => {
                    setConnected(false);
                    setError(err.message || "Connection failed.");
                });

                activeSocket.on("disconnect", () => {
                    setConnected(false);
                });

                activeSocket.on("new_message", (newMessage) => {
                    setMessages((previous) => {
                        if (previous.some((m) => m._id === newMessage._id)) {
                            return previous;
                        }

                        return [...previous, newMessage];
                    });

                    onNewMessage?.(conversation._id, newMessage);
                });
            } catch (err) {
                setError(err.message || "Unable to load messages.");
            }
        };

        initializeChat();

        return () => {
            if (activeSocket) activeSocket.disconnect();
        };
    }, [conversation._id]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = (e) => {
        e.preventDefault();

        const cleanText = messageText.trim();

        if (!cleanText || !socket || !connected || sending) return;

        setSending(true);
        setError("");

        socket.emit(
            "send_message",
            {
                conversationId: conversation._id,
                text: cleanText,
            },
            (result) => {
                setSending(false);

                if (!result?.success) {
                    setError(result?.message || "Message could not be sent.");
                    return;
                }

                setMessageText("");
            }
        );
    };

    return (
        <div className="flex h-full min-h-0 w-full flex-col bg-white">

            {/* Chat header */}
            <div className="flex shrink-0 items-center justify-between border-b border-[#EAE6DE] bg-white px-5 py-4 md:px-6">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#DCE9FA] font-bold text-[#2456A6]">
                        {otherPerson?.profileImage ? (
                            <img
                                src={otherPerson.profileImage}
                                alt={otherPersonName}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            otherPersonName.charAt(0).toUpperCase()
                        )}
                    </div>

                    <div className="min-w-0">
                        <h2 className="truncate font-bold text-[#243B59]">
                            {otherPersonName}
                        </h2>

                        <p className="flex items-center gap-1.5 text-xs text-[#718096]">
                            <span
                                className={`h-2 w-2 rounded-full ${connected ? "bg-green-500" : "bg-amber-500"
                                    }`}
                            />
                            {connected ? "Connected" : "Connecting..."}
                        </p>
                    </div>
                </div>

                <button className="rounded-lg p-2 text-[#64748B] hover:bg-[#F5F6F8]">
                    <MoreVertical size={20} />
                </button>
            </div>

            {/* Project information */}
            <div className="shrink-0 border-b border-[#EAE6DE] bg-[#F5F8FC] px-5 py-3">
                <p className="text-xs text-[#8792A3]">
                    Project conversation
                </p>
                <p className="text-sm font-semibold text-[#2456A6]">
                    {conversation.project?.projectTitle}
                </p>
            </div>

            {/* Message area */}
            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-[#FAFBFD] p-5 md:p-7">

                {messages.length === 0 && (
                    <div className="m-auto text-center">
                        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF1FC]">
                            <MessageCircle className="text-[#2456A6]" size={27} />
                        </div>

                        <h3 className="font-semibold text-[#243B59]">
                            Start a conversation
                        </h3>

                        <p className="mt-1 text-sm text-[#8792A3]">
                            Send your first message.
                        </p>
                    </div>
                )}

                {messages.map((message) => {
                    const senderId =
                        message.sender?._id || message.sender;

                    const isMine =
                        senderId?.toString() === currentUserId?.toString();

                    return (
                        <div
                            key={message._id}
                            className={`flex ${isMine ? "justify-end" : "justify-start"
                                }`}
                        >
                            <div
                                className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${isMine
                                    ? "rounded-br-sm bg-[#2456A6] text-white"
                                    : "rounded-bl-sm border border-[#E9EAF0] bg-white text-[#34445B]"
                                    }`}
                            >
                                <p className="whitespace-pre-wrap break-words text-sm leading-6">
                                    {message.message}
                                </p>

                                <p
                                    className={`mt-2 text-right text-[10px] ${isMine ? "text-blue-100" : "text-[#9AA3B0]"
                                        }`}
                                >
                                    {new Date(message.createdAt).toLocaleTimeString(
                                        [],
                                        { hour: "2-digit", minute: "2-digit" }
                                    )}
                                </p>
                            </div>
                        </div>
                    );
                })}

                <div ref={bottomRef} />
            </div>

            {/* Error message */}
            {error && (
                <p className="shrink-0 px-5 pb-2 text-sm text-red-600">
                    {error}
                </p>
            )}

            {/* Message input */}
            <form
                onSubmit={sendMessage}
                className="shrink-0 border-t border-[#EAE6DE] bg-white p-4 md:px-6 md:py-5"
            >
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        title="Attachments coming soon"
                        className="rounded-lg p-2 text-[#718096] hover:bg-[#F2F4F7]"
                    >
                        <Paperclip size={20} />
                    </button>

                    <input
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        placeholder="Type a message..."
                        maxLength={2000}
                        className="min-w-0 flex-1 rounded-xl border border-[#E4E8EF] bg-[#F7F8FA] px-4 py-3 text-sm outline-none focus:border-[#7EA5DC] focus:ring-2 focus:ring-[#DCE9FA]"
                    />

                    <button
                        type="submit"
                        disabled={!messageText.trim() || !connected || sending}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#2456A6] text-white transition hover:bg-[#1D478C] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Send size={19} />
                    </button>
                </div>
            </form>
        </div>
    );
}
