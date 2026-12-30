
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
    Wallet,
    BriefcaseBusiness,
    Send,
    CheckCircle2,
    Search,
    ArrowRight,
    Clock,
    TrendingUp,
    Sparkles,
    UserRound,
    CalendarDays,
    IndianRupee,
    RefreshCw,
} from "lucide-react";

import FreelancerNavbar from "../../components/FreelancerNavbar";
import { clientApi } from "../../lib/api";

export default function FreelancerDashboard() {
    const [user, setUser] = useState(null);
    const [projects, setProjects] = useState([]);
    const [loadingProjects, setLoadingProjects] = useState(true);
    const [projectError, setProjectError] = useState("");
    const [myProjects, setMyProjects] = useState([]);

    const [stats, setStats] = useState({
        totalEarnings: 0,
        activeProjects: 0,
        pendingProposals: 0,
        completedProjects: 0,
    });

    const [loadingStats, setLoadingStats] = useState(true);

    useEffect(() => {
        const savedUser = localStorage.getItem("user");

        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (error) {
                console.error("Unable to read user information:", error);
            }
        }

        fetchProjects();
        fetchOverviewStats();
    }, []);

    async function fetchOverviewStats() {
        try {
            setLoadingStats(true);

            const data = await clientApi(
                "/api/projects/freelancer/overview-stats",
                {
                    method: "GET",
                }
            );

            setStats(data.stats || {
                totalEarnings: 0,
                activeProjects: 0,
                pendingProposals: 0,
                completedProjects: 0,
            });

        } catch (error) {
            console.error("Overview stats error:", error);
        } finally {
            setLoadingStats(false);
        }
    }

    async function fetchProjects() {
        setLoadingProjects(true);
        setProjectError("");

        try {
            const data = await clientApi("/api/projects", {
                method: "GET",
            });

            const projectList = Array.isArray(data)
                ? data
                : data.projects || data.data || [];

            setProjects(projectList);
        } catch (error) {
            console.error("Unable to fetch projects:", error);
            setProjectError(
                error.message || "Unable to load projects. Please try again."
            );
        } finally {
            setLoadingProjects(false);
        }
    }


    const firstName =
        user?.firstName ||
        user?.name?.split(" ")[0] ||
        "Freelancer";

    const totalEarnings = myProjects
        .filter((project) => project.paymentStatus === "paid")
        .reduce(
            (total, project) =>
                total + (Number(project.payment?.amount) || 0),
            0
        );

    const activeProjects = myProjects.filter(
        (project) => project.status === "in-progress"
    ).length;

    const completedProjects = myProjects.filter(
        (project) => project.status === "completed"
    ).length;

    const pendingProposals = myProjects.reduce(
        (total, project) => {
            const proposals = project.proposals || [];

            return total + proposals.filter(
                (proposal) =>
                    proposal.status === "pending"
            ).length;
        },
        0
    );

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
        }).format(amount);

    const statistics = [
        {
            title: "Total Earnings",
            value: loadingStats ? "..." : formatCurrency(stats.totalEarnings),
            description: "Your total earnings",
            icon: Wallet,
        },
        {
            title: "Active Projects",
            value: loadingStats ? "..." : stats.activeProjects,
            description: "Projects you're working on",
            icon: BriefcaseBusiness,
        },
        {
            title: "Pending Proposals",
            value: loadingStats ? "..." : stats.pendingProposals,
            description: "Waiting for client response",
            icon: Send,
        },
        {
            title: "Completed Projects",
            value: loadingStats ? "..." : stats.completedProjects,
            description: "Projects successfully completed",
            icon: CheckCircle2,
        },
    ];

    function formatDate(date) {
        if (!date) return "Not specified";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not specified";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    }

    function formatBudget(amount) {
        return Number(amount || 0).toLocaleString("en-IN");
    }

    function getClientName(project) {
        return (
            project.companyOrganization ||
            project.client?.companyName ||
            project.client?.firstName ||
            project.postedBy?.firstName ||
            project.clientName ||
            "Client"
        );
    }

    function getClientInitial(project) {
        return getClientName(project).charAt(0).toUpperCase();
    }

    return (
        <main className="flex min-h-screen w-full flex-col bg-[#F8F7F2]">

            <FreelancerNavbar active="Dashboard" />

            <section className="mx-auto flex w-full max-w-[1300px] flex-col gap-8 px-[5%] py-8 sm:py-10 lg:px-[4%]">

                {/* Welcome Section */}
                <div className="flex w-full flex-wrap items-center justify-between gap-6">
                    <div className="flex flex-col gap-2">
                        <p className="text-[13px] font-bold uppercase tracking-[1.5px] text-[#294CE8]">
                            Freelancer Workspace
                        </p>

                        <h1 className="font-['Montserrat',sans-serif] text-[29px] font-extrabold tracking-[-1px] text-[#19251F] sm:text-[40px]">
                            Welcome back, {firstName}!
                        </h1>

                        <p className="text-[14px] leading-7 text-[#788079] sm:text-[16px]">
                            Manage your projects, track your progress, and find your next opportunity.
                        </p>
                    </div>

                    <Link
                        href="/freelancer/projects"
                        className="flex items-center gap-2 rounded-full bg-[#294CE8] px-6 py-3.5 text-[13px] font-bold text-white transition hover:bg-[#1D3AC4]"
                    >
                        <Search size={18} />
                        Find Projects
                    </Link>
                </div>

                {/* Welcome Banner */}
                <div className="relative flex w-full flex-wrap items-center justify-between gap-6 overflow-hidden rounded-[25px] bg-[#19251F] p-6 text-white sm:p-9">
                    <div className="pointer-events-none absolute -right-[5%] -top-[65%] aspect-square w-[38%] rounded-full bg-[#294CE8] opacity-40" />

                    <div className="relative z-10 flex max-w-[650px] flex-col gap-3">
                        <div className="flex items-center gap-2 text-[#A8E36C]">
                            <Sparkles size={19} />
                            <span className="text-[12px] font-bold uppercase tracking-[1.5px]">
                                Your next opportunity awaits
                            </span>
                        </div>

                        <h2 className="font-['Montserrat',sans-serif] text-[23px] font-extrabold leading-tight sm:text-[30px]">
                            Turn your skills into meaningful work.
                        </h2>

                        <p className="text-[13px] leading-7 text-white/65 sm:text-[15px]">
                            Explore exciting projects, connect with clients, and grow your freelance career with Workora.
                        </p>

                        <Link
                            href="/freelancer/projects"
                            className="mt-2 flex w-fit items-center gap-2 rounded-full bg-[#A8E36C] px-6 py-3 text-[13px] font-extrabold text-[#19251F] transition hover:bg-[#B9F080]"
                        >
                            Explore Opportunities
                            <ArrowRight size={17} />
                        </Link>
                    </div>

                    <div className="relative z-10 hidden aspect-square w-[125px] items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#A8E36C] sm:flex">
                        <TrendingUp size={65} />
                    </div>
                </div>

                {/* Statistics */}
                <div className="flex w-full flex-col gap-5">
                    <div className="flex flex-col gap-1">
                        <h2 className="font-['Montserrat',sans-serif] text-[21px] font-extrabold text-[#19251F] sm:text-[24px]">
                            Your Overview
                        </h2>

                        <p className="text-[13px] text-[#788079]">
                            A quick look at your freelance activity.
                        </p>
                    </div>

                    <div className="flex w-full flex-wrap gap-5">
                        {statistics.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.title}
                                    className={`flex min-w-[220px] flex-1 flex-col gap-5 rounded-[20px] border border-[#EAE9E1] p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${item.cardStyle}`}
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <div className={`flex aspect-square w-[48px] items-center justify-center rounded-xl ${item.iconStyle}`}>
                                            <Icon size={23} />
                                        </div>

                                        <span className="rounded-full bg-white/80 px-3 py-1 text-[10px] font-bold text-[#87918A]">
                                            Overview
                                        </span>
                                    </div>

                                    <div className="flex flex-col gap-1">
                                        <h3 className="text-[27px] font-extrabold text-[#19251F]">
                                            {loadingStats ? "..." : item.value}
                                        </h3>

                                        <p className="text-[14px] font-bold text-[#59635B]">
                                            {item.title}
                                        </p>

                                        <p className="text-[12px] text-[#9AA09A]">
                                            {item.description}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Projects Section */}
                <div className="flex w-full flex-col gap-6">

                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-col gap-1">
                            <h2 className="font-['Montserrat',sans-serif] text-[21px] font-extrabold text-[#19251F] sm:text-[24px]">
                                Top Projects
                            </h2>

                            <p className="text-[13px] text-[#788079]">
                                Projects posted by clients. Find your next opportunity.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <button
                                type="button"
                                onClick={fetchProjects}
                                disabled={loadingProjects}
                                className="flex items-center gap-2 rounded-full border border-[#DEDED6] bg-white px-4 py-3 text-[12px] font-bold text-[#59635B] transition hover:border-[#294CE8] hover:text-[#294CE8] disabled:opacity-50"
                            >
                                <RefreshCw
                                    size={15}
                                    className={loadingProjects ? "animate-spin" : ""}
                                />
                                Refresh
                            </button>

                            <Link
                                href="/freelancer/projects"
                                className="flex items-center gap-2 rounded-full bg-[#294CE8] px-5 py-3 text-[12px] font-bold text-white transition hover:bg-[#1D3AC4]"
                            >
                                View All Projects
                                <ArrowRight size={15} />
                            </Link>
                        </div>
                    </div>

                    {/* Loading */}
                    {loadingProjects && (
                        <div className="flex w-full flex-col items-center gap-3 rounded-[22px] border border-[#EAE9E1] bg-white px-5 py-12">
                            <RefreshCw size={30} className="animate-spin text-[#294CE8]" />
                            <p className="text-[14px] font-semibold text-[#788079]">
                                Loading projects...
                            </p>
                        </div>
                    )}

                    {/* API Error */}
                    {!loadingProjects && projectError && (
                        <div className="flex w-full flex-col items-center gap-4 rounded-[22px] border border-red-200 bg-white px-5 py-10 text-center">
                            <p className="text-[14px] font-semibold text-red-600">
                                {projectError}
                            </p>

                            <button
                                type="button"
                                onClick={fetchProjects}
                                className="rounded-full bg-[#294CE8] px-6 py-3 text-[13px] font-bold text-white hover:bg-[#1D3AC4]"
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* No Projects */}
                    {!loadingProjects && !projectError && projects.length === 0 && (
                        <div className="flex w-full flex-col items-center gap-3 rounded-[22px] border border-dashed border-[#DEDED6] bg-white px-5 py-12 text-center">
                            <div className="flex aspect-square w-[65px] items-center justify-center rounded-full bg-[#EEF1FF] text-[#294CE8]">
                                <BriefcaseBusiness size={28} />
                            </div>

                            <h3 className="text-[17px] font-extrabold text-[#19251F]">
                                No Projects Available
                            </h3>

                            <p className="max-w-[420px] text-[13px] leading-6 text-[#788079]">
                                There are no projects posted by clients yet. New opportunities will appear here when clients post projects.
                            </p>
                        </div>
                    )}

                    {/* Project Cards */}
                    {!loadingProjects && !projectError && projects.length > 0 && (
                        <div className="flex w-full flex-wrap gap-5">
                            {projects.slice(0, 6).map((project) => {
                                const clientName = getClientName(project);

                                return (
                                    <div
                                        key={project._id || project.id}
                                        className="flex min-w-[260px] flex-1 flex-col gap-5 rounded-[22px] border border-[#EAE9E1] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-[#294CE8]/40 hover:shadow-lg sm:p-6"
                                    >
                                        {/* Client and Status */}
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="flex aspect-square w-[43px] shrink-0 items-center justify-center rounded-full bg-[#EEF1FF] text-[15px] font-extrabold text-[#294CE8]">
                                                    {getClientInitial(project)}
                                                </div>

                                                <div className="flex min-w-0 flex-col gap-1">
                                                    <span className="text-[10px] font-bold uppercase tracking-[1px] text-[#9AA09A]">
                                                        Posted by
                                                    </span>

                                                    <p className="truncate text-[13px] font-bold text-[#19251F]">
                                                        {clientName}
                                                    </p>
                                                </div>
                                            </div>

                                            <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#CDEBD4] bg-[#F0FAF2] px-3 py-1.5 text-[10px] font-bold text-[#3B9655]">
                                                <span className="aspect-square w-[6px] rounded-full bg-[#4CAF68]" />
                                                {project.status || "Open"}
                                            </span>
                                        </div>

                                        {/* Project Title */}
                                        <div className="flex min-h-[65px] flex-col gap-2">
                                            <h3 className="text-[17px] font-extrabold leading-6 text-[#19251F]">
                                                {project.projectTitle || project.title || "Untitled Project"}
                                            </h3>

                                            {project.category && (
                                                <span className="w-fit rounded-full bg-[#EEF1FF] px-3 py-1 text-[10px] font-bold text-[#294CE8]">
                                                    {project.category}
                                                </span>
                                            )}
                                        </div>

                                        {/* Description */}
                                        <p className="line-clamp-3 min-h-[66px] text-[13px] leading-6 text-[#788079]">
                                            {project.projectDescription || project.description || "No project description provided."}
                                        </p>

                                        {/* Budget and Deadline */}
                                        <div className="flex w-full flex-wrap gap-3">
                                            <div className="flex min-w-0 flex-1 flex-col gap-2 rounded-[15px] border border-[#EAE9E1] bg-[#F8F7F2] p-4">
                                                <div className="flex items-center gap-2 text-[#87918A]">
                                                    <IndianRupee size={15} />
                                                    <span className="text-[10px] font-bold uppercase tracking-[0.7px]">
                                                        Budget
                                                    </span>
                                                </div>

                                                <p className="text-[13px] font-extrabold text-[#19251F]">
                                                    ₹{formatBudget(project.minBudget)}
                                                </p>

                                                <p className="text-[12px] font-semibold text-[#788079]">
                                                    – ₹{formatBudget(project.maxBudget)}
                                                </p>
                                            </div>

                                            <div className="flex min-w-0 flex-1 flex-col gap-2 rounded-[15px] border border-[#EAE9E1] bg-[#F8F7F2] p-4">
                                                <div className="flex items-center gap-2 text-[#87918A]">
                                                    <CalendarDays size={15} />
                                                    <span className="text-[10px] font-bold uppercase tracking-[0.7px]">
                                                        Deadline
                                                    </span>
                                                </div>

                                                <p className="text-[13px] font-extrabold text-[#19251F]">
                                                    {formatDate(project.projectDeadline)}
                                                </p>

                                                <p className="text-[11px] text-[#788079]">
                                                    Project deadline
                                                </p>
                                            </div>
                                        </div>

                                        {/* Posted Date and Proposals */}
                                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE9E1] pt-4">
                                            <div className="flex items-center gap-2 text-[11px] text-[#87918A]">
                                                <Clock size={14} />
                                                Posted {formatDate(project.createdAt)}
                                            </div>

                                            <p className="text-[11px] font-semibold text-[#788079]">
                                                Proposals: {project.proposals?.length || project.proposalCount || 0}
                                            </p>
                                        </div>

                                        <Link
                                            href={`/project/${project._id || project.id}`}
                                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#294CE8] px-5 py-3.5 text-[13px] font-bold text-white transition hover:bg-[#1D3AC4]"
                                        >
                                            View Project
                                            <ArrowRight size={16} />
                                        </Link>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Getting Started */}
                <div className="flex w-full flex-wrap items-center justify-between gap-5 rounded-[22px] border border-[#DCE4FF] bg-[#EEF1FF] p-5 sm:p-7">
                    <div className="flex items-center gap-4">
                        <div className="flex aspect-square w-[48px] shrink-0 items-center justify-center rounded-xl bg-white text-[#294CE8]">
                            <UserRound size={23} />
                        </div>

                        <div className="flex flex-col gap-1">
                            <h3 className="text-[15px] font-extrabold text-[#19251F]">
                                Complete your freelancer profile
                            </h3>

                            <p className="text-[12px] leading-5 text-[#788079]">
                                Add your skills and experience to help clients discover you.
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/freelancer/profile"
                        className="flex items-center gap-2 rounded-full bg-[#294CE8] px-5 py-3 text-[12px] font-bold text-white transition hover:bg-[#1D3AC4]"
                    >
                        Complete Profile
                        <ArrowRight size={16} />
                    </Link>
                </div>

            </section>
        </main>
    );
}
