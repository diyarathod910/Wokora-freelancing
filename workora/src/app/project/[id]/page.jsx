
"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import {
    ArrowLeft,
    BriefcaseBusiness,
    CalendarDays,
    Clock,
    Send,
    UserRound,
    IndianRupee,
    FileText,
    CheckCircle2,
    AlertCircle,
    LoaderCircle,
} from "lucide-react";

import FreelancerNavbar from "../../components/FreelancerNavbar";
import { clientApi } from "../../lib/api";

function ProjectDetailsContent() {
    const params = useParams();
    const router = useRouter();

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showProposalModal, setShowProposalModal] = useState(false);
    const [bidAmount, setBidAmount] = useState("");
    const [deliveryTime, setDeliveryTime] = useState("");
    const [coverLetter, setCoverLetter] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [proposalMessage, setProposalMessage] = useState("");
    const [proposalError, setProposalError] = useState("");

    const [hasSubmitted, setHasSubmitted] = useState(false);

    useEffect(() => {
        if (params.id) {
            fetchProject();
        }
    }, [params.id]);

    async function fetchProject() {
        try {
            setLoading(true);
            setError("");

            const data = await clientApi(
                `/api/projects/freelancer/${params.id}`,
                { method: "GET" }
            );

            setProject(data.project);

            const proposalData = await clientApi(
                `/api/proposals/project/${params.id}/mine`,
                { method: "GET" }
            );

            setHasSubmitted(proposalData.hasSubmitted);
        } catch (err) {
            console.error(err);
            setError(err.message || "Unable to load project.");
        } finally {
            setLoading(false);
        }
    }

    function formatDate(date) {
        if (!date) return "Not specified";

        const value = new Date(date);

        if (Number.isNaN(value.getTime())) {
            return "Not specified";
        }

        return value.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    }

    function formatMoney(amount) {
        return Number(amount || 0).toLocaleString("en-IN");
    }

    function getDuration(deadline, createdAt) {
        if (!deadline || !createdAt) return "Not specified";

        const difference =
            new Date(deadline).getTime() -
            new Date(createdAt).getTime();

        if (difference < 0) return "Not specified";

        return `${Math.ceil(difference / (1000 * 60 * 60 * 24))} Days`;
    }

    async function handleProposalSubmit(e) {
        e.preventDefault();

        setProposalError("");
        setProposalMessage("");

        if (!bidAmount || Number(bidAmount) <= 0) {
            setProposalError("Please enter a valid bid amount.");
            return;
        }

        if (!deliveryTime || Number(deliveryTime) <= 0) {
            setProposalError("Please enter your delivery time.");
            return;
        }

        if (coverLetter.trim().length < 20) {
            setProposalError("Cover letter must contain at least 20 characters.");
            return;
        }

        setSubmitting(true);

        try {
            await clientApi("/api/proposals", {
                method: "POST",
                body: JSON.stringify({
                    projectId: project._id,
                    bidAmount: Number(bidAmount),
                    deliveryTime: Number(deliveryTime),
                    coverLetter: coverLetter.trim(),
                }),
            });
            setHasSubmitted(true);
            setProposalMessage("Your proposal has been submitted successfully!");
            setShowProposalModal(false);

        } catch (error) {
            setProposalError(
                error.message || "Unable to submit your proposal."
            );
        } finally {
            setSubmitting(false);
        }
    }

    const clientName =
        project?.companyOrganization ||
        project?.client?.companyName ||
        `${project?.client?.firstName || ""} ${project?.client?.lastName || ""}`.trim() ||
        "Project Client";

    const status = project?.status || "active";

    if (loading) {
        return (
            <main className="flex min-h-screen flex-col bg-[#F8F7F2]">
                <FreelancerNavbar active="Projects" />

                <div className="flex flex-1 items-center justify-center gap-3">
                    <LoaderCircle className="animate-spin text-[#294CE8]" size={28} />
                    <p className="text-[14px] font-semibold text-[#788079]">
                        Loading project details...
                    </p>
                </div>
            </main>
        );
    }

    if (error || !project) {
        return (
            <main className="flex min-h-screen flex-col bg-[#F8F7F2]">
                <FreelancerNavbar active="Projects" />

                <div className="mx-auto flex w-full max-w-[700px] flex-col items-center gap-4 px-[5%] py-20 text-center">
                    <AlertCircle size={42} className="text-red-500" />

                    <h2 className="text-[22px] font-extrabold text-[#19251F]">
                        Project not found
                    </h2>

                    <p className="text-[14px] text-[#788079]">
                        {error || "This project may no longer be available."}
                    </p>

                    <button
                        onClick={() => router.back()}
                        className="rounded-full bg-[#294CE8] px-6 py-3 text-[13px] font-bold text-white"
                    >
                        Go Back
                    </button>
                </div>
            </main>
        );
    }

    return (
        <main className="flex min-h-screen w-full flex-col bg-[#F8F7F2]">
            <FreelancerNavbar active="Projects" />

            <section className="mx-auto flex w-full max-w-[1250px] flex-col gap-7 px-[5%] py-8 sm:py-10">

                {/* Back Button */}
                <Link
                    href="/freelancer/dashboard"
                    className="flex w-fit items-center gap-2 text-[13px] font-bold text-[#788079] transition hover:text-[#294CE8]"
                >
                    <ArrowLeft size={17} />
                    Back to Projects
                </Link>

                {/* Main Project Card */}
                <div className="flex w-full flex-col gap-8 rounded-[25px] border border-[#EAE9E1] bg-white p-5 shadow-sm sm:p-8 lg:p-10">

                    {/* Project Heading */}
                    <div className="flex flex-wrap items-start justify-between gap-6 border-b border-[#EAE9E1] pb-7">
                        <div className="flex min-w-0 flex-1 flex-col gap-3">
                            <div className="flex flex-wrap items-center gap-3">
                                <span className="rounded-full bg-[#EEF1FF] px-3 py-1.5 text-[11px] font-bold text-[#294CE8]">
                                    {project.projectId}
                                </span>

                                <span className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${status === "active"
                                    ? "bg-[#EAF7ED] text-[#39844E]"
                                    : status === "completed"
                                        ? "bg-[#EEF1FF] text-[#294CE8]"
                                        : "bg-red-50 text-red-600"
                                    }`}>
                                    {status.charAt(0).toUpperCase() + status.slice(1)}
                                </span>
                            </div>

                            <h1 className="font-['Montserrat',sans-serif] text-[26px] font-extrabold leading-tight tracking-[-0.8px] text-[#19251F] sm:text-[36px]">
                                {project.projectTitle}
                            </h1>

                            <p className="text-[14px] text-[#788079]">
                                Posted by{" "}
                                <span className="font-bold text-[#19251F]">
                                    {clientName}
                                </span>
                            </p>
                        </div>

                        {/* Budget */}
                        <div className="flex min-w-[190px] flex-col gap-2 rounded-[18px] border border-[#DCE4FF] bg-[#EEF1FF] p-5">
                            <p className="text-[12px] font-semibold text-[#788079]">
                                Project Budget
                            </p>

                            <p className="flex items-center gap-1 text-[19px] font-extrabold text-[#294CE8]">
                                <IndianRupee size={19} />
                                {formatMoney(project.minBudget)} - {formatMoney(project.maxBudget)}
                            </p>
                        </div>
                    </div>

                    {/* Two Column Layout */}
                    <div className="flex w-full flex-col gap-9 lg:flex-row">

                        {/* Left Content */}
                        <div className="flex min-w-0 flex-[2] flex-col gap-8">

                            {/* Description */}
                            <section className="flex flex-col gap-4">
                                <h2 className="flex items-center gap-2 text-[19px] font-extrabold text-[#19251F]">
                                    <FileText size={20} className="text-[#294CE8]" />
                                    Project Description
                                </h2>

                                <p className="whitespace-pre-line text-[14px] leading-8 text-[#59635B]">
                                    {project.projectDescription}
                                </p>
                            </section>

                            {/* Required Skills */}
                            <section className="flex flex-col gap-3">
                                <h2 className="text-[19px] font-extrabold text-[#19251F]">
                                    Required Skills
                                </h2>

                                <p className="text-[13px] text-[#9AA09A]">
                                    Required skills have not been added for this project yet.
                                </p>
                            </section>

                            {/* Project Details */}
                            <section className="flex flex-col gap-4">
                                <h2 className="text-[19px] font-extrabold text-[#19251F]">
                                    Project Details
                                </h2>

                                <div className="flex w-full flex-wrap gap-4">

                                    <div className="flex min-w-[180px] flex-1 items-center gap-4 rounded-[16px] border border-[#EAE9E1] bg-[#F8F7F2] p-5">
                                        <div className="flex aspect-square w-[43px] items-center justify-center rounded-xl bg-[#EEF1FF] text-[#294CE8]">
                                            <BriefcaseBusiness size={21} />
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <p className="text-[11px] text-[#87918A]">
                                                Project ID
                                            </p>
                                            <p className="text-[13px] font-bold text-[#19251F]">
                                                {project.projectId}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex min-w-[180px] flex-1 items-center gap-4 rounded-[16px] border border-[#EAE9E1] bg-[#F8F7F2] p-5">
                                        <div className="flex aspect-square w-[43px] items-center justify-center rounded-xl bg-[#EEF1FF] text-[#294CE8]">
                                            <Clock size={21} />
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <p className="text-[11px] text-[#87918A]">
                                                Duration
                                            </p>
                                            <p className="text-[13px] font-bold text-[#19251F]">
                                                {getDuration(project.projectDeadline, project.createdAt)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex min-w-[180px] flex-1 items-center gap-4 rounded-[16px] border border-[#EAE9E1] bg-[#F8F7F2] p-5">
                                        <div className="flex aspect-square w-[43px] items-center justify-center rounded-xl bg-[#EEF1FF] text-[#294CE8]">
                                            <CalendarDays size={21} />
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <p className="text-[11px] text-[#87918A]">
                                                Deadline
                                            </p>
                                            <p className="text-[13px] font-bold text-[#19251F]">
                                                {formatDate(project.projectDeadline)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex min-w-[180px] flex-1 items-center gap-4 rounded-[16px] border border-[#EAE9E1] bg-[#F8F7F2] p-5">
                                        <div className="flex aspect-square w-[43px] items-center justify-center rounded-xl bg-[#EEF1FF] text-[#294CE8]">
                                            <Send size={21} />
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <p className="text-[11px] text-[#87918A]">
                                                Proposals
                                            </p>
                                            <p className="text-[13px] font-bold text-[#19251F]">
                                                {project.proposalCount || 0}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* Right Sidebar */}
                        <aside className="flex min-w-0 flex-1 flex-col gap-5 border-t border-[#EAE9E1] pt-7 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">

                            <h2 className="text-[19px] font-extrabold text-[#19251F]">
                                About the Client
                            </h2>

                            <div className="flex flex-col gap-4 rounded-[18px] border border-[#EAE9E1] bg-[#F8F7F2] p-5">
                                <div className="flex aspect-square w-[55px] items-center justify-center rounded-full bg-[#294CE8] text-[19px] font-extrabold text-white">
                                    {clientName.charAt(0).toUpperCase()}
                                </div>

                                <div className="flex flex-col gap-1">
                                    <h3 className="text-[16px] font-extrabold text-[#19251F]">
                                        {clientName}
                                    </h3>

                                    <p className="text-[12px] text-[#788079]">
                                        Project Client
                                    </p>
                                </div>

                                {project.client?.email && (
                                    <p className="break-all border-t border-[#EAE9E1] pt-3 text-[12px] text-[#788079]">
                                        {project.client.email}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-col gap-3 rounded-[18px] border border-[#DCE4FF] bg-[#EEF1FF] p-5">
                                <h3 className="text-[15px] font-extrabold text-[#19251F]">
                                    Interested in this project?
                                </h3>

                                <p className="text-[12px] leading-6 text-[#788079]">
                                    Send your proposal to the client and explain how you can help complete this project.
                                </p>


                                {hasSubmitted ? (
                                    <button
                                        type="button"
                                        disabled
                                        className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-[#B8E5C3] bg-[#EAF7ED] px-5 py-3.5 text-[13px] font-bold text-[#278344]"
                                    >
                                        <CheckCircle2 size={17} />
                                        Submitted
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={status !== "active"}
                                        onClick={() => {
                                            setProposalError("");
                                            setProposalMessage("");
                                            setBidAmount("");
                                            setDeliveryTime("");
                                            setCoverLetter("");
                                            setShowProposalModal(true);
                                        }}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#294CE8] px-5 py-3.5 text-[13px] font-bold text-white transition hover:bg-[#1D3AC4] disabled:cursor-not-allowed disabled:bg-[#A9B3D9]"
                                    >
                                        <Send size={17} />
                                        {status === "active" ? "Send Proposal" : "Project Unavailable"}
                                    </button>
                                )}

                                <p className="text-center text-[11px] text-[#87918A]">
                                    Submit your proposal to this client.
                                </p>
                            </div>

                            <div className="flex items-center gap-2 text-[11px] text-[#87918A]">
                                <CheckCircle2 size={15} className="text-[#4A9C62]" />
                                Project information is loaded from Workora.
                            </div>
                        </aside>
                    </div>
                </div>
            </section>

            {/* Proposal Success Message */}
            {proposalMessage && (
                <div className="fixed right-5 top-5 z-[110] rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-[14px] font-semibold text-green-700 shadow-lg">
                    {proposalMessage}
                </div>
            )}

            {/* Proposal Modal */}
            {showProposalModal && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#19251F]/60 px-4 py-6 backdrop-blur-sm"
                    onClick={() => setShowProposalModal(false)}
                >
                    <div
                        className="my-auto flex w-full max-w-[650px] flex-col overflow-hidden rounded-[22px] border border-[#EAE9E1] bg-white shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        {hasSubmitted ? (
                            <button
                                type="button"
                                disabled
                                className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-[#B8E5C3] bg-[#EAF7ED] px-5 py-3.5 text-[13px] font-bold text-[#278344]"
                            >
                                <CheckCircle2 size={17} />
                                Submitted
                            </button>
                        ) : (
                            <button
                                type="button"
                                disabled={status !== "active"}
                                onClick={() => {
                                    setProposalError("");
                                    setProposalMessage("");
                                    setBidAmount("");
                                    setDeliveryTime("");
                                    setCoverLetter("");
                                    setShowProposalModal(true);
                                }}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#294CE8] px-5 py-3.5 text-[13px] font-bold text-white transition hover:bg-[#1D3AC4] disabled:cursor-not-allowed disabled:bg-[#A9B3D9]"
                            >
                                <Send size={17} />
                                {status === "active" ? "Send Proposal" : "Project Unavailable"}
                            </button>
                        )}

                        <form
                            onSubmit={handleProposalSubmit}
                            className="flex flex-col gap-5 p-5 sm:p-6"
                        >
                            {/* Company Name */}
                            <div className="flex flex-col gap-2">
                                <label className="text-[13px] font-bold text-[#19251F]">
                                    Company Name
                                </label>

                                <input
                                    type="text"
                                    value={project.companyOrganization || clientName}
                                    readOnly
                                    className="w-full rounded-xl border border-[#EAE9E1] bg-[#F8F7F2] px-4 py-3.5 text-[14px] text-[#788079] outline-none"
                                />
                            </div>

                            {/* Project */}
                            <div className="flex flex-col gap-2">
                                <label className="text-[13px] font-bold text-[#19251F]">
                                    Project
                                </label>

                                <input
                                    type="text"
                                    value={project.projectTitle}
                                    readOnly
                                    className="w-full rounded-xl border border-[#EAE9E1] bg-[#F8F7F2] px-4 py-3.5 text-[14px] text-[#788079] outline-none"
                                />
                            </div>

                            {/* Bid and Delivery */}
                            <div className="flex flex-col gap-4 sm:flex-row">
                                <div className="flex min-w-0 flex-1 flex-col gap-2">
                                    <label className="text-[13px] font-bold text-[#19251F]">
                                        Your Bid Amount (₹)
                                    </label>

                                    <input
                                        type="number"
                                        min="1"
                                        value={bidAmount}
                                        onChange={(e) => setBidAmount(e.target.value)}
                                        placeholder={`${formatMoney(project.minBudget)} - ${formatMoney(project.maxBudget)}`}
                                        className="w-full rounded-xl border border-[#DEDED6] bg-white px-4 py-3.5 text-[14px] text-[#19251F] outline-none focus:border-[#294CE8]"
                                        required
                                    />

                                    <p className="text-[11px] text-[#87918A]">
                                        Client budget: ₹{formatMoney(project.minBudget)} – ₹{formatMoney(project.maxBudget)}
                                    </p>
                                </div>

                                <div className="flex min-w-0 flex-1 flex-col gap-2">
                                    <label className="text-[13px] font-bold text-[#19251F]">
                                        Delivery Time (Days)
                                    </label>

                                    <input
                                        type="number"
                                        min="1"
                                        value={deliveryTime}
                                        onChange={(e) => setDeliveryTime(e.target.value)}
                                        placeholder="e.g. 20"
                                        className="w-full rounded-xl border border-[#DEDED6] bg-white px-4 py-3.5 text-[14px] text-[#19251F] outline-none focus:border-[#294CE8]"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Cover Letter */}
                            <div className="flex flex-col gap-2">
                                <div className="flex items-center justify-between gap-3">
                                    <label className="text-[13px] font-bold text-[#19251F]">
                                        Cover Letter
                                    </label>

                                    <span className="text-[11px] text-[#87918A]">
                                        {coverLetter.length}/500
                                    </span>
                                </div>

                                <textarea
                                    value={coverLetter}
                                    onChange={(e) =>
                                        setCoverLetter(e.target.value.slice(0, 500))
                                    }
                                    placeholder="Explain why you are the right freelancer for this project..."
                                    rows={5}
                                    maxLength={500}
                                    className="w-full resize-y rounded-xl border border-[#DEDED6] bg-white px-4 py-3.5 text-[14px] leading-6 text-[#19251F] outline-none placeholder:text-[#A0A69F] focus:border-[#294CE8]"
                                    required
                                />

                                <p className="text-[11px] text-[#87918A]">
                                    Minimum 20 characters and maximum 500 characters.
                                </p>
                            </div>

                            {/* Error */}
                            {proposalError && (
                                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-600">
                                    {proposalError}
                                </div>
                            )}

                            {/* Buttons */}
                            <div className="flex flex-col-reverse gap-3 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={() => setShowProposalModal(false)}
                                    className="flex flex-1 items-center justify-center rounded-xl border border-[#DEDED6] px-5 py-3.5 text-[13px] font-bold text-[#59635B] transition hover:bg-[#F8F7F2]"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex flex-[1.5] items-center justify-center gap-2 rounded-xl bg-[#294CE8] px-5 py-3.5 text-[13px] font-bold text-white transition hover:bg-[#1D3AC4] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <Send size={16} />
                                    {submitting ? "Submitting..." : "Submit Proposal"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </main>
    );
}
export default function ProjectDetailsPage() {
    return (
        <Suspense
            fallback={
                <main className="flex min-h-screen items-center justify-center bg-[#F8F7F2]">
                    <p className="text-[14px] font-semibold text-[#294CE8]">
                        Loading project...
                    </p>
                </main>
            }
        >
            <ProjectDetailsContent />
        </Suspense>
    );
}