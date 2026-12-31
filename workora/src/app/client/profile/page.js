"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    UserRound,
    Mail,
    Phone,
    MapPin,
    Building2,
    Globe,
    BriefcaseBusiness,
    Wallet,
    FileText,
    Pencil,
    LogOut,
    Save,
    ArrowLeft,
    CheckCircle2,
    FolderPlus,

    Clock,

} from "lucide-react";
import Link from "next/link";
import ClientNavbar from "../../components/ClientNavbar";
import { clientApi } from "../../lib/api";
import { clearAuthSession } from "../../lib/auth";

const initialForm = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    location: "",
    companyName: "",
    companyWebsite: "",
    clientType: "",
    industry: "",
    projectBudget: "",
    about: "",
};

const inputClass =
    "w-full min-w-0 rounded-xl border border-[#DEDED6] bg-white px-4 py-3.5 text-[15px] text-[#19251F] outline-none transition placeholder:text-[#A0A69F] focus:border-[#294CE8] focus:ring-4 focus:ring-[#294CE8]/10 disabled:cursor-not-allowed disabled:bg-[#F4F3EF] disabled:text-[#66716B]";

const labelClass = "text-[14px] font-bold text-[#19251F] sm:text-[15px]";

/* Keep these components outside ClientProfile.
   This prevents inputs from losing focus while typing. */

function InputField({
    label,
    name,
    placeholder,
    icon: Icon,
    type = "text",
    value,
    onChange,
    disabled,
    error,
    required = false,
}) {
    return (
        <div className="flex min-w-0 w-full flex-col gap-2 sm:flex-1 sm:basis-[46%]">
            <label htmlFor={name} className={labelClass}>
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </label>

            <div
                className={`flex w-full items-center gap-3 rounded-xl border bg-white px-4 transition focus-within:border-[#294CE8] focus-within:ring-4 focus-within:ring-[#294CE8]/10 ${error ? "border-red-400" : "border-[#DEDED6]"
                    }`}
            >
                {Icon && (
                    <Icon size={19} className="shrink-0 text-[#87918A]" />
                )}

                <input
                    id={name}
                    name={name}
                    type={type}
                    min={type === "number" ? "0" : undefined}
                    step={type === "number" ? "any" : undefined}
                    placeholder={placeholder}
                    value={value ?? ""}
                    onChange={onChange}
                    disabled={disabled}
                    required={required}
                    className="w-full min-w-0 bg-transparent py-3.5 text-[15px] outline-none placeholder:text-[#A0A69F] disabled:text-[#66716B]"
                />
            </div>

            {error && (
                <p className="text-[12px] font-medium text-red-600">{error}</p>
            )}
        </div>
    );
}

function SelectField({
    label,
    name,
    options,
    placeholder,
    value,
    onChange,
    disabled,
    error,
    required = false,
}) {
    return (
        <div className="flex min-w-0 w-full flex-col gap-2 sm:flex-1 sm:basis-[46%]">
            <label htmlFor={name} className={labelClass}>
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </label>

            <select
                id={name}
                name={name}
                value={value ?? ""}
                onChange={onChange}
                disabled={disabled}
                required={required}
                className={`${inputClass} ${error ? "border-red-400" : ""}`}
            >
                <option value="">{placeholder}</option>

                {options.map((option) => (
                    <option key={option} value={option}>
                        {option.charAt(0).toUpperCase() + option.slice(1)}
                    </option>
                ))}
            </select>

            {error && (
                <p className="text-[12px] font-medium text-red-600">{error}</p>
            )}
        </div>
    );
}

function SectionHeading({
    icon: Icon,
    title,
    description,
    tone = "blue",
}) {
    const iconStyle =
        tone === "green"
            ? "bg-[#E8F6E8] text-[#4A9C62]"
            : tone === "purple"
                ? "bg-[#F1ECFF] text-[#7652C8]"
                : "bg-[#EEF1FF] text-[#294CE8]";

    return (
        <div className="flex items-center gap-4 border-b border-[#EAE9E1] pb-5">
            <div className={`rounded-xl p-3 ${iconStyle}`}>
                <Icon size={22} />
            </div>

            <div className="flex flex-col gap-1">
                <h2 className="font-['Montserrat',sans-serif] text-[19px] font-extrabold text-[#19251F] sm:text-[22px]">
                    {title}
                </h2>

                <p className="text-[13px] text-[#788079] sm:text-[14px]">
                    {description}
                </p>
            </div>
        </div>
    );
}

