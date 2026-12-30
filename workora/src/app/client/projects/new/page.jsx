
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    ArrowLeft,
    BriefcaseBusiness,
    Building2,
    FileText,
    CalendarDays,
    Wallet,
    CheckCircle2,
    Send,
} from "lucide-react";

import ClientNavbar from "../../../components/ClientNavbar";
import { clientApi } from "../../../lib/api";

const initialForm = {
    projectTitle: "",
    companyOrganization: "",
    projectDescription: "",
    minBudget: "",
    maxBudget: "",
    projectDeadline: "",
};

const inputClass =
    "w-full rounded-xl border border-[#DEDED6] bg-white px-4 py-3.5 text-[15px] text-[#19251F] outline-none transition placeholder:text-[#A0A69F] focus:border-[#294CE8] focus:ring-4 focus:ring-[#294CE8]/10";

const labelClass = "text-[14px] font-bold text-[#19251F]";

export default function PostJob() {
    const router = useRouter();

    const [form, setForm] = useState(initialForm);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const [minDate, setMinDate] = useState("");

    useEffect(() => {
        const today = new Date();

        // Set minimum deadline to tomorrow
        today.setDate(today.getDate() + 1);

        const formattedDate = [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0"),
        ].join("-");

        setMinDate(formattedDate);
    }, []);

    function handleChange(e) {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: "",
        }));

        setErrorMessage("");
    }

    function validateForm() {
        const newErrors = {};

        if (!form.projectTitle.trim()) {
            newErrors.projectTitle = "Project title is required.";
        }

        if (!form.companyOrganization.trim()) {
            newErrors.companyOrganization =
                "Company or organization name is required.";
        }

        if (!form.projectDescription.trim()) {
            newErrors.projectDescription =
                "Project description is required.";
        } else if (form.projectDescription.trim().length < 20) {
            newErrors.projectDescription =
                "Description must contain at least 20 characters.";
        }

        if (form.minBudget === "") {
            newErrors.minBudget = "Enter minimum budget.";
        } else if (
            !Number.isFinite(Number(form.minBudget)) ||
            Number(form.minBudget) < 0
        ) {
            newErrors.minBudget = "Enter a valid minimum budget.";
        }

        if (form.maxBudget === "") {
            newErrors.maxBudget = "Enter maximum budget.";
        } else if (
            !Number.isFinite(Number(form.maxBudget)) ||
            Number(form.maxBudget) < 0
        ) {
            newErrors.maxBudget = "Enter a valid maximum budget.";
        }

        if (
            form.minBudget !== "" &&
            form.maxBudget !== "" &&
            Number(form.minBudget) > Number(form.maxBudget)
        ) {
            newErrors.maxBudget =
                "Maximum budget must be greater than or equal to minimum budget.";
        }

        if (!form.projectDeadline) {
            newErrors.projectDeadline = "Please select a deadline.";
        } else if (minDate && form.projectDeadline < minDate) {
            newErrors.projectDeadline = "Please select tomorrow or a later date.";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    }

    async function handleSubmit(e) {
        e.preventDefault();

        setErrorMessage("");

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            await clientApi("/api/projects", {
                method: "POST",
                body: JSON.stringify({
                    ...form,
                    minBudget: Number(form.minBudget),
                    maxBudget: Number(form.maxBudget),
                }),
            });

            setSuccess(true);

            setTimeout(() => {
                router.push("/client/dashboard");
            }, 1800);
        } catch (error) {
            setErrorMessage(
                error.message || "Unable to post your project. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }


    return (
        <main className="flex min-h-screen w-full flex-col bg-[#F8F7F2]">
            <ClientNavbar active="Post Job" />

            <section className="mx-auto flex w-full max-w-[1000px] flex-col gap-7 px-[5%] py-8 sm:py-10">

                {/* Page Heading */}
                <div className="flex flex-col gap-3">
                    <Link
                        href="/client/dashboard"
                        className="flex w-fit items-center gap-2 text-[13px] font-semibold text-[#788079] transition hover:text-[#294CE8]"
                    >
                        <ArrowLeft size={17} />
                        Back to dashboard
                    </Link>

                    <h1 className="font-['Montserrat',sans-serif] text-[30px] font-extrabold tracking-[-1px] text-[#19251F] sm:text-[42px]">
                        Post a Job
                    </h1>

                    <p className="text-[14px] text-[#788079] sm:text-[16px]">
                        Share your project requirements and find the right freelancer
                        for your work.
                    </p>
                </div>

                {/* Form */}
                <form
                    onSubmit={handleSubmit}
                    className="flex w-full flex-col gap-7 rounded-[25px] border border-[#EAE9E1] bg-white p-5 shadow-sm sm:p-8"
                >
                    {/* Project Title */}
                    <div className="flex w-full flex-col gap-2">
                        <label htmlFor="projectTitle" className={labelClass}>
                            Project Title <span className="text-red-500">*</span>
                        </label>

                        <div className="flex items-center gap-3 rounded-xl border border-[#DEDED6] px-4 focus-within:border-[#294CE8] focus-within:ring-4 focus-within:ring-[#294CE8]/10">
                            <BriefcaseBusiness
                                size={19}
                                className="shrink-0 text-[#87918A]"
                            />

                            <input
                                id="projectTitle"
                                name="projectTitle"
                                value={form.projectTitle}
                                onChange={handleChange}
                                placeholder="e.g. Build a responsive e-commerce website"
                                className="w-full py-3.5 text-[15px] outline-none"
                            />
                        </div>

                        {errors.projectTitle && (
                            <p className="text-[12px] text-red-600">
                                {errors.projectTitle}
                            </p>
                        )}
                    </div>

                    {/* Company */}
                    <div className="flex w-full flex-col gap-2">
                        <label htmlFor="companyOrganization" className={labelClass}>
                            Company / Organization
                            <span className="text-red-500"> *</span>
                        </label>

                        <div className="flex items-center gap-3 rounded-xl border border-[#DEDED6] px-4 focus-within:border-[#294CE8] focus-within:ring-4 focus-within:ring-[#294CE8]/10">
                            <Building2
                                size={19}
                                className="shrink-0 text-[#87918A]"
                            />

                            <input
                                id="companyOrganization"
                                name="companyOrganization"
                                value={form.companyOrganization}
                                onChange={handleChange}
                                placeholder="Enter company or organization name"
                                className="w-full py-3.5 text-[15px] outline-none"
                            />
                        </div>

                        {errors.companyOrganization && (
                            <p className="text-[12px] text-red-600">
                                {errors.companyOrganization}
                            </p>
                        )}
                    </div>

                    {/* Description */}
                    <div className="flex w-full flex-col gap-2">
                        <label htmlFor="projectDescription" className={labelClass}>
                            Project Description
                            <span className="text-red-500"> *</span>
                        </label>

                        <div className="flex items-start gap-3 rounded-xl border border-[#DEDED6] px-4 focus-within:border-[#294CE8] focus-within:ring-4 focus-within:ring-[#294CE8]/10">
                            <FileText
                                size={19}
                                className="mt-4 shrink-0 text-[#87918A]"
                            />

                            <textarea
                                id="projectDescription"
                                name="projectDescription"
                                rows={7}
                                value={form.projectDescription}
                                onChange={handleChange}
                                placeholder="Describe your project, requirements, expected work, skills needed, and deliverables..."
                                className="w-full resize-y py-3.5 text-[15px] leading-7 outline-none"
                            />
                        </div>

                        {errors.projectDescription && (
                            <p className="text-[12px] text-red-600">
                                {errors.projectDescription}
                            </p>
                        )}

                        <p className="text-[12px] text-[#9AA09A]">
                            Provide at least 20 characters describing your project.
                        </p>
                    </div>

                    {/* Budget Range */}
                    <div className="flex w-full flex-col gap-3">
                        <label className={labelClass}>
                            Budget Range <span className="text-red-500">*</span>
                        </label>

                        <div className="flex w-full flex-wrap gap-5">
                            <div className="flex min-w-0 flex-1 flex-col gap-2">
                                <label
                                    htmlFor="minBudget"
                                    className="text-[13px] font-semibold text-[#788079]"
                                >
                                    Minimum Budget
                                </label>

                                <div className="flex items-center gap-2 rounded-xl border border-[#DEDED6] px-4 focus-within:border-[#294CE8] focus-within:ring-4 focus-within:ring-[#294CE8]/10">
                                    <Wallet
                                        size={18}
                                        className="shrink-0 text-[#87918A]"
                                    />

                                    <input
                                        id="minBudget"
                                        name="minBudget"
                                        type="number"
                                        min="0"
                                        step="any"
                                        value={form.minBudget}
                                        onChange={handleChange}
                                        placeholder="e.g. 5000"
                                        className="w-full min-w-0 py-3.5 text-[15px] outline-none"
                                    />
                                </div>

                                {errors.minBudget && (
                                    <p className="text-[12px] text-red-600">
                                        {errors.minBudget}
                                    </p>
                                )}
                            </div>

                            <div className="flex min-w-0 flex-1 flex-col gap-2">
                                <label
                                    htmlFor="maxBudget"
                                    className="text-[13px] font-semibold text-[#788079]"
                                >
                                    Maximum Budget
                                </label>

                                <div className="flex items-center gap-2 rounded-xl border border-[#DEDED6] px-4 focus-within:border-[#294CE8] focus-within:ring-4 focus-within:ring-[#294CE8]/10">
                                    <Wallet
                                        size={18}
                                        className="shrink-0 text-[#87918A]"
                                    />

                                    <input
                                        id="maxBudget"
                                        name="maxBudget"
                                        type="number"
                                        min="0"
                                        step="any"
                                        value={form.maxBudget}
                                        onChange={handleChange}
                                        placeholder="e.g. 15000"
                                        className="w-full min-w-0 py-3.5 text-[15px] outline-none"
                                    />
                                </div>

                                {errors.maxBudget && (
                                    <p className="text-[12px] text-red-600">
                                        {errors.maxBudget}
                                    </p>
                                )}
                            </div>
                        </div>

                        <p className="text-[12px] text-[#9AA09A]">
                            Enter your budget in your preferred currency.
                            Minimum budget cannot exceed maximum budget.
                        </p>
                    </div>

                    {/* Deadline */}
                    <div className="flex w-full flex-col gap-2">
                        <label htmlFor="projectDeadline" className={labelClass}>
                            Project Deadline <span className="text-red-500">*</span>
                        </label>

                        <div className="flex items-center gap-3 rounded-xl border border-[#DEDED6] px-4 focus-within:border-[#294CE8] focus-within:ring-4 focus-within:ring-[#294CE8]/10">
                            <CalendarDays
                                size={19}
                                className="shrink-0 text-[#87918A]"
                            />

                            <input
                                id="projectDeadline"
                                name="projectDeadline"
                                type="date"
                                min={minDate}
                                value={form.projectDeadline}
                                onChange={handleChange}
                                className="w-full py-3.5 text-[15px] outline-none"
                            />
                        </div>

                        {errors.projectDeadline && (
                            <p className="text-[12px] text-red-600">
                                {errors.projectDeadline}
                            </p>
                        )}
                    </div>

                    {/* Backend Error */}
                    {errorMessage && (
                        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-600">
                            {errorMessage}
                        </div>
                    )}

                    {/* Submit Button */}
                    <div className="flex flex-wrap justify-end gap-3 border-t border-[#EAE9E1] pt-6">
                        <button
                            type="button"
                            onClick={() => router.push("/client/dashboard")}
                            className="rounded-full border border-[#DEDED6] bg-white px-7 py-3.5 text-[14px] font-bold text-[#59635B] transition hover:bg-[#F0EFE9]"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center justify-center gap-2 rounded-full bg-[#294CE8] px-8 py-3.5 text-[14px] font-bold text-white transition hover:bg-[#1D3AC4] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Send size={17} />
                            {loading ? "Posting..." : "Post Job"}
                        </button>
                    </div>
                </form>
            </section>

            {/* Success Popup */}
            {success && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-5">
                    <div className="flex w-full max-w-[420px] flex-col items-center gap-4 rounded-[25px] bg-white p-8 text-center shadow-2xl">
                        <div className="flex aspect-square w-[75px] items-center justify-center rounded-full bg-green-100 text-green-600">
                            <CheckCircle2 size={42} />
                        </div>

                        <h2 className="font-['Montserrat',sans-serif] text-[23px] font-extrabold text-[#19251F]">
                            Job Posted Successfully!
                        </h2>

                        <p className="text-[14px] leading-6 text-[#788079]">
                            Your project has been saved successfully.
                            Redirecting you to your dashboard...
                        </p>

                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAE9E1]">
                            <div className="h-full w-full animate-pulse rounded-full bg-green-500" />
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
