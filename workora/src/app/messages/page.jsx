
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    Search,
    MessageCircle,
    ArrowLeft,
} from "lucide-react";

import { clientApi } from "@/app/lib/api";
import ChatBox from "@/app/components/chat/ChatBox";
import ClientNavbar from "@/app/components/ClientNavbar";

export default function MessagesPage() {
    const router = useRouter();


    const [conversations, setConversations] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    useEffect(() => {
        const fetchConversations = async () => {
            try {
                setLoading(true);
                setError("");

                const result = await clientApi("/api/chat/my");
                const list = result.conversations || [];

                setConversations(list);

                // Read conversation ID directly from the URL
                const conversationId = new URLSearchParams(
                    window.location.search
                ).get("conversation");

                if (conversationId) {
                    const selected = list.find(
                        (item) => item._id === conversationId
                    );

                    setSelectedConversation(selected || null);
                }
            } catch (err) {
                setError(err.message || "Unable to load conversations.");
            } finally {
                setLoading(false);
            }
        };

        fetchConversations();
    }, []);

    const handleNewMessage = (conversationId, message) => {
        setConversations((previous) =>
            previous.map((conversation) =>
                conversation._id === conversationId
                    ? {
                        ...conversation,
                        lastMessage: message.text,
                        lastMessageAt: message.createdAt,
                    }
                    : conversation
            )
        );
    };

    const getOtherPerson = (conversation) => {
        let user = null;

        try {
            user = JSON.parse(localStorage.getItem("user") || "null");
        } catch { }

        const currentUserId = user?.id || user?._id;
        const clientId =
            conversation.client?._id || conversation.client;

        return clientId?.toString() === currentUserId?.toString()
            ? conversation.freelancer
            : conversation.client;
    };

    const getPersonName = (conversation) => {
        const person = getOtherPerson(conversation);

        return (
            `${person?.firstName || ""} ${person?.lastName || ""}`.trim() ||
            "Workora User"
        );
    };

    const filteredConversations = conversations.filter((conversation) => {
        const name = getPersonName(conversation).toLowerCase();
        const project =
            conversation.project?.projectTitle?.toLowerCase() || "";

        return (
            name.includes(search.toLowerCase()) ||
            project.includes(search.toLowerCase())
        );
    });

    const openConversation = (conversation) => {
        setSelectedConversation(conversation);

        router.replace(
            `/messages?conversation=${conversation._id}`,
            { scroll: false }
        );
    };

    return (
        <div className="min-h-screen bg-[#F8F5EF] pt-4">

            {/* Existing client navbar */}
            <ClientNavbar />

            {/* Messages content */}
            <div className="mx-auto w-full max-w-[1500px] px-4 py-5 md:px-8">

                <div className="flex h-[calc(100vh-145px)] min-h-[550px] overflow-hidden rounded-2xl border border-[#E7E2D9] bg-white shadow-sm">

                    {/* Conversation sidebar */}
                    <aside
                        className={`w-full shrink-0 border-r border-[#EAE6DE] bg-white md:w-[350px] ${selectedConversation ? "hidden md:block" : "block"
                            }`}
                    >
                        <div className="border-b border-[#EAE6DE] p-5">
                            <h1 className="mb-4 text-2xl font-bold text-[#243B59]">
                                Messages
                            </h1>

                            <div className="flex items-center gap-3 rounded-xl border border-[#E7EAF0] bg-[#F8F9FB] px-4 py-3">
                                <Search size={18} className="text-[#8792A3]" />

                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search conversations..."
                                    className="w-full bg-transparent text-sm outline-none placeholder:text-[#9AA3B0]"
                                />
                            </div>
                        </div>

                        <div className="h-[calc(100%-105px)] overflow-y-auto">

                            {loading ? (
                                <p className="p-5 text-sm text-[#8792A3]">
                                    Loading conversations...
                                </p>
                            ) : error ? (
                                <p className="p-5 text-sm text-red-500">
                                    {error}
                                </p>
                            ) : filteredConversations.length === 0 ? (
                                <div className="px-5 py-12 text-center">
                                    <MessageCircle
                                        size={35}
                                        className="mx-auto mb-3 text-[#AAB5C4]"
                                    />
                                    <p className="font-semibold text-[#243B59]">
                                        No conversations yet
                                    </p>
                                    <p className="mt-1 text-sm text-[#8792A3]">
                                        Your project conversations will appear here.
                                    </p>
                                </div>
                            ) : (
                                filteredConversations.map((conversation) => {
                                    const person = getOtherPerson(conversation);
                                    const personName = getPersonName(conversation);

                                    const active =
                                        selectedConversation?._id === conversation._id;

                                    return (
                                        <button
                                            key={conversation._id}
                                            onClick={() => openConversation(conversation)}
                                            className={`flex w-full items-center gap-3 border-b border-[#F0EEE9] p-4 text-left transition hover:bg-[#F5F8FC] ${active ? "bg-[#EAF1FC]" : ""
                                                }`}
                                        >
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#DCE9FA] font-bold text-[#2456A6]">
                                                {person?.profileImage ? (
                                                    <img
                                                        src={person.profileImage}
                                                        alt={personName}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    personName.charAt(0).toUpperCase()
                                                )}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <h3 className="truncate font-semibold text-[#243B59]">
                                                    {personName}
                                                </h3>

                                                <p className="mt-1 truncate text-xs text-[#8792A3]">
                                                    {conversation.lastMessage ||
                                                        "Start a conversation"}
                                                </p>

                                                <p className="mt-1 truncate text-[11px] text-[#2456A6]">
                                                    {conversation.project?.projectTitle}
                                                </p>
                                            </div>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    </aside>

                    {/* Chat area */}
                    <main
                        className={`min-w-0 flex-1 ${selectedConversation ? "block" : "hidden md:flex"
                            }`}
                    >
                        {selectedConversation ? (
                            <div className="relative h-full w-full">

                                <button
                                    onClick={() => {
                                        setSelectedConversation(null);
                                        router.replace("/messages", { scroll: false });
                                    }}
                                    className="absolute left-3 top-3 z-10 flex items-center gap-1 rounded-lg bg-white px-3 py-2 text-sm text-[#2456A6] shadow-sm md:hidden"
                                >
                                    <ArrowLeft size={17} />
                                    Back
                                </button>

                                <ChatBox
                                    conversation={selectedConversation}
                                    currentUserRole="client"
                                    onNewMessage={handleNewMessage}
                                />
                            </div>
                        ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center bg-[#FAFBFD] px-5 text-center">
                                <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-[#EAF1FC]">
                                    <MessageCircle
                                        size={35}
                                        className="text-[#2456A6]"
                                    />
                                </div>

                                <h2 className="text-xl font-bold text-[#243B59]">
                                    Your Messages
                                </h2>

                                <p className="mt-2 max-w-sm text-sm text-[#8792A3]">
                                    Select a conversation to chat with your client or freelancer.
                                </p>
                            </div>
                        )}
                    </main>

                </div>
            </div>
        </div>
    );
}