export default function ClientProfile() {
    const router = useRouter();

    const [form, setForm] = useState(initialForm);
    const [editing, setEditing] = useState(true);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const [projects, setProjects] = useState([]);
    const [loadingProjects, setLoadingProjects] = useState(true);

    useEffect(() => {
        async function fetchProfile() {
            try {
                const data = await clientApi("/api/client/profile");
                const profile = data.profile || {};

                setForm({
                    ...initialForm,
                    ...profile,
                    firstName: profile.firstName || "",
                    lastName: profile.lastName || "",
                });

                setEditing(false);
            } catch (err) {
                setError(err.message || "Unable to load your profile.");
            } finally {
                setLoading(false);
            }
        }

        fetchProfile();
        fetchClientProjects();
    }, []);

    async function fetchClientProjects() {
        try {
            const data = await clientApi("/api/projects/my-projects", {
                method: "GET",
            });

            setProjects(data.projects || []);
        } catch (err) {
            console.error("Unable to load client projects:", err);
        } finally {
            setLoadingProjects(false);
        }
    }

    function handleChange(e) {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        setFieldErrors((prev) => ({
            ...prev,
            [name]: "",
        }));

        setError("");
        setMessage("");
    }

    function validateForm() {
        const errors = {};

        const requiredFields = [
            ["firstName", "First name is required."],
            ["lastName", "Last name is required."],
            ["email", "Email address is required."],
            ["phone", "Phone number is required."],
            ["location", "Location is required."],
            ["clientType", "Please select your client type."],
            ["industry", "Industry is required."],
            ["projectBudget", "Please enter your project budget."],
        ];

        requiredFields.forEach(([field, msg]) => {
            if (!String(form[field] ?? "").trim()) {
                errors[field] = msg;
            }
        });

        if (
            form.email &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
        ) {
            errors.email = "Please enter a valid email address.";
        }

        if (form.phone) {
            const digits = form.phone.replace(/\D/g, "");

            if (digits.length < 7 || digits.length > 15) {
                errors.phone = "Enter a valid phone number (7–15 digits).";
            }
        }

        if (form.companyWebsite.trim()) {
            try {
                const url = new URL(
                    /^https?:\/\//i.test(form.companyWebsite)
                        ? form.companyWebsite
                        : `https://${form.companyWebsite}`
                );

                if (!url.hostname.includes(".")) {
                    throw new Error("Invalid URL");
                }
            } catch {
                errors.companyWebsite = "Enter a valid website URL.";
            }
        }

        if (
            form.projectBudget !== "" &&
            (!Number.isFinite(Number(form.projectBudget)) ||
                Number(form.projectBudget) < 0)
        ) {
            errors.projectBudget =
                "Budget must be a valid amount of 0 or more.";
        }

        if ((form.about || "").length > 1000) {
            errors.about = "About section must be 1000 characters or fewer.";
        }

        setFieldErrors(errors);

        return Object.keys(errors).length === 0;
    }

    async function handleSave(e) {
        e.preventDefault();

        setMessage("");
        setError("");

        if (!validateForm()) {
            setError("Please correct the highlighted fields before saving.");
            return;
        }

        setSaving(true);

        try {
            const data = await clientApi("/api/client/profile", {
                method: "PUT",
                body: JSON.stringify(form),
            });

            setForm((prev) => ({
                ...prev,
                ...(data.profile || {}),
            }));

            setEditing(false);
            setFieldErrors({});
            setMessage("Your profile has been updated successfully.");
        } catch (err) {
            setError(
                err.message || "Unable to save your profile. Please try again."
            );
        } finally {
            setSaving(false);
        }
    }

    function handleLogout() {
        clearAuthSession("client");
        router.push("/login");
    }

    const fullName =
        `${form.firstName} ${form.lastName}`.trim() || "Your Name";
    const totalProjects = projects.length;

    const completedProjects = projects.filter(
        (project) => project.status === "completed"
    ).length;

    const activeProjects = projects.filter(
        (project) =>
            project.status === "active" ||
            project.status === "in-progress"
    ).length;

    const totalSpent = projects
        .filter((project) => project.paymentStatus === "paid")
        .reduce(
            (total, project) =>
                total + (Number(project.payment?.amount) || 0),
            0
        );

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
        }).format(amount);

    if (loading) {
        return (
            <main className="flex min-h-screen w-full items-center justify-center bg-[#F8F7F2] px-[5%]">
                <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-5 text-[15px] font-semibold text-[#59635B] shadow-sm">
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#294CE8] border-t-transparent" />
                    Loading your profile...
                </div>
            </main>
        );
    }

    return (
        <main className="flex min-h-screen w-full flex-col bg-[#F8F7F2]">
            <ClientNavbar active="Profile" />

            <section className="mx-auto flex w-full max-w-[1250px] flex-col gap-8 px-[5%] py-8 sm:py-10 lg:px-[4%]">

                {/* Page Header */}
                <div className="flex w-full flex-wrap items-end justify-between gap-5">
                    <div className="flex flex-col gap-2">
                        <Link
                            href="/client/dashboard"
                            className="flex w-fit items-center gap-2 text-[13px] font-semibold text-[#788079] transition hover:text-[#294CE8]"
                        >
                            <ArrowLeft size={16} />
                            Back to dashboard
                        </Link>

                        <h1 className="font-['Montserrat',sans-serif] text-[30px] font-extrabold tracking-[-1px] text-[#19251F] sm:text-[42px]">
                            My Profile
                        </h1>

                        <p className="text-[14px] text-[#788079] sm:text-[16px]">
                            Keep your personal and business information up to date.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={() => {
                                setEditing((v) => !v);
                                setFieldErrors({});
                                setMessage("");
                                setError("");
                            }}
                            className="flex items-center gap-2 rounded-full border border-[#294CE8] bg-white px-5 py-3 text-[13px] font-bold text-[#294CE8] transition hover:bg-[#EEF1FF]"
                        >
                            <Pencil size={16} />
                            {editing ? "View profile" : "Edit profile"}
                        </button>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex items-center gap-2 rounded-full bg-[#19251F] px-5 py-3 text-[13px] font-bold text-white transition hover:bg-red-600"
                        >
                            <LogOut size={16} />
                            Logout
                        </button>
                    </div>
                </div>

                {/* Client Profile Overview */}
                <div className="flex w-full flex-col gap-6 rounded-[25px] border border-[#EAE9E1] bg-white p-5 shadow-sm sm:p-8 lg:flex-row">

                    {/* Left Side - Profile Picture and Details */}
                    <div className="flex w-full flex-col items-center justify-center gap-5 border-b border-[#EAE9E1] pb-6 text-center lg:w-[38%] lg:border-b-0 lg:border-r lg:pb-0 lg:pr-8">

                        {/* Dummy Profile Picture */}
                        <div className="flex aspect-square w-[180px] items-center justify-center overflow-hidden rounded-full border-[6px] border-[#EEF1FF] bg-[#E8EAFE]">
                            {form.profileImage ? (
                                <img
                                    src={form.profileImage}
                                    alt={fullName}
                                    className="h-full w-full rounded-full object-cover"
                                />
                            ) : (
                                <span className="text-5xl font-extrabold text-[#294CE8]">
                                    {fullName.charAt(0).toUpperCase()}
                                </span>
                            )}
                        </div>

                        <div className="flex flex-col items-center gap-2">
                            <h2 className="font-['Montserrat',sans-serif] text-[25px] font-extrabold text-[#19251F] sm:text-[30px]">
                                {fullName}
                            </h2>

                            <p className="text-[14px] text-[#788079]">
                                {form.email || "client@example.com"}
                            </p>

                            {form.companyName && (
                                <p className="text-[14px] font-semibold text-[#294CE8]">
                                    {form.companyName}
                                </p>
                            )}

                            <span className="mt-2 rounded-full bg-[#E8F6E8] px-4 py-2 text-[12px] font-bold capitalize text-[#4A9C62]">
                                {form.clientType || "Client"}
                            </span>
                        </div>
                    </div>

                    {/* Right Side - Statistics in Column */}
                    <div className="flex w-full flex-col gap-4 lg:w-[62%]">

                        {/* Projects Posted */}
                        <div className="flex w-full items-center gap-5 rounded-2xl border border-[#EAE9E1] bg-[#F8F9FF] p-5 transition hover:border-[#294CE8]">
                            <div className="flex aspect-square w-[55px] shrink-0 items-center justify-center rounded-xl bg-[#E5E9FF] text-[#294CE8]">
                                <FolderPlus size={25} />
                            </div>

                            <div className="flex flex-col gap-1">
                                <p className="text-[13px] font-medium text-[#788079]">
                                    Projects Posted
                                </p>
                                <h3 className="text-[27px] font-extrabold text-[#19251F]">
                                    {loadingProjects ? "..." : totalProjects}
                                </h3>
                            </div>
                        </div>

                        {/* Completed Projects */}
                        <div className="flex w-full items-center gap-5 rounded-2xl border border-[#EAE9E1] bg-[#F7FCF7] p-5 transition hover:border-[#4A9C62]">
                            <div className="flex aspect-square w-[55px] shrink-0 items-center justify-center rounded-xl bg-[#E3F5E6] text-[#4A9C62]">
                                <CheckCircle2 size={25} />
                            </div>

                            <div className="flex flex-col gap-1">
                                <p className="text-[13px] font-medium text-[#788079]">
                                    Completed Projects
                                </p>
                                <h3 className="text-[27px] font-extrabold text-[#19251F]">
                                    {loadingProjects ? "..." : completedProjects}
                                </h3>
                            </div>
                        </div>

                        {/* Active Projects */}
                        <div className="flex w-full items-center gap-5 rounded-2xl border border-[#EAE9E1] bg-[#FFFAF2] p-5 transition hover:border-[#E9A23B]">
                            <div className="flex aspect-square w-[55px] shrink-0 items-center justify-center rounded-xl bg-[#FFF0D8] text-[#D99024]">
                                <Clock size={25} />
                            </div>

                            <div className="flex flex-col gap-1">
                                <p className="text-[13px] font-medium text-[#788079]">
                                    Active Projects
                                </p>
                                <h3 className="text-[27px] font-extrabold text-[#19251F]">
                                    {loadingProjects ? "..." : activeProjects}
                                </h3>
                            </div>
                        </div>

                        {/* Total Spent */}
                        <div className="flex w-full items-center gap-5 rounded-2xl border border-[#EAE9E1] bg-[#FBF8FF] p-5 transition hover:border-[#7652C8]">
                            <div className="flex aspect-square w-[55px] shrink-0 items-center justify-center rounded-xl bg-[#F1ECFF] text-[#7652C8]">
                                <Wallet size={25} />
                            </div>

                            <div className="flex flex-col gap-1">
                                <p className="text-[13px] font-medium text-[#788079]">
                                    Total Spent
                                </p>
                                <h3 className="text-[27px] font-extrabold text-[#19251F]">
                                    {loadingProjects ? "..." : formatCurrency(totalSpent)}
                                </h3>
                            </div>
                        </div>
                    </div>
                </div>
                {/* Feedback Messages */}
                {message && (
                    <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-5 py-3 text-[14px] text-green-700">
                        <CheckCircle2 size={18} />
                        {message}
                    </div>
                )}

                {error && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-[14px] text-red-600">
                        {error}
                    </div>
                )}

                <form
                    onSubmit={handleSave}
                    noValidate
                    className="flex w-full flex-col gap-6"
                >

                    {/* Section 1: Personal Details */}
                    <section className="flex w-full flex-col gap-6 rounded-[25px] border border-[#EAE9E1] bg-white p-5 shadow-sm sm:p-8">
                        <SectionHeading
                            icon={UserRound}
                            title="Personal Details"
                            description="Tell us how freelancers can identify and contact you."
                        />

                        <div className="flex w-full flex-wrap gap-x-5 gap-y-5">
                            <InputField
                                label="First name"
                                name="firstName"
                                placeholder="Enter first name"
                                icon={UserRound}
                                value={form.firstName}
                                onChange={handleChange}
                                disabled={false}
                                error={fieldErrors.firstName}
                                required
                            />

                            <InputField
                                label="Last name"
                                name="lastName"
                                placeholder="Enter last name"
                                icon={UserRound}
                                value={form.lastName}
                                onChange={handleChange}
                                disabled={false}
                                error={fieldErrors.lastName}
                                required
                            />

                            <InputField
                                label="Email address"
                                name="email"
                                placeholder="you@example.com"
                                icon={Mail}
                                type="email"
                                value={form.email}
                                onChange={handleChange}
                                disabled={false}
                                error={fieldErrors.email}
                                required
                            />

                            <InputField
                                label="Phone number"
                                name="phone"
                                placeholder="Enter phone number"
                                icon={Phone}
                                type="tel"
                                value={form.phone}
                                onChange={handleChange}
                                disabled={false}
                                error={fieldErrors.phone}
                                required
                            />

                            <InputField
                                label="Location"
                                name="location"
                                placeholder="City, Country"
                                icon={MapPin}
                                value={form.location}
                                onChange={handleChange}
                                disabled={false}
                                error={fieldErrors.location}
                                required
                            />
                        </div>
                    </section>

                    {/* Section 2: Client Information */}
                    <section className="flex w-full flex-col gap-6 rounded-[25px] border border-[#EAE9E1] bg-white p-5 shadow-sm sm:p-8">
                        <SectionHeading
                            icon={BriefcaseBusiness}
                            title="Client Information"
                            description="Share details about your company, industry, and typical project budget."
                            tone="green"
                        />

                        <div className="flex w-full flex-wrap gap-x-5 gap-y-5">
                            <InputField
                                label="Company name"
                                name="companyName"
                                placeholder="Enter your company name"
                                icon={Building2}
                                value={form.companyName}
                                onChange={handleChange}
                                disabled={false}
                                error={fieldErrors.companyName}
                            />

                            <InputField
                                label="Company website"
                                name="companyWebsite"
                                placeholder="https://www.yourcompany.com"
                                icon={Globe}
                                type="url"
                                value={form.companyWebsite}
                                onChange={handleChange}
                                disabled={false}
                                error={fieldErrors.companyWebsite}
                            />

                            <SelectField
                                label="Client type"
                                name="clientType"
                                placeholder="Select client type"
                                options={[
                                    "individual",
                                    "startup",
                                    "small business",
                                    "company",
                                    "agency",
                                ]}
                                value={form.clientType}
                                onChange={handleChange}
                                disabled={false}
                                error={fieldErrors.clientType}
                                required
                            />

                            <InputField
                                label="Industry"
                                name="industry"
                                placeholder="e.g. Technology, Healthcare, Education"
                                icon={BriefcaseBusiness}
                                value={form.industry}
                                onChange={handleChange}
                                disabled={false}
                                error={fieldErrors.industry}
                                required
                            />

                            <InputField
                                label="Project budget"
                                name="projectBudget"
                                placeholder="Enter any amount (e.g. 2500)"
                                icon={Wallet}
                                type="number"
                                value={form.projectBudget}
                                onChange={handleChange}
                                disabled={false}
                                error={fieldErrors.projectBudget}
                                required
                            />
                        </div>

                        <p className="text-[12px] text-[#87918A]">
                            Enter the amount in your preferred currency. You are not limited
                            to preset budget ranges.
                        </p>
                    </section>

                    {/* Section 3: About */}
                    <section className="flex w-full flex-col gap-6 rounded-[25px] border border-[#EAE9E1] bg-white p-5 shadow-sm sm:p-8">
                        <SectionHeading
                            icon={FileText}
                            title="About Me / Company"
                            description="Help freelancers understand your business and the projects you want to build."
                            tone="purple"
                        />

                        <div className="flex w-full flex-col gap-2">
                            <label htmlFor="about" className={labelClass}>
                                About you
                            </label>

                            <textarea
                                id="about"
                                name="about"
                                rows={6}
                                maxLength={1000}
                                value={form.about || ""}
                                onChange={handleChange}
                                disabled={false}
                                placeholder="Tell freelancers about yourself, your company, what your business does, and the type of projects you usually work on..."
                                className={`${inputClass} resize-y leading-[1.8] ${fieldErrors.about ? "border-red-400" : ""
                                    }`}
                            />

                            <div className="flex flex-wrap justify-between gap-2">
                                {fieldErrors.about ? (
                                    <p className="text-[12px] font-medium text-red-600">
                                        {fieldErrors.about}
                                    </p>
                                ) : (
                                    <span className="text-[12px] text-[#9AA09A]">
                                        Optional · Maximum 1000 characters
                                    </span>
                                )}

                                <p className="text-right text-[12px] text-[#9AA09A]">
                                    {(form.about || "").length}/1000
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Save Buttons */}

                    <div className="flex w-full flex-wrap justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => router.push("/client/dashboard")}
                            className="rounded-full border border-[#DEDED6] bg-white px-6 py-3 text-[14px] font-bold text-[#59635B] transition hover:bg-[#F0EFE9]"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="flex items-center justify-center gap-2 rounded-full bg-[#294CE8] px-7 py-3 text-[14px] font-bold text-white transition hover:bg-[#1D3AC4] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Save size={17} />
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>

                </form>
            </section>
        </main>
    );
}