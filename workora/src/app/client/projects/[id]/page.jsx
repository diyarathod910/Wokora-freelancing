
"use client";

import { useEffect, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
    ArrowLeft,
    BriefcaseBusiness,
    Wallet,
    Clock,
    CalendarDays,
    MessageSquare,
    CheckCircle2,
    AlertCircle,
    RefreshCw,
    XCircle,
    Building2,
    CreditCard,
    X,
    ShieldCheck,
} from "lucide-react";

import ClientNavbar from "../../../components/ClientNavbar";
import { clientApi } from "../../../lib/api";

export default function ProjectDetails({ params }) {
    const router = useRouter();
    const [projectId, setProjectId] = useState(null);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paying, setPaying] = useState(false);

    useEffect(() => {
        async function getId() {
            const resolvedParams = await params;
            setProjectId(resolvedParams.id);
        }

        getId();
    }, [params]);

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [proposals, setProposals] = useState([]);
    const [loadingProposals, setLoadingProposals] = useState(true);
    const [proposalError, setProposalError] = useState("");

    const [processingProposal, setProcessingProposal] = useState(null);
    useEffect(() => {
        if (!projectId) return;

        let isFetching = false;

        const interval = setInterval(async () => {
            if (isFetching) return;

            isFetching = true;

            try {
                const data = await clientApi(`/api/projects/${projectId}`);
                setProject(data.project);
            } catch (err) {
                console.error("Progress refresh error:", err);
            } finally {
                isFetching = false;
            }
        }, 5000);

        return () => clearInterval(interval);
    }, [projectId]);

    // Load project and proposals immediately when projectId is available
    useEffect(() => {
        if (!projectId) return;

        fetchProject();
        fetchProposals();
    }, [projectId]);

    async function fetchProject() {
        try {
            setLoading(true);
            setError("");

            const data = await clientApi(`/api/projects/${projectId}`);

            setProject(data.project);
        } catch (err) {
            setError(err.message || "Unable to load project details.");
        } finally {
            setLoading(false);
        }
    }


    async function handleProposalDecision(proposalId, action) {
        const actionText = action === "accept" ? "accept" : "reject";

        const confirmed = window.confirm(
            `Are you sure you want to ${actionText} this proposal?`
        );

        if (!confirmed) return;

        try {
            setProcessingProposal(proposalId);

            const data = await clientApi(
                `/api/proposals/${proposalId}/${action}`,
                {
                    method: "PATCH",
                },
                "client"
            );

            // Update the proposal immediately without refreshing the page.
            setProposals((previous) =>
                previous.map((proposal) =>
                    proposal._id === proposalId
                        ? {
                            ...proposal,
                            status: action === "accept"
                                ? "accepted"
                                : "rejected",
                        }
                        : proposal
                )
            );

            alert(
                data.message ||
                `Proposal ${actionText}ed successfully.`
            );

        } catch (error) {
            console.error(`${actionText} proposal error:`, error);
            alert(error.message || `Unable to ${actionText} proposal.`);
        } finally {
            setProcessingProposal(null);
        }
    }
    async function handleDemoPayment() {
        try {
            setPaying(true);

            const data = await clientApi(
                `/api/projects/${projectId}/demo-payment`,
                {
                    method: "PATCH",
                }
            );

            setProject(data.project);
            setShowPaymentModal(false);

            alert(data.message || "Payment completed successfully!");
        } catch (error) {
            console.error("Payment error:", error);
            alert(error.message || "Unable to complete payment.");
        } finally {
            setPaying(false);
        }
    }


    function formatDate(date) {
        if (!date) return "Not specified";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not specified";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    }

    async function fetchProposals() {
        try {
            setLoadingProposals(true);
            setProposalError("");

            const data = await clientApi(
                `/api/proposals/project/${projectId}`,
                {
                    method: "GET",
                },
                "client"
            );

            const proposalList = Array.isArray(data)
                ? data
                : data.proposals ||
                data.data?.proposals ||
                data.data ||
                [];

            setProposals(
                Array.isArray(proposalList) ? proposalList : []
            );

        } catch (err) {
            console.error("Unable to fetch proposals:", err);
            setProposalError(
                err.message || "Unable to load proposals."
            );
        } finally {
            setLoadingProposals(false);
        }
    }

    function formatBudget(min, max) {
        const formatter = new Intl.NumberFormat("en-IN", {
            maximumFractionDigits: 2,
        });

        return `₹${formatter.format(min)} - ₹${formatter.format(max)}`;
    }

    function getDuration(createdAt, deadline) {
        if (!createdAt || !deadline) return "Not specified";

        const start = new Date(createdAt);
        const end = new Date(deadline);

        if (
            Number.isNaN(start.getTime()) ||
            Number.isNaN(end.getTime())
        ) {
            return "Not specified";
        }

        const days = Math.ceil(
            (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
        );

        if (days <= 0) return "Deadline passed";

        return `${days} Days`;
    }

    function getStatus(status) {
        switch (status) {
            case "active":
                return {
                    label: "Open for Proposals",
                    description: "Freelancers can submit proposals for this project.",
                    style: "bg-green-100 text-green-700",
                    icon: CheckCircle2,
                };

            case "completed":
                return {
                    label: "Project Completed",
                    description: "This project has been marked as completed.",
                    style: "bg-blue-100 text-blue-700",
                    icon: CheckCircle2,
                };

            case "cancelled":
                return {
                    label: "Project Closed",
                    description: "This project is currently closed.",
                    style: "bg-red-100 text-red-700",
                    icon: AlertCircle,
                };

            default:
                return {
                    label: "Status Unknown",
                    description: "Project status is unavailable.",
                    style: "bg-gray-100 text-gray-700",
                    icon: AlertCircle,
                };
        }
    }

    if (loading) {
        return (
            <main className="flex min-h-screen w-full items-center justify-center bg-[#F8F7F2]">
                <div className="flex items-center gap-3 text-[15px] font-semibold text-[#788079]">
                    <RefreshCw size={20} className="animate-spin" />
                    Loading project details...
                </div>
            </main>
        );
    }

    if (error || !project) {
        return (
            <main className="flex min-h-screen w-full flex-col bg-[#F8F7F2]">
                <ClientNavbar active="Projects" />

                <section className="mx-auto flex w-full max-w-[1000px] flex-col items-center gap-5 px-[5%] py-20 text-center">
                    <div className="rounded-full bg-red-100 p-5 text-red-600">
                        <AlertCircle size={35} />
                    </div>

                    <h2 className="text-[24px] font-extrabold text-[#19251F]">
                        Project Not Found
                    </h2>

                    <p className="text-[14px] text-[#788079]">
                        {error || "This project could not be found."}
                    </p>

                    <Link
                        href="/client/projects"
                        className="rounded-full bg-[#294CE8] px-6 py-3 text-[14px] font-bold text-white"
                    >
                        Back to My Projects
                    </Link>
                </section>
            </main>
        );
    }

    const status = getStatus(project.status);
    const StatusIcon = status.icon;

    const proposalCount = project.proposalCount || 0;

    return (
        <main className="flex min-h-screen w-full flex-col bg-[#F8F7F2]">
            <ClientNavbar active="Projects" />

            <section className="mx-auto flex w-full max-w-[1150px] flex-col gap-6 px-[5%] py-8 sm:py-10">

                {/* Back Button */}
                <Link
                    href="/client/projects"
                    className="flex w-fit items-center gap-2 text-[14px] font-semibold text-[#788079] transition hover:text-[#294CE8]"
                >
                    <ArrowLeft size={18} />
                    Back to My Projects
                </Link>

                {/* Main Project Card */}
                <div className="flex w-full flex-col gap-8 rounded-[25px] border border-[#EAE9E1] bg-white p-5 shadow-sm sm:p-8 lg:p-10">

                    {/* Project Header */}
                    <div className="flex w-full flex-col justify-between gap-6 border-b border-[#EAE9E1] pb-8 md:flex-row md:items-start">

                        <div className="flex min-w-0 flex-1 flex-col gap-3">
                            <span className="w-fit rounded-full bg-[#EEF1FF] px-3 py-1.5 text-[11px] font-bold text-[#294CE8]">
                                PROJECT DETAILS
                            </span>

                            <h1 className="break-words font-['Montserrat',sans-serif] text-[27px] font-extrabold tracking-[-0.7px] text-[#19251F] sm:text-[36px]">
                                {project.projectTitle}
                            </h1>

                            <p className="text-[14px] text-[#788079]">
                                Posted by you
                            </p>

                            <p className="text-[12px] font-semibold text-[#9AA09A]">
                                Project ID: {project.projectId || project._id}
                            </p>

                            <p className="flex items-center gap-2 text-[13px] text-[#788079]">
                                <Building2 size={16} />
                                {project.companyOrganization}
                            </p>
                        </div>

                        {/* Status Panel */}
                        <div className="flex w-full flex-col gap-3 rounded-2xl border border-[#EAE9E1] bg-[#F8F7F2] p-5 md:w-[300px]">
                            <div className="flex items-center gap-2">
                                <StatusIcon size={20} className="text-[#294CE8]" />

                                <span className="text-[14px] font-extrabold text-[#19251F]">
                                    Project Status
                                </span>
                            </div>

                            <span
                                className={`w-fit rounded-full px-3 py-2 text-[12px] font-bold ${status.style}`}
                            >
                                {status.label}
                            </span>

                            <p className="text-[13px] leading-6 text-[#788079]">
                                {status.description}
                            </p>
                        </div>
                    </div>

                    {/* Project Description */}
                    <div className="flex w-full flex-col gap-4">
                        <h2 className="font-['Montserrat',sans-serif] text-[21px] font-extrabold text-[#19251F]">
                            Project Description
                        </h2>

                        <p className="whitespace-pre-wrap text-[14px] leading-8 text-[#626D65]">
                            {project.projectDescription}
                        </p>
                    </div>

                    {/* Project Details */}
                    <div className="flex w-full flex-col gap-5">
                        <h2 className="font-['Montserrat',sans-serif] text-[21px] font-extrabold text-[#19251F]">
                            Project Details
                        </h2>

                        <div className="flex w-full flex-wrap gap-4">

                            {/* Category */}
                            <div className="flex min-w-[220px] flex-1 items-center gap-4 rounded-2xl border border-[#EAE9E1] bg-[#F8F7F2] p-5">
                                <div className="flex aspect-square w-[48px] shrink-0 items-center justify-center rounded-xl bg-[#EEF1FF] text-[#294CE8]">
                                    <BriefcaseBusiness size={22} />
                                </div>

                                <div className="flex min-w-0 flex-col gap-1">
                                    <p className="text-[12px] text-[#87918A]">
                                        Category
                                    </p>

                                    <p className="break-words text-[15px] font-bold text-[#19251F]">
                                        {project.category || "Not specified"}
                                    </p>
                                </div>
                            </div>

                            {/* Budget */}
                            <div className="flex min-w-[220px] flex-1 items-center gap-4 rounded-2xl border border-[#EAE9E1] bg-[#F8F7F2] p-5">
                                <div className="flex aspect-square w-[48px] shrink-0 items-center justify-center rounded-xl bg-[#E8F6E8] text-[#4A9C62]">
                                    <Wallet size={22} />
                                </div>

                                <div className="flex min-w-0 flex-col gap-1">
                                    <p className="text-[12px] text-[#87918A]">
                                        Project Budget
                                    </p>

                                    <p className="break-words text-[15px] font-bold text-[#19251F]">
                                        {formatBudget(
                                            project.minBudget,
                                            project.maxBudget
                                        )}
                                    </p>
                                </div>
                            </div>

                            {/* Duration */}
                            <div className="flex min-w-[220px] flex-1 items-center gap-4 rounded-2xl border border-[#EAE9E1] bg-[#F8F7F2] p-5">
                                <div className="flex aspect-square w-[48px] shrink-0 items-center justify-center rounded-xl bg-[#F1ECFF] text-[#7652C8]">
                                    <Clock size={22} />
                                </div>

                                <div className="flex min-w-0 flex-col gap-1">
                                    <p className="text-[12px] text-[#87918A]">
                                        Duration
                                    </p>

                                    <p className="text-[15px] font-bold text-[#19251F]">
                                        {getDuration(
                                            project.createdAt,
                                            project.projectDeadline
                                        )}
                                    </p>
                                </div>
                            </div>

                            {/* Deadline */}
                            <div className="flex min-w-[220px] flex-1 items-center gap-4 rounded-2xl border border-[#EAE9E1] bg-[#F8F7F2] p-5">
                                <div className="flex aspect-square w-[48px] shrink-0 items-center justify-center rounded-xl bg-[#FFF3DF] text-[#D99024]">
                                    <CalendarDays size={22} />
                                </div>

                                <div className="flex min-w-0 flex-col gap-1">
                                    <p className="text-[12px] text-[#87918A]">
                                        Project Deadline
                                    </p>

                                    <p className="text-[15px] font-bold text-[#19251F]">
                                        {formatDate(project.projectDeadline)}
                                    </p>
                                </div>
                            </div>

                        </div>
                    </div>



                    {/* Proposals Section */}
                    <div className="flex w-full flex-col gap-5 border-t border-[#EAE9E1] pt-8">

                        {/* Heading */}
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <MessageSquare size={23} className="text-[#294CE8]" />

                                <h2 className="font-['Montserrat',sans-serif] text-[21px] font-extrabold text-[#19251F]">
                                    Proposals
                                </h2>
                            </div>

                            <span className="flex aspect-square min-w-[35px] items-center justify-center rounded-full bg-[#EEF1FF] px-2 text-[13px] font-extrabold text-[#294CE8]">
                                {proposals.length}
                            </span>
                        </div>

                        {/* Loading */}
                        {loadingProposals && (
                            <div className="flex items-center justify-center gap-3 rounded-2xl border border-[#EAE9E1] bg-[#F8F7F2] py-10">
                                <RefreshCw
                                    size={20}
                                    className="animate-spin text-[#294CE8]"
                                />
                                <p className="text-sm font-semibold text-[#788079]">
                                    Loading proposals...
                                </p>
                            </div>
                        )}

                        {/* Error */}
                        {!loadingProposals && proposalError && (
                            <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                                <p className="text-sm text-red-600">
                                    {proposalError}
                                </p>

                                <button
                                    type="button"
                                    onClick={fetchProposals}
                                    className="rounded-full bg-[#294CE8] px-5 py-2.5 text-xs font-bold text-white"
                                >
                                    Try Again
                                </button>
                            </div>
                        )}

                        {/* No Proposals */}
                        {!loadingProposals &&
                            !proposalError &&
                            proposals.length === 0 && (
                                <div className="flex w-full flex-col items-center gap-3 rounded-2xl border border-dashed border-[#DCDCD3] bg-[#F8F7F2] px-5 py-12 text-center">

                                    <div className="flex aspect-square w-[65px] items-center justify-center rounded-full bg-[#EEF1FF] text-[#294CE8]">
                                        <MessageSquare size={27} />
                                    </div>

                                    <h3 className="text-[17px] font-extrabold text-[#19251F]">
                                        No Proposals Received Yet
                                    </h3>

                                    <p className="max-w-[420px] text-[13px] leading-6 text-[#788079]">
                                        Freelancers haven't submitted proposals for this
                                        project yet. Once they apply, their proposals
                                        will appear here.
                                    </p>
                                </div>
                            )}

                        {/* Proposal Cards */}
                        {!loadingProposals &&
                            !proposalError &&
                            proposals.length > 0 && (
                                <div className="flex w-full flex-col gap-5">

                                    {proposals.map((proposal) => {
                                        const freelancer = proposal.freelancer || {};

                                        const freelancerName =
                                            `${freelancer.firstName || ""} ${freelancer.lastName || ""}`.trim() ||
                                            freelancer.name ||
                                            "Freelancer";

                                        const status = proposal.status || "pending";

                                        const statusStyle = {
                                            pending: "text-yellow-700",
                                            accepted: "text-green-600",
                                            rejected: "text-red-600",
                                        };

                                        return (
                                            <div
                                                key={proposal._id || proposal.id}
                                                className="flex w-full flex-col gap-5 rounded-2xl border border-[#EAE9E1] bg-[#F8F7F2] p-5 sm:p-6"
                                            >

                                                {/* Freelancer and Bid */}
                                                <div className="flex flex-wrap items-start justify-between gap-4">

                                                    <div className="flex min-w-0 items-center gap-3">

                                                        <div className="flex aspect-square w-[43px] shrink-0 items-center justify-center rounded-full bg-[#294CE8] text-sm font-extrabold text-white">
                                                            {freelancerName.charAt(0).toUpperCase()}
                                                        </div>

                                                        <div className="flex min-w-0 flex-col gap-1">
                                                            <h3 className="break-words text-[15px] font-extrabold text-[#19251F]">
                                                                {freelancerName}
                                                            </h3>

                                                            <p className="text-[11px] text-[#87918A]">
                                                                Freelancer Proposal
                                                            </p>

                                                            {freelancer.email && (
                                                                <p className="break-all text-[11px] text-[#87918A]">
                                                                    {freelancer.email}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="text-right">
                                                        <p className="text-[16px] font-extrabold text-[#19251F]">
                                                            ₹{Number(
                                                                proposal.bidAmount || 0
                                                            ).toLocaleString("en-IN")}
                                                        </p>

                                                        <p className="text-[10px] text-[#87918A]">
                                                            Proposed Amount
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Cover Letter */}
                                                <div className="flex flex-col gap-2">
                                                    <p className="text-[12px] font-bold text-[#59635B]">
                                                        Cover Letter
                                                    </p>

                                                    <p className="whitespace-pre-wrap break-words text-[13px] leading-7 text-[#626D65]">
                                                        {proposal.coverLetter ||
                                                            "No cover letter provided."}
                                                    </p>
                                                </div>

                                                {/* Delivery Time */}
                                                <div className="flex items-center gap-2 text-[12px] text-[#788079]">
                                                    <Clock size={15} />
                                                    {proposal.deliveryTime
                                                        ? `${proposal.deliveryTime} days delivery`
                                                        : "Delivery time not specified"}
                                                </div>


                                                {/* Proposal Status and Actions */}
                                                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E3DC] pt-4">

                                                    <div className="flex flex-col gap-1">
                                                        <span
                                                            className={`text-[12px] font-bold capitalize ${status === "accepted"
                                                                ? "text-green-600"
                                                                : status === "rejected"
                                                                    ? "text-red-600"
                                                                    : "text-yellow-700"
                                                                }`}
                                                        >
                                                            {status}
                                                        </span>

                                                        <p className="text-[11px] text-[#87918A]">
                                                            Submitted: {
                                                                proposal.createdAt
                                                                    ? new Date(proposal.createdAt).toLocaleDateString(
                                                                        "en-IN",
                                                                        {
                                                                            day: "numeric",
                                                                            month: "short",
                                                                            year: "numeric",
                                                                        }
                                                                    )
                                                                    : "Not available"
                                                            }
                                                        </p>
                                                    </div>

                                                    {status === "pending" && (
                                                        <div className="flex flex-wrap items-center gap-3">

                                                            <button
                                                                type="button"
                                                                disabled={processingProposal === proposal._id}
                                                                onClick={() =>
                                                                    handleProposalDecision(proposal._id, "reject")
                                                                }
                                                                className="flex items-center justify-center gap-2 rounded-xl border border-[#E3DCEB] bg-white px-5 py-3 text-xs font-bold text-[#6B526F] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                                            >
                                                                {processingProposal === proposal._id ? (
                                                                    "Please wait..."
                                                                ) : (
                                                                    <>
                                                                        <XCircle size={15} />
                                                                        Reject
                                                                    </>
                                                                )}
                                                            </button>

                                                            <button
                                                                type="button"
                                                                disabled={processingProposal === proposal._id}
                                                                onClick={() =>
                                                                    handleProposalDecision(proposal._id, "accept")
                                                                }
                                                                className="flex items-center justify-center gap-2 rounded-xl bg-[#294CE8] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#1D3AC4] disabled:opacity-50"
                                                            >
                                                                {processingProposal === proposal._id ? (
                                                                    "Please wait..."
                                                                ) : (
                                                                    <>
                                                                        <CheckCircle2 size={15} />
                                                                        Accept
                                                                    </>
                                                                )}
                                                            </button>

                                                        </div>
                                                    )}

                                                    {status === "accepted" && (
                                                        <span className="rounded-xl bg-green-50 px-5 py-3 text-xs font-bold text-green-600">
                                                            <CheckCircle2 size={15} className="mr-2 inline" />
                                                            Accepted
                                                        </span>
                                                    )}

                                                    {status === "rejected" && (
                                                        <span className="rounded-xl bg-red-50 px-5 py-3 text-xs font-bold text-red-600">
                                                            Rejected
                                                        </span>
                                                    )}
                                                    <button
                                                        onClick={() => router.push(`/messages/${project._id}?role=client`)}
                                                        className="rounded-xl bg-[#2456A6] px-5 py-3 font-semibold text-white hover:bg-[#1D478C]"
                                                    >
                                                        Open Chat
                                                    </button>

                                                </div>

                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                    </div>

                    {/* Project Development Progress */}
                    <div className="flex w-full flex-col gap-6 rounded-[22px] border border-[#EAE9E1] bg-white p-5 shadow-sm sm:p-7">

                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-col gap-2">
                                <h2 className="font-['Montserrat',sans-serif] text-[21px] font-extrabold text-[#19251F]">
                                    Project Development Progress
                                </h2>

                                <p className="text-[13px] text-[#788079]">
                                    Track the progress updates shared by your freelancer.
                                </p>
                            </div>

                            <span className="rounded-full bg-[#EEF1FF] px-4 py-2 text-[13px] font-extrabold text-[#294CE8]">
                                {project.developmentProgress ?? 0}% Completed
                            </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="flex w-full flex-col gap-3">
                            <div className="h-[13px] w-full overflow-hidden rounded-full bg-[#EAECEF]">
                                <div
                                    className="h-full rounded-full bg-[#294CE8] transition-all duration-700"
                                    style={{
                                        width: `${project.developmentProgress ?? 0}%`
                                    }}
                                />
                            </div>

                            <div className="flex justify-between text-[11px] font-semibold text-[#87918A]">
                                <span>Started</span>
                                <span>In Progress</span>
                                <span>Completed</span>
                            </div>
                        </div>

                        {/* Milestones */}
                        <div className="flex w-full flex-wrap justify-between gap-3">
                            {[0, 25, 50, 75, 100].map((milestone) => {
                                const currentProgress = project.developmentProgress ?? 0;
                                const isCompleted = currentProgress >= milestone;

                                return (
                                    <div
                                        key={milestone}
                                        className="flex min-w-[50px] flex-1 flex-col items-center gap-2"
                                    >
                                        <div
                                            className={`flex h-[38px] w-[38px] items-center justify-center rounded-full text-[12px] font-extrabold ${isCompleted
                                                ? "bg-[#294CE8] text-white"
                                                : "bg-[#EEF0F2] text-[#87918A]"
                                                }`}
                                        >
                                            {isCompleted ? (
                                                <CheckCircle2 size={19} />
                                            ) : (
                                                `${milestone}%`
                                            )}
                                        </div>

                                        <span className="text-[11px] font-semibold text-[#788079]">
                                            {milestone}%
                                        </span>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Progress History */}
                        <div className="flex flex-col gap-4 border-t border-[#EAE9E1] pt-5">
                            <h3 className="text-[15px] font-extrabold text-[#19251F]">
                                Progress Updates
                            </h3>

                            {project.progressHistory?.length > 0 ? (
                                <div className="flex flex-col gap-3">
                                    {[...project.progressHistory]
                                        .reverse()
                                        .map((item, index) => (
                                            <div
                                                key={`${item.percentage}-${item.updatedAt}-${index}`}
                                                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F8F7F2] p-4"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-[35px] w-[35px] items-center justify-center rounded-full bg-[#E8F6E8] text-[#4A9C62]">
                                                        <CheckCircle2 size={18} />
                                                    </div>

                                                    <div className="flex flex-col gap-1">
                                                        <p className="text-[13px] font-bold text-[#19251F]">
                                                            Progress updated to {item.percentage}%
                                                        </p>

                                                        <p className="text-[11px] text-[#87918A]">
                                                            {item.updatedAt
                                                                ? new Date(item.updatedAt).toLocaleString("en-IN", {
                                                                    day: "numeric",
                                                                    month: "short",
                                                                    year: "numeric",
                                                                    hour: "2-digit",
                                                                    minute: "2-digit",
                                                                })
                                                                : "Date unavailable"}
                                                        </p>
                                                    </div>
                                                </div>

                                                <span className="rounded-full bg-[#E8F6E8] px-3 py-1.5 text-[11px] font-bold text-[#4A9C62]">
                                                    Updated
                                                </span>
                                            </div>
                                        ))}
                                </div>
                            ) : (
                                <div className="rounded-xl border border-dashed border-[#DCDCD3] bg-[#F8F7F2] px-5 py-8 text-center">
                                    <p className="text-[13px] font-semibold text-[#788079]">
                                        Your freelancer has not shared any progress updates yet.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* DEMO PAYMENT SECTION */}
                        {project.developmentProgress === 100 && (
                            <div className="flex w-full flex-col gap-4 rounded-2xl border border-[#E4D9F5] bg-[#F8F3FF] p-5">

                                {project.paymentStatus === "paid" ? (
                                    <div className="flex flex-wrap items-center gap-3">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">
                                            <CheckCircle2 size={25} />
                                        </div>

                                        <div className="flex flex-1 flex-col gap-1">
                                            <h3 className="text-[15px] font-extrabold text-green-700">
                                                Payment Completed
                                            </h3>

                                            <p className="text-[12px] text-green-700">
                                                You have successfully completed the payment.
                                            </p>

                                            <p className="text-[12px] font-bold text-green-700">
                                                Amount: ₹{Number(
                                                    project.payment?.amount || 0
                                                ).toLocaleString("en-IN")}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <div className="flex flex-col gap-2">
                                                <h3 className="text-[17px] font-extrabold text-[#29113F]">
                                                    Project Ready for Payment
                                                </h3>

                                                <p className="text-[12px] text-[#796A86]">
                                                    Your freelancer has completed the project.
                                                    You can now proceed with payment.
                                                </p>
                                            </div>

                                            <CreditCard size={28} className="text-[#7135A5]" />
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setShowPaymentModal(true)}
                                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7135A5] px-5 py-4 text-[14px] font-extrabold text-white transition hover:bg-[#592783]"
                                        >
                                            <CreditCard size={19} />
                                            Pay Now
                                        </button>
                                    </>
                                )}
                            </div>
                        )}
                    </div>



                </div>
            </section>
            {/* DEMO PAYMENT MODAL */}
            {showPaymentModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-sm">

                    <div className="relative flex max-h-[90vh] w-full max-w-[450px] flex-col gap-5 overflow-y-auto rounded-[22px] border border-[#4B2868] bg-[#1D0B2E] p-6 text-white shadow-2xl sm:p-7">

                        <button
                            type="button"
                            onClick={() => setShowPaymentModal(false)}
                            disabled={paying}
                            className="absolute right-5 top-5 rounded-full p-2 text-purple-200 transition hover:bg-white/10"
                        >
                            <X size={20} />
                        </button>

                        <div className="flex flex-col gap-1">
                            <h2 className="text-[22px] font-extrabold">
                                Demo Payment
                            </h2>

                            <p className="text-[12px] text-purple-300">
                                Secure demo checkout
                            </p>
                        </div>

                        <div className="flex flex-col gap-2 rounded-xl border border-[#49305F] bg-[#301942] p-5">
                            <p className="text-[12px] text-purple-200">
                                Payment for {project.projectTitle}
                            </p>

                            <h3 className="text-[30px] font-extrabold text-white">
                                ₹{Number(
                                    proposals.find(
                                        (item) => item.status === "accepted"
                                    )?.bidAmount || 0
                                ).toLocaleString("en-IN")}
                            </h3>
                        </div>

                        <div className="flex flex-col gap-3 rounded-xl border border-[#49305F] bg-[#281339] p-4">
                            <div className="flex items-center gap-2 text-green-400">
                                <ShieldCheck size={20} />
                                <p className="text-[13px] font-bold">
                                    Demo Payment Only
                                </p>
                            </div>

                            <p className="text-[12px] leading-6 text-purple-200">
                                This is a demonstration checkout. No real money
                                will be transferred. No card details are required.
                            </p>
                        </div>

                        <button
                            type="button"
                            disabled={paying}
                            onClick={handleDemoPayment}
                            className="flex w-full items-center justify-center rounded-xl bg-[#2DBD59] px-5 py-4 text-[14px] font-extrabold text-white transition hover:bg-[#24A84D] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {paying ? "Processing Payment..." : "Confirm Demo Payment"}
                        </button>

                        <p className="text-center text-[10px] text-purple-300">
                            Workora Demo Checkout
                        </p>
                    </div>
                </div>
            )}
        </main>
    );
}
