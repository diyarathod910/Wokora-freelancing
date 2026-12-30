
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    BriefcaseBusiness,
    FolderKanban,
    MessageCircle,
    Plus,
    UserRound,
} from "lucide-react";

import ClientNavbar from "../../components/ClientNavbar";
import { clientApi } from "../../lib/api";

export default function ClientDashboard() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadProfile() {
            try {
                const data = await clientApi("/api/client/profile");
                setProfile(data.profile);
            } catch (error) {
                console.error(error.message);
            } finally {
                setLoading(false);
            }
        }

        loadProfile();
    }, []);

    const fullName = profile
        ? `${profile.firstName} ${profile.lastName}`.trim()
        : "";

    return (
        <main className="flex min-h-screen w-full flex-col bg-[#F8F7F2]">

            <ClientNavbar active="Dashboard" />

            <section className="flex w-full flex-col gap-8 px-[5%] py-[4%] lg:px-[8%]">

                {/* Welcome Section */}
                <div className="flex w-full flex-wrap items-center justify-between gap-5">

                    <div className="flex flex-col gap-2">
                        <p className="text-[13px] font-bold uppercase tracking-[2px] text-[#294CE8]">
                            CLIENT WORKSPACE
                        </p>

                        <h1 className="font-['Montserrat',sans-serif] text-[30px] font-extrabold tracking-[-1px] text-[#19251F] sm:text-[42px]">
                            Welcome back{profile ? `, ${profile.firstName}` : ""}!
                        </h1>

                        <p className="text-[14px] text-[#788079] sm:text-[16px]">
                            Manage your projects and find the right talent.
                        </p>
                    </div>

                    <Link
                        href="/client/projects/new"
                        className="flex items-center gap-2 rounded-full bg-[#294CE8] px-6 py-4 text-[14px] font-bold text-white transition hover:bg-[#1D3AC4]"
                    >
                        <Plus size={19} />
                        Post a project
                    </Link>
                </div>

                {/* Profile Banner */}
                <div className="flex w-full flex-wrap items-center gap-5 rounded-[25px] bg-[#19251F] p-6 text-white sm:p-8">

                    {/* Dummy Profile Picture */}
                    <div className="flex w-[180px] aspect-square items-center justify-center overflow-hidden rounded-full border-[6px] border-[#EEF1FF] bg-[#E8EAFE]">
                        <img
                            src="https://img.magnific.com/premium-vector/user-profile-icon-flat-style-member-avatar-vector-illustration-isolated-background-human-permission-sign-business-concept_157943-15752.jpg?semt=ais_hybrid&w=740&q=80"
                            alt="Client profile"
                            className="w-full aspect-square rounded-full object-cover"
                        />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <h2 className="font-['Montserrat',sans-serif] text-[23px] font-extrabold sm:text-[29px]">
                            {loading ? "Loading profile..." : fullName || "Complete your profile"}
                        </h2>

                        <p className="text-[14px] text-white/65">
                            {profile?.email || "Your account information"}
                        </p>

                        <div className="flex flex-wrap gap-2">
                            <span className="rounded-full bg-[#A8E36C] px-3 py-1 text-[11px] font-bold text-[#19251F]">
                                CLIENT ACCOUNT
                            </span>

                            {profile?.companyName && (
                                <span className="text-[12px] text-white/70">
                                    {profile.companyName}
                                </span>
                            )}
                        </div>
                    </div>

                    <Link
                        href="/client/profile"
                        className="flex items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-[13px] font-bold transition hover:bg-white hover:text-[#19251F]"
                    >
                        <UserRound size={17} />
                        View profile
                        <ArrowRight size={16} />
                    </Link>
                </div>

                {/* Dashboard Cards */}
                <div className="flex w-full flex-col gap-5">

                    <div className="flex flex-col gap-2">
                        <h2 className="font-['Montserrat',sans-serif] text-[23px] font-extrabold text-[#19251F] sm:text-[29px]">
                            Your workspace
                        </h2>

                        <p className="text-[14px] text-[#788079]">
                            Everything you need to manage your work.
                        </p>
                    </div>

                    <div className="flex w-full flex-wrap justify-between gap-y-5">

                        <Link
                            href="/client/projects/new"
                            className="group flex w-full flex-col gap-5 rounded-[22px] border border-[#EAE9E1] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:w-[48%] lg:w-[31.5%]"
                        >
                            <div className="flex aspect-square w-[55px] items-center justify-center rounded-2xl bg-[#EEF1FF] text-[#294CE8]">
                                <Plus size={28} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <h3 className="font-['Montserrat',sans-serif] text-[20px] font-extrabold text-[#19251F]">
                                    Post a Project
                                </h3>

                                <p className="text-[14px] leading-[1.8] text-[#788079]">
                                    Share your requirements and find professionals for your next project.
                                </p>
                            </div>

                            <span className="flex items-center gap-2 text-[13px] font-bold text-[#294CE8]">
                                Get started <ArrowRight size={16} />
                            </span>
                        </Link>

                        <Link
                            href="/client/projects"
                            className="group flex w-full flex-col gap-5 rounded-[22px] border border-[#EAE9E1] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:w-[48%] lg:w-[31.5%]"
                        >
                            <div className="flex aspect-square w-[55px] items-center justify-center rounded-2xl bg-[#E9F6E9] text-[#45965A]">
                                <FolderKanban size={27} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <h3 className="font-['Montserrat',sans-serif] text-[20px] font-extrabold text-[#19251F]">
                                    My Projects
                                </h3>

                                <p className="text-[14px] leading-[1.8] text-[#788079]">
                                    Manage your posted projects, hired freelancers, and progress.
                                </p>
                            </div>

                            <span className="flex items-center gap-2 text-[13px] font-bold text-[#294CE8]">
                                View projects <ArrowRight size={16} />
                            </span>
                        </Link>

                        <Link
                            href="/client/messages"
                            className="group flex w-full flex-col gap-5 rounded-[22px] border border-[#EAE9E1] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:w-[48%] lg:w-[31.5%]"
                        >
                            <div className="flex aspect-square w-[55px] items-center justify-center rounded-2xl bg-[#FFF2D7] text-[#D99A27]">
                                <MessageCircle size={27} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <h3 className="font-['Montserrat',sans-serif] text-[20px] font-extrabold text-[#19251F]">
                                    Messages
                                </h3>

                                <p className="text-[14px] leading-[1.8] text-[#788079]">
                                    Communicate with freelancers and discuss your projects.
                                </p>
                            </div>

                            <span className="flex items-center gap-2 text-[13px] font-bold text-[#294CE8]">
                                Open messages <ArrowRight size={16} />
                            </span>
                        </Link>

                    </div>
                </div>

                {/* Complete Profile Reminder */}
                <div className="flex w-full flex-wrap items-center justify-between gap-5 rounded-[22px] border border-[#DCE9CC] bg-[#EDF8E4] p-6 sm:p-8">

                    <div className="flex flex-1 flex-col gap-2">
                        <h3 className="font-['Montserrat',sans-serif] text-[19px] font-extrabold text-[#19251F] sm:text-[23px]">
                            Make your profile stand out!
                        </h3>

                        <p className="text-[14px] leading-[1.8] text-[#66716B]">
                            Add your company details, industry, and project budget to help freelancers understand your requirements.
                        </p>
                    </div>

                    <Link
                        href="/client/profile"
                        className="flex shrink-0 items-center gap-2 rounded-full bg-[#A8E36C] px-6 py-3 text-[13px] font-bold text-[#19251F] hover:bg-[#96D456]"
                    >
                        Complete profile <ArrowRight size={17} />
                    </Link>

                </div>

            </section>
        </main>
    );
}
