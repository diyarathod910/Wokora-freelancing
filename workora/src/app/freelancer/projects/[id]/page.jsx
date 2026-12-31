
"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
    ArrowLeft,
    BriefcaseBusiness,
    CalendarDays,
    Clock,
    IndianRupee,
    CheckCircle2,
    Send,
    UserRound,
    FileText,
    RefreshCw,
} from "lucide-react";

import FreelancerNavbar from "../../../components/FreelancerNavbar";
import { clientApi } from "../../../lib/api";

function MyProjectDetailsContent() {
    const params = useParams();
    const router = useRouter();

    const [proposal, setProposal] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingProgress, setUpdatingProgress] = useState(false);

    useEffect(() => {
        if (params.id) fetchDetails();
    }, [params.id]);

    async function fetchDetails() {
        try {
            setLoading(true);
            setError("");

            const data = await clientApi(
                `/api/proposals/my/${params.id}`,
                { method: "GET" }
            );

            setProposal(data.proposal);
        } catch (err) {
            console.error(err);
            setError(err.message || "Unable to load project details.");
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
            month: "long",
            year: "numeric",
        });
    }

    async function updateProgress(percentage) {
        try {
            setUpdatingProgress(true);
            setError("");

            const projectId = proposal?.project?._id;

            if (!projectId) {
                throw new Error("Project ID not found.");
            }

            const data = await clientApi(
                `/api/projects/${projectId}/progress`,
                {
                    method: "PATCH",
                    body: JSON.stringify({
                        percentage: percentage
                    })
                }
            );

            // Update the project data shown on the page
            setProposal((previous) => ({
                ...previous,
                project: {
                    ...previous.project,
                    developmentProgress: data.project.developmentProgress,
                    progressHistory: data.project.progressHistory,
                    status: data.project.status
                }
            }));

        } catch (err) {
            console.error("Progress update error:", err);
            setError(err.message || "Unable to update progress.");
        } finally {
            setUpdatingProgress(false);
        }
    }

    function formatMoney(amount) {
        return Number(amount || 0).toLocaleString("en-IN");
    }

    const project = proposal?.project;

    const clientName =
        project?.companyOrganization ||
        project?.client?.companyName ||
        `${project?.client?.firstName || ""} ${project?.client?.lastName || ""}`.trim() ||
        "Client";

    const statusStyle = {
        pending: "bg-[#FFF5E5] text-[#C58A27]",
        accepted: "bg-[#EAF7ED] text-[#278344]",
        rejected: "bg-red-50 text-red-600",
    };

    if (loading) {
        return (
            <main className="min-h-screen bg-[#F8F7F2]">
                <FreelancerNavbar active="Projects" />
                <div className="flex justify-center gap-3 py-24">
                    <RefreshCw className="animate-spin text-[#294CE8]" />
                    <p className="text-[14px] text-[#788079]">Loading details...</p>
                </div>
            </main>
        );
    }

    if (error || !project) {
        return (
            <main className="min-h-screen bg-[#F8F7F2]">
                <FreelancerNavbar active="Projects" />
                <div className="mx-auto flex max-w-[700px] flex-col items-center gap-4 px-5 py-20 text-center">
                    <h2 className="text-[22px] font-extrabold text-[#19251F]">
                        Project details unavailable
                    </h2>
                    <p className="text-[14px] text-[#788079]">{error}</p>
                    <Link
                        href="/freelancer/projects"
                        className="rounded-full bg-[#294CE8] px-6 py-3 text-[13px] font-bold text-white"
                    >
                        Back to My Projects
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#F8F7F2]">
            <FreelancerNavbar active="Projects" />

            <section className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-[5%] py-9">
                <Link
                    href="/freelancer/projects"
                    className="flex w-fit items-center gap-2 text-[13px] font-bold text-[#788079] hover:text-[#294CE8]"
                >
                    <ArrowLeft size={17} />
                    Back to My Projects
                </Link>

                <div className="flex flex-col gap-7 rounded-[22px] border border-[#EAE9E1] bg-white p-5 shadow-sm sm:p-8">

                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EAE9E1] pb-6">
                        <div className="flex flex-col gap-3">
                            <span className="w-fit rounded-full bg-[#EEF1FF] px-3 py-1.5 text-[11px] font-bold text-[#294CE8]">
                                {project.projectId || "Project"}
                            </span>

                            <h1 className="text-[27px] font-extrabold text-[#19251F] sm:text-[35px]">
                                {project.projectTitle}
                            </h1>

                            <p className="text-[13px] text-[#788079]">
                                Posted by <strong className="text-[#19251F]">{clientName}</strong>
                            </p>
                        </div>

                        <span className={`rounded-full px-4 py-2 text-[12px] font-bold capitalize ${statusStyle[proposal.status] || statusStyle.pending}`}>
                            {proposal.status}
                        </span>
                    </div>

                    <div className="flex flex-col gap-8 lg:flex-row">
                        <div className="flex min-w-0 flex-[2] flex-col gap-8">

                            <section className="flex flex-col gap-3">
                                <h2 className="flex items-center gap-2 text-[19px] font-extrabold text-[#19251F]">
                                    <FileText className="text-[#294CE8]" />
                                    Project Description
                                </h2>
                                <p className="whitespace-pre-line text-[14px] leading-8 text-[#59635B]">
                                    {project.projectDescription}
                                </p>
                            </section>

                            <section className="flex flex-col gap-4">
                                <h2 className="text-[19px] font-extrabold text-[#19251F]">
                                    Project Information
                                </h2>

                                <div className="flex flex-wrap gap-3">
                                    <div className="flex min-w-[170px] flex-1 items-center gap-3 rounded-xl bg-[#F8F7F2] p-4">
                                        <IndianRupee className="text-[#294CE8]" />
                                        <div>
                                            <p className="text-[11px] text-[#87918A]">Client Budget</p>
                                            <p className="text-[14px] font-bold text-[#19251F]">
                                                ₹{formatMoney(project.minBudget)} - ₹{formatMoney(project.maxBudget)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex min-w-[170px] flex-1 items-center gap-3 rounded-xl bg-[#F8F7F2] p-4">
                                        <CalendarDays className="text-[#294CE8]" />
                                        <div>
                                            <p className="text-[11px] text-[#87918A]">Deadline</p>
                                            <p className="text-[14px] font-bold text-[#19251F]">
                                                {formatDate(project.projectDeadline)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <section className="flex flex-col gap-4">
                                <h2 className="text-[19px] font-extrabold text-[#19251F]">
                                    Your Submitted Proposal
                                </h2>

                                <div className="flex flex-wrap gap-3">
                                    <div className="flex min-w-[170px] flex-1 flex-col gap-2 rounded-xl border border-[#DCE4FF] bg-[#EEF1FF] p-5">
                                        <p className="text-[12px] text-[#788079]">Your Bid</p>
                                        <p className="text-[23px] font-extrabold text-[#294CE8]">
                                            ₹{formatMoney(proposal.bidAmount)}
                                        </p>
                                    </div>

                                    <div className="flex min-w-[170px] flex-1 flex-col gap-2 rounded-xl border border-[#EAE9E1] bg-[#F8F7F2] p-5">
                                        <p className="text-[12px] text-[#788079]">Delivery Time</p>
                                        <p className="text-[23px] font-extrabold text-[#19251F]">
                                            {proposal.deliveryTime} Days
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-3 rounded-xl border border-[#EAE9E1] bg-white p-5">
                                    <h3 className="text-[14px] font-extrabold text-[#19251F]">
                                        Your Cover Letter
                                    </h3>
                                    <p className="whitespace-pre-line text-[13px] leading-7 text-[#59635B]">
                                        {proposal.coverLetter}
                                    </p>
                                </div>

                                <p className="text-[12px] text-[#87918A]">
                                    Submitted on {formatDate(proposal.createdAt)}
                                </p>
                            </section>
                        </div>

                        <aside className="flex min-w-0 flex-1 flex-col gap-4 border-t border-[#EAE9E1] pt-6 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                            <h2 className="text-[19px] font-extrabold text-[#19251F]">
                                About the Client
                            </h2>

                            <div className="flex flex-col gap-3 rounded-[17px] bg-[#F8F7F2] p-5">
                                <div className="flex aspect-square w-[52px] items-center justify-center rounded-full bg-[#294CE8] text-white">
                                    <UserRound size={25} />
                                </div>

                                <h3 className="text-[16px] font-extrabold text-[#19251F]">
                                    {clientName}
                                </h3>

                                {project.client?.email && (
                                    <p className="break-all text-[12px] text-[#788079]">
                                        {project.client.email}
                                    </p>
                                )}

                                {project.client?.location && (
                                    <p className="text-[12px] text-[#788079]">
                                        {project.client.location}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-col gap-2 rounded-[17px] border border-[#DCE4FF] bg-[#EEF1FF] p-5">
                                <h3 className="text-[14px] font-extrabold text-[#19251F]">
                                    Proposal Status
                                </h3>
                                <p className="text-[13px] leading-6 text-[#788079]">
                                    {proposal.status === "accepted"
                                        ? "Congratulations! Your proposal has been accepted."
                                        : proposal.status === "rejected"
                                            ? "The client has rejected this proposal."
                                            : "Your proposal has been sent. Wait for the client to respond."}
                                </p>
                                {proposal.status === "accepted" && (
                                    <button
                                        onClick={() => router.push(`/messages/${project._id}?role=freelancer`)}
                                        className="rounded-xl bg-[#2456A6] px-5 py-3 font-semibold text-white hover:bg-[#1D478C]"
                                    >
                                        Open Chat
                                    </button>
                                    
                                )}

                                {/* PROJECT DEVELOPMENT PROGRESS */}
                                {proposal.status === "accepted" && (
                                    <section className="flex flex-col gap-5 rounded-2xl border border-[#EAE9E1] bg-white p-5 sm:p-6">

                                        <div>
                                            <h2 className="text-[19px] font-extrabold text-[#19251F]">
                                                Project Development
                                            </h2>

                                            <p className="mt-1 text-[13px] text-[#788079]">
                                                Update the completion percentage as you work on the project.
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <span className="text-[32px] font-extrabold text-[#294CE8]">
                                                {project.developmentProgress || 0}%
                                            </span>

                                            <span className="rounded-full bg-[#EAF7ED] px-3 py-1.5 text-[11px] font-bold text-[#278344]">
                                                {project.developmentProgress === 100
                                                    ? "Completed"
                                                    : "In Progress"}
                                            </span>
                                        </div>

                                        <div className="h-3 w-full overflow-hidden rounded-full bg-[#EAE9E1]">
                                            <div
                                                className="h-full rounded-full bg-[#294CE8] transition-all duration-500"
                                                style={{
                                                    width: `${project.developmentProgress || 0}%`
                                                }}
                                            />
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            {[0, 25, 50, 75, 100].map((percentage) => {
                                                const current = project.developmentProgress || 0;
                                                const isSelected = current === percentage;
                                                const isDisabled =
                                                    updatingProgress ||
                                                    percentage <= current ||
                                                    project.paymentStatus === "paid";

                                                return (
                                                    <button
                                                        key={percentage}
                                                        type="button"
                                                        disabled={isDisabled}
                                                        onClick={() => updateProgress(percentage)}
                                                        className={`rounded-xl border px-4 py-2.5 text-[13px] font-bold transition ${isSelected
                                                            ? "border-[#294CE8] bg-[#294CE8] text-white"
                                                            : "border-[#DCE4FF] bg-[#EEF1FF] text-[#294CE8] hover:bg-[#DCE4FF]"
                                                            } disabled:cursor-not-allowed disabled:opacity-50`}
                                                    >
                                                        {percentage}%
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {updatingProgress && (
                                            <p className="text-[12px] text-[#294CE8]">
                                                Updating project progress...
                                            </p>
                                        )}

                                        {project.developmentProgress === 100 && (
                                            <div className="rounded-xl bg-[#EAF7ED] p-4">
                                                <p className="font-bold text-[#278344]">
                                                    Project completed successfully!
                                                </p>
                                                <p className="mt-1 text-[12px] text-[#59635B]">
                                                    The client can now proceed with the demo payment.
                                                </p>
                                            </div>
                                        )}
                                        {/* PAYMENT STATUS FOR FREELANCER */}
                                        {project.developmentProgress === 100 && (
                                            <div
                                                className={`flex flex-col gap-2 rounded-xl border p-4 ${project.paymentStatus === "paid"
                                                    ? "border-green-200 bg-green-50"
                                                    : "border-yellow-200 bg-yellow-50"
                                                    }`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <div
                                                        className={`flex h-9 w-9 items-center justify-center rounded-full ${project.paymentStatus === "paid"
                                                            ? "bg-green-100 text-green-600"
                                                            : "bg-yellow-100 text-yellow-600"
                                                            }`}
                                                    >
                                                        {project.paymentStatus === "paid" ? (
                                                            <CheckCircle2 size={20} />
                                                        ) : (
                                                            <Clock size={20} />
                                                        )}
                                                    </div>

                                                    <h3
                                                        className={`text-[15px] font-extrabold ${project.paymentStatus === "paid"
                                                            ? "text-green-700"
                                                            : "text-yellow-700"
                                                            }`}
                                                    >
                                                        {project.paymentStatus === "paid"
                                                            ? "Payment Completed"
                                                            : "Waiting for Client Payment"}
                                                    </h3>
                                                </div>

                                                {project.paymentStatus === "paid" ? (
                                                    <>
                                                        <p className="text-[12px] text-green-700">
                                                            The client has successfully completed the payment.
                                                        </p>

                                                        <p className="text-[17px] font-extrabold text-green-700">
                                                            ₹{formatMoney(project.payment?.amount || 0)}
                                                        </p>

                                                        <p className="text-[11px] text-green-700">
                                                            Paid on: {formatDate(project.payment?.paidAt)}
                                                        </p>
                                                    </>
                                                ) : (
                                                    <p className="text-[12px] leading-6 text-yellow-700">
                                                        Your project is completed. The client has not completed
                                                        the payment yet.
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </section>
                                )}

                            </div>

                        </aside>
                    </div>
                </div>
            </section>
        </main>
    );
}


export default function MyProjectDetailsPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen flex items-center justify-center bg-[#F8F7F2]">
                    <div className="text-center">
                        <div className="w-10 h-10 border-4 border-[#294CE8] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                        <p className="text-gray-600 text-sm">
                            Loading project details...
                        </p>
                    </div>
                </div>
            }
        >
            <MyProjectDetailsContent />
        </Suspense>
    );
}
