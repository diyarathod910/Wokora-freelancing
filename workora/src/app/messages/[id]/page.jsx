
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import ClientNavbar from "../../components/ClientNavbar";
import FreelancerNavbar from "../../components/FreelancerNavbar";
import ChatBox from "../../components/chat/ChatBox";
import { clientApi } from "../../lib/api";
import { getActiveAuthRole, getAuthSession } from "../../lib/auth";

export default function SingleChatPage() {
    const router = useRouter();

    const [conversation, setConversation] = useState(null);
    const [userRole, setUserRole] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadChat() {
            try {
                setLoading(true);
                setError("");

                // Get project ID from URL
                const pathParts = window.location.pathname
                    .split("/")
                    .filter(Boolean);

                const projectId = pathParts[pathParts.length - 1];

                const requestedRole = new URLSearchParams(
                    window.location.search
                ).get("role");
                const role =
                    requestedRole === "client" || requestedRole === "freelancer"
                        ? requestedRole
                        : getActiveAuthRole();
                const user = getAuthSession(role).user;

                if (!user) {
                    router.push("/login");
                    return;
                }

                setUserRole(user.role);

                // Create or retrieve conversation using project ID
                const result = await clientApi(
                    `/api/chat/project/${projectId}`,
                    {},
                    user.role
                );

                if (!result.conversation) {
                    throw new Error("Conversation could not be loaded.");
                }

                setConversation(result.conversation);

            } catch (err) {
                console.error("Chat loading error:", err);

                setError(
                    err.message || "Unable to open conversation."
                );
            } finally {
                setLoading(false);
            }
        }

        loadChat();
    }, [router]);

    return (
        <main className="min-h-screen bg-[#F8F7F3]">

            {userRole === "freelancer" ? (
                <FreelancerNavbar active="Messages" />
            ) : (
                <ClientNavbar active="Messages" />
            )}

            <div className="mx-auto w-[95%] max-w-7xl py-8">

                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-[#172B4D]">
                            Messages
                        </h1>

                        <p className="mt-2 text-sm text-gray-500">
                            Chat with your project partner.
                        </p>
                    </div>

                    <button
                        onClick={() =>
                            router.push(
                                userRole === "freelancer"
                                    ? "/freelancer/messages"
                                    : "/messages"
                            )
                        }
                        className="rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-100"
                    >
                        Back to Messages
                    </button>
                </div>

                {loading ? (
                    <div className="flex min-h-[400px] items-center justify-center rounded-2xl bg-white shadow-sm">
                        <p className="text-gray-500">
                            Loading conversation...
                        </p>
                    </div>
                ) : error ? (
                    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl bg-white p-8 text-center shadow-sm">
                        <h2 className="text-xl font-bold text-red-600">
                            Unable to open chat
                        </h2>

                        <p className="mt-3 text-gray-500">
                            {error}
                        </p>

                        <button
                            onClick={() =>
                                router.push(
                                    userRole === "freelancer"
                                        ? "/freelancer/messages"
                                        : "/messages"
                                )
                            }
                            className="mt-6 rounded-xl bg-[#2456A6] px-6 py-3 font-semibold text-white hover:bg-[#1D478C]"
                        >
                            View All Messages
                        </button>
                    </div>
                ) : conversation ? (
                    <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
                        <ChatBox
                            conversation={conversation}
                            currentUserRole={userRole}
                        />
                    </div>
                ) : null}

            </div>
        </main>
    );
}
