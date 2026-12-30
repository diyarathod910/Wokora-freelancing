
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Search,
    FolderOpen,
    Clock,
    CheckCircle2,
    CalendarDays,
    Wallet,
    MessageSquare,
    Eye,
    Plus,
    BriefcaseBusiness,
    Building2,
    RefreshCw,
} from "lucide-react";

import ClientNavbar from "../../components/ClientNavbar";
import { clientApi } from "../../lib/api";

export default function MyProjects() {
    const [projects, setProjects] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchProjects();
    }, []);

    async function fetchProjects() {
        try {
            setLoading(true);
            setError("");

            const data = await clientApi("/api/projects/my-projects");

            setProjects(data.projects || []);
        } catch (err) {
            setError(err.message || "Unable to load your projects.");
        } finally {
            setLoading(false);
        }
    }

    // Project statistics
    const totalProjects = projects.length;

    const inProgressProjects = projects.filter(
        (project) => project.status === "active"
    ).length;

    const completedProjects = projects.filter(
        (project) => project.status === "completed"
    ).length;

    // Search projects
    const filteredProjects = useMemo(() => {
        const searchValue = search.toLowerCase().trim();

        if (!searchValue) return projects;

        return projects.filter((project) => {
            return (
                project.projectTitle?.toLowerCase().includes(searchValue) ||
                project.companyOrganization?.toLowerCase().includes(searchValue)
            );
        });
    }, [projects, search]);

    // Format deadline
    function formatDate(date) {
        if (!date) return "Not specified";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Invalid date";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    }

    // Format budget
    function formatBudget(min, max) {
        const formatter = new Intl.NumberFormat("en-IN", {
            maximumFractionDigits: 2,
        });

        return `₹${formatter.format(min)} - ₹${formatter.format(max)}`;
    }

    // Project status
    function getStatus(status) {
        switch (status) {
            case "active":
                return {
                    label: "Open",
                    style: "bg-green-100 text-green-700",
                };

            case "completed":
                return {
                    label: "Completed",
                    style: "bg-blue-100 text-blue-700",
                };

            case "cancelled":
                return {
                    label: "Closed",
                    style: "bg-red-100 text-red-700",
                };

            default:
                return {
                    label: "Unknown",
                    style: "bg-gray-100 text-gray-700",
                };
        }
    }

    return (
        <main className="flex min-h-screen w-full flex-col bg-[#F8F7F2]">
            <ClientNavbar active="Projects" />

            <section className="mx-auto flex w-full max-w-[1250px] flex-col gap-8 px-[5%] py-8 sm:py-10 lg:px-[4%]">

                {/* Page Heading */}
                <div className="flex w-full flex-wrap items-end justify-between gap-5">
                    <div className="flex flex-col gap-2">
                        <h1 className="font-['Montserrat',sans-serif] text-[30px] font-extrabold tracking-[-1px] text-[#19251F] sm:text-[42px]">
                            My Projects
                        </h1>

                        <p className="text-[14px] text-[#788079] sm:text-[16px]">
                            Manage and track all your posted projects in one place.
                        </p>
                    </div>

                    <Link
                        href="/client/projects/new"
                        className="flex items-center gap-2 rounded-full bg-[#294CE8] px-6 py-3.5 text-[13px] font-bold text-white transition hover:bg-[#1D3AC4]"
                    >
                        <Plus size={18} />
                        Post New Job
                    </Link>
                </div>

                {/* Statistics Panels */}
                <div className="flex w-full flex-wrap gap-5">

                    {/* Total Projects */}
                    <div className="flex min-w-[220px] flex-1 items-center gap-4 rounded-[20px] border border-[#EAE9E1] bg-white p-5 shadow-sm">
                        <div className="flex aspect-square w-[55px] items-center justify-center rounded-xl bg-[#EEF1FF] text-[#294CE8]">
                            <FolderOpen size={25} />
                        </div>

                        <div className="flex flex-col gap-1">
                            <p className="text-[13px] font-semibold text-[#788079]">
                                Total Projects
                            </p>

                            <h2 className="text-[29px] font-extrabold text-[#19251F]">
                                {totalProjects}
                            </h2>
                        </div>
                    </div>

                    {/* In Progress */}
                    <div className="flex min-w-[220px] flex-1 items-center gap-4 rounded-[20px] border border-[#EAE9E1] bg-white p-5 shadow-sm">
                        <div className="flex aspect-square w-[55px] items-center justify-center rounded-xl bg-[#FFF3DF] text-[#D99024]">
                            <Clock size={25} />
                        </div>

                        <div className="flex flex-col gap-1">
                            <p className="text-[13px] font-semibold text-[#788079]">
                                In Progress
                            </p>

                            <h2 className="text-[29px] font-extrabold text-[#19251F]">
                                {inProgressProjects}
                            </h2>
                        </div>
                    </div>

                    {/* Completed */}
                    <div className="flex min-w-[220px] flex-1 items-center gap-4 rounded-[20px] border border-[#EAE9E1] bg-white p-5 shadow-sm">
                        <div className="flex aspect-square w-[55px] items-center justify-center rounded-xl bg-[#E8F6E8] text-[#4A9C62]">
                            <CheckCircle2 size={25} />
                        </div>

                        <div className="flex flex-col gap-1">
                            <p className="text-[13px] font-semibold text-[#788079]">
                                Completed
                            </p>

                            <h2 className="text-[29px] font-extrabold text-[#19251F]">
                                {completedProjects}
                            </h2>
                        </div>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="flex w-full flex-wrap items-center justify-between gap-4">
                    <div className="flex w-full items-center gap-3 rounded-2xl border border-[#EAE9E1] bg-white px-5 shadow-sm sm:max-w-[500px]">
                        <Search size={20} className="shrink-0 text-[#87918A]" />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search projects by title or company..."
                            className="w-full bg-transparent py-4 text-[14px] outline-none placeholder:text-[#A0A69F]"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={fetchProjects}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-xl border border-[#DEDED6] bg-white px-5 py-3.5 text-[13px] font-bold text-[#59635B] transition hover:bg-[#F0EFE9] disabled:opacity-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                {/* Project List Heading */}
                <div className="flex items-center justify-between gap-3">
                    <h2 className="font-['Montserrat',sans-serif] text-[21px] font-extrabold text-[#19251F]">
                        All Projects
                    </h2>

                    <span className="text-[13px] font-semibold text-[#788079]">
                        {filteredProjects.length} Projects
                    </span>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="flex w-full items-center justify-center rounded-[20px] bg-white p-12 text-[14px] font-semibold text-[#788079]">
                        <RefreshCw size={19} className="mr-3 animate-spin" />
                        Loading your projects...
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="flex flex-col items-center gap-4 rounded-[20px] border border-red-200 bg-red-50 p-8 text-center">
                        <p className="text-[14px] text-red-600">{error}</p>

                        <button
                            type="button"
                            onClick={fetchProjects}
                            className="rounded-full bg-[#294CE8] px-6 py-3 text-[13px] font-bold text-white"
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* Empty Projects */}
                {!loading && !error && filteredProjects.length === 0 && (
                    <div className="flex w-full flex-col items-center gap-4 rounded-[25px] border border-[#EAE9E1] bg-white px-5 py-14 text-center shadow-sm">
                        <div className="flex aspect-square w-[75px] items-center justify-center rounded-full bg-[#EEF1FF] text-[#294CE8]">
                            <BriefcaseBusiness size={32} />
                        </div>

                        <h3 className="text-[20px] font-extrabold text-[#19251F]">
                            {search ? "No Projects Found" : "No Projects Yet"}
                        </h3>

                        <p className="max-w-[400px] text-[14px] leading-6 text-[#788079]">
                            {search
                                ? "We couldn't find any projects matching your search."
                                : "You haven't posted any projects yet. Create your first project and start finding freelancers."}
                        </p>

                        {!search && (
                            <Link
                                href="/client/projects/new"
                                className="mt-2 flex items-center gap-2 rounded-full bg-[#294CE8] px-6 py-3 text-[13px] font-bold text-white transition hover:bg-[#1D3AC4]"
                            >
                                <Plus size={17} />
                                Post Your First Job
                            </Link>
                        )}
                    </div>
                )}

                {/* Project Cards - One Column */}
                {!loading && !error && filteredProjects.length > 0 && (
                    <div className="flex w-full flex-col gap-5">
                        {filteredProjects.map((project) => {
                            const status = getStatus(project.status);

                            return (
                                <div
                                    key={project._id}
                                    className="flex w-full flex-col gap-5 rounded-[22px] border border-[#EAE9E1] bg-white p-5 shadow-sm transition hover:shadow-md sm:p-7"
                                >
                                    {/* Card Header */}
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div className="flex min-w-0 flex-1 flex-col gap-2">
                                            <h3 className="break-words font-['Montserrat',sans-serif] text-[19px] font-extrabold text-[#19251F] sm:text-[23px]">
                                                {project.projectTitle}
                                            </h3>

                                            <p className="flex items-center gap-2 text-[13px] text-[#788079]">
                                                <Building2 size={16} />
                                                {project.companyOrganization}
                                            </p>

                                            <p className="text-[11px] font-semibold text-[#9AA09A]">
                                                Project ID: {project.projectId || project._id}
                                            </p>
                                        </div>

                                        <span
                                            className={`rounded-full px-4 py-2 text-[12px] font-bold ${status.style}`}
                                        >
                                            {status.label}
                                        </span>
                                    </div>

                                    {/* Project Details */}
                                    <div className="flex w-full flex-wrap gap-4 border-y border-[#EAE9E1] py-5">

                                        {/* Budget */}
                                        <div className="flex min-w-[180px] flex-1 items-center gap-3">
                                            <div className="flex aspect-square w-[43px] items-center justify-center rounded-xl bg-[#EEF1FF] text-[#294CE8]">
                                                <Wallet size={20} />
                                            </div>

                                            <div className="flex flex-col gap-1">
                                                <p className="text-[12px] text-[#9AA09A]">
                                                    Budget Range
                                                </p>

                                                <p className="text-[14px] font-bold text-[#19251F]">
                                                    {formatBudget(
                                                        project.minBudget,
                                                        project.maxBudget
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Deadline */}
                                        <div className="flex min-w-[180px] flex-1 items-center gap-3">
                                            <div className="flex aspect-square w-[43px] items-center justify-center rounded-xl bg-[#FFF3DF] text-[#D99024]">
                                                <CalendarDays size={20} />
                                            </div>

                                            <div className="flex flex-col gap-1">
                                                <p className="text-[12px] text-[#9AA09A]">
                                                    Project Deadline
                                                </p>

                                                <p className="text-[14px] font-bold text-[#19251F]">
                                                    {formatDate(project.projectDeadline)}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Proposals */}
                                        <div className="flex min-w-[150px] flex-1 items-center gap-3">
                                            <div className="flex aspect-square w-[43px] items-center justify-center rounded-xl bg-[#F1ECFF] text-[#7652C8]">
                                                <MessageSquare size={20} />
                                            </div>

                                            <div className="flex flex-col gap-1">
                                                <p className="text-[12px] text-[#9AA09A]">
                                                    Proposals
                                                </p>

                                                <p className="text-[14px] font-bold text-[#19251F]">
                                                    {project.proposalCount || 0} Received
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Description and View Button */}
                                    <div className="flex flex-wrap items-center justify-between gap-4">
                                        <p className="min-w-0 flex-1 text-[13px] leading-6 text-[#788079]">
                                            {project.projectDescription?.length > 130
                                                ? `${project.projectDescription.slice(0, 130)}...`
                                                : project.projectDescription}
                                        </p>

                                        <Link
                                            href={`/client/projects/${project._id}`}
                                            prefetch={true}
                                            className="flex shrink-0 items-center gap-2 rounded-full bg-[#294CE8] px-6 py-3 text-[13px] font-bold text-white transition hover:bg-[#1D3AC4]"
                                        >
                                            <Eye size={17} />
                                            View Project
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>
        </main>
    );
}
