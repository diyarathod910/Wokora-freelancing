
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    BriefcaseBusiness,
    CalendarDays,
    Clock,
    IndianRupee,
    ArrowRight,
    RefreshCw,
    Send,
    CheckCircle2,
    AlertCircle,
} from "lucide-react";

import FreelancerNavbar from "../../components/FreelancerNavbar";
import { clientApi } from "../../lib/api";

export default function MyProjectsPage() {
    const [proposals, setProposals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchMyProjects();
    }, []);

    async function fetchMyProjects() {
        try {
            setLoading(true);
            setError("");

            const data = await clientApi("/api/proposals/my", {
                method: "GET",
            });

            setProposals(data.proposals || []);
        } catch (err) {
            console.error(err);
            setError(err.message || "Unable to load your projects.");
        } finally {
            setLoading(false);
        }
    }

    function formatDate(date) {
        if (!date) return "Not specified";

        const value = new Date(date);

        if (Number.isNaN(value.getTime())) return "Not specified";

        return value.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    }

    function formatMoney(amount) {
        return Number(amount || 0).toLocaleString("en-IN");
    }

    function statusStyle(status) {
        if (status === "accepted") {
            return "bg-[#EAF7ED] text-[#278344] border-[#B8E5C3]";
        }

        if (status === "rejected") {
            return "bg-red-50 text-red-600 border-red-200";
        }

        return "bg-[#FFF5E5] text-[#C58A27] border-[#F1D8A8]";
    }

    return (
        <main className="flex min-h-screen w-full flex-col bg-[#F8F7F2]">
            <FreelancerNavbar active="Projects" />

            <section className="mx-auto flex w-full max-w-[1250px] flex-col gap-7 px-[5%] py-9">

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-col gap-2">
                        <p className="text-[12px] font-bold uppercase tracking-[1.5px] text-[#294CE8]">
                            Freelancer Workspace
                        </p>

                        <h1 className="font-['Montserrat',sans-serif] text-[30px] font-extrabold text-[#19251F] sm:text-[38px]">
                            My Projects
                        </h1>

                        <p className="text-[14px] text-[#788079]">
                            Track your submitted proposals and project progress.
                        </p>
                    </div>

                    <button
                        onClick={fetchMyProjects}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-full border border-[#DEDED6] bg-white px-5 py-3 text-[12px] font-bold text-[#59635B] hover:border-[#294CE8] hover:text-[#294CE8]"
                    >
                        <RefreshCw
                            size={15}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>

                {/* Statistics */}
                <div className="flex flex-wrap gap-4">
                    {[
                        {
                            title: "Total Proposals",
                            value: proposals.length,
                            icon: Send,
                            style: "bg-[#EEF1FF] text-[#294CE8]",
                        },
                        {
                            title: "Pending",
                            value: proposals.filter(p => p.status === "pending").length,
                            icon: Clock,
                            style: "bg-[#FFF5E5] text-[#C58A27]",
                        },
                        {
                            title: "Accepted",
                            value: proposals.filter(p => p.status === "accepted").length,
                            icon: CheckCircle2,
                            style: "bg-[#EAF7ED] text-[#278344]",
                        },
                    ].map((item) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={item.title}
                                className="flex min-w-[190px] flex-1 items-center gap-4 rounded-[18px] border border-[#EAE9E1] bg-white p-5"
                            >
                                <div className={`flex aspect-square w-[45px] items-center justify-center rounded-xl ${item.style}`}>
                                    <Icon size={21} />
                                </div>

                                <div>
                                    <p className="text-[25px] font-extrabold text-[#19251F]">
                                        {item.value}
                                    </p>
                                    <p className="text-[12px] text-[#788079]">
                                        {item.title}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Project List */}
                <div className="flex flex-col gap-5">
                    <h2 className="text-[20px] font-extrabold text-[#19251F]">
                        Submitted Proposals
                    </h2>

                    {loading && (
                        <div className="flex items-center justify-center gap-3 rounded-[20px] border border-[#EAE9E1] bg-white py-14">
                            <RefreshCw className="animate-spin text-[#294CE8]" />
                            <p className="text-[13px] text-[#788079]">
                                Loading your projects...
                            </p>
                        </div>
                    )}

                    {!loading && error && (
                        <div className="flex flex-col items-center gap-3 rounded-[20px] border border-red-200 bg-white py-12">
                            <AlertCircle className="text-red-500" size={30} />
                            <p className="text-[14px] text-red-600">{error}</p>
                            <button
                                onClick={fetchMyProjects}
                                className="rounded-full bg-[#294CE8] px-5 py-3 text-[12px] font-bold text-white"
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {!loading && !error && proposals.length === 0 && (
                        <div className="flex flex-col items-center gap-3 rounded-[20px] border border-dashed border-[#DEDED6] bg-white py-14 text-center">
                            <BriefcaseBusiness size={36} className="text-[#294CE8]" />
                            <h3 className="text-[17px] font-extrabold text-[#19251F]">
                                No Submitted Proposals Yet
                            </h3>
                            <p className="text-[13px] text-[#788079]">
                                Projects you submit proposals for will appear here.
                            </p>
                            <Link
                                href="/project"
                                className="mt-2 rounded-full bg-[#294CE8] px-6 py-3 text-[12px] font-bold text-white"
                            >
                                Explore Projects
                            </Link>
                        </div>
                    )}

                    {!loading && !error && proposals.length > 0 && (
                        <div className="flex flex-col gap-4">
                            {proposals.map((proposal) => {
                                const project = proposal.project;

                                if (!project) return null;

                                const clientName =
                                    project.companyOrganization ||
                                    project.client?.companyName ||
                                    `${project.client?.firstName || ""} ${project.client?.lastName || ""}`.trim() ||
                                    "Client";

                                return (
                                    <div
                                        key={proposal._id}
                                        className="flex w-full flex-col gap-5 rounded-[20px] border border-[#EAE9E1] bg-white p-5 shadow-sm transition hover:border-[#294CE8]/40 hover:shadow-md sm:p-6"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-4">
                                            <div className="flex min-w-0 flex-col gap-2">
                                                <h3 className="text-[18px] font-extrabold text-[#19251F]">
                                                    {project.projectTitle}
                                                </h3>

                                                <p className="text-[12px] text-[#788079]">
                                                    Posted by {clientName}
                                                </p>
                                            </div>

                                            <span className={`rounded-full border px-3 py-1.5 text-[11px] font-bold capitalize ${statusStyle(proposal.status)}`}>
                                                {proposal.status || "pending"}
                                            </span>
                                        </div>

                                        <p className="line-clamp-2 text-[13px] leading-6 text-[#788079]">
                                            {project.projectDescription}
                                        </p>

                                        <div className="flex flex-wrap gap-3">
                                            <div className="flex min-w-[150px] flex-1 items-center gap-3 rounded-xl bg-[#F8F7F2] p-4">
                                                <IndianRupee size={19} className="text-[#294CE8]" />
                                                <div>
                                                    <p className="text-[10px] text-[#87918A]">Your Bid</p>
                                                    <p className="text-[14px] font-extrabold text-[#19251F]">
                                                        ₹{formatMoney(proposal.bidAmount)}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex min-w-[150px] flex-1 items-center gap-3 rounded-xl bg-[#F8F7F2] p-4">
                                                <Clock size={19} className="text-[#294CE8]" />
                                                <div>
                                                    <p className="text-[10px] text-[#87918A]">Delivery Time</p>
                                                    <p className="text-[14px] font-extrabold text-[#19251F]">
                                                        {proposal.deliveryTime} Days
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex min-w-[150px] flex-1 items-center gap-3 rounded-xl bg-[#F8F7F2] p-4">
                                                <CalendarDays size={19} className="text-[#294CE8]" />
                                                <div>
                                                    <p className="text-[10px] text-[#87918A]">Submitted On</p>
                                                    <p className="text-[14px] font-extrabold text-[#19251F]">
                                                        {formatDate(proposal.createdAt)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex justify-end border-t border-[#EAE9E1] pt-4">
                                            <Link
                                                href={`/freelancer/projects/${proposal._id}`}
                                                className="flex items-center gap-2 rounded-xl bg-[#294CE8] px-5 py-3 text-[12px] font-bold text-white hover:bg-[#1D3AC4]"
                                            >
                                                View Details
                                                <ArrowRight size={16} />
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
}
