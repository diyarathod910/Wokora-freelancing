
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
    UserRound,
    Mail,
    Phone,
    MapPin,
    Globe,
    BriefcaseBusiness,
    Clock,
    Star,
    Wallet,
    Pencil,
    LogOut,
    Save,
    ArrowLeft,
    Plus,
    X,
    Code2,
    CheckCircle2,
} from "lucide-react";

import FreelancerNavbar from "../../components/FreelancerNavbar";
import { clientApi } from "../../lib/api";
import { clearAuthSession } from "../../lib/auth";

const initialForm = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    location: "",
    portfolioWebsite: "",
    professionalTitle: "",
    experience: "",
    hourlyRate: "",
    about: "",
    skills: [],
};

const inputClass =
    "w-full rounded-xl border border-[#DEDED6] bg-white px-4 py-3.5 text-[14px] text-[#19251F] outline-none transition placeholder:text-[#A0A69F] focus:border-[#294CE8] focus:ring-4 focus:ring-[#294CE8]/10";

const labelClass = "text-[14px] font-bold text-[#19251F]";

function InputField({
    label,
    name,
    placeholder,
    icon: Icon,
    type = "text",
    value,
    onChange,
    required = false,
}) {
    return (
        <div className="flex min-w-0 w-full flex-1 basis-[45%] flex-col gap-2">
            <label htmlFor={name} className={labelClass}>
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </label>

            <div className="flex w-full items-center gap-3 rounded-xl border border-[#DEDED6] bg-white px-4 transition focus-within:border-[#294CE8] focus-within:ring-4 focus-within:ring-[#294CE8]/10">
                {Icon && <Icon size={18} className="shrink-0 text-[#87918A]" />}

                <input
                    id={name}
                    name={name}
                    type={type}
                    min={type === "number" ? "0" : undefined}
                    step={type === "number" ? "any" : undefined}
                    value={value ?? ""}
                    onChange={onChange}
                    placeholder={placeholder}
                    required={required}
                    className="w-full min-w-0 bg-transparent py-3.5 text-[14px] outline-none placeholder:text-[#A0A69F]"
                />
            </div>
        </div>
    );
}

function SectionHeading({ icon: Icon, title, description }) {
    return (
        <div className="flex items-center gap-4 border-b border-[#EAE9E1] pb-5">
            <div className="rounded-xl bg-[#EEF1FF] p-3 text-[#294CE8]">
                <Icon size={22} />
            </div>

            <div className="flex flex-col gap-1">
                <h2 className="font-['Montserrat',sans-serif] text-[19px] font-extrabold text-[#19251F] sm:text-[22px]">
                    {title}
                </h2>

                <p className="text-[13px] text-[#788079]">
                    {description}
                </p>
            </div>
        </div>
    );
}

export default function FreelancerProfile() {
    const router = useRouter();

    const [form, setForm] = useState(initialForm);
    const [skillInput, setSkillInput] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Fetch freelancer profile
    useEffect(() => {
        async function fetchProfile() {
            try {
                const data = await clientApi("/api/freelancer/profile");
                const profile = data.profile || {};

                // Support both fullName and firstName/lastName responses
                const nameParts = (profile.fullName || "").trim().split(/\s+/);

                setForm({
                    ...initialForm,
                    ...profile,
                    firstName: profile.firstName || nameParts[0] || "",
                    lastName:
                        profile.lastName ||
                        nameParts.slice(1).join(" ") ||
                        "",
                    skills: Array.isArray(profile.skills)
                        ? profile.skills
                        : [],
                });
            } catch (err) {
                console.error("Profile loading:", err.message);
            } finally {
                setLoading(false);
            }
        }

        fetchProfile();
    }, []);

    // Handle input changes
    function handleChange(e) {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        setMessage("");
        setError("");
    }

    // Add skill
    function addSkill(e) {
        e.preventDefault();

        const skill = skillInput.trim();

        if (!skill) return;

        const alreadyExists = form.skills.some(
            (item) => item.toLowerCase() === skill.toLowerCase()
        );

        if (alreadyExists) {
            setError("This skill has already been added.");
            return;
        }

        setForm((prev) => ({
            ...prev,
            skills: [...prev.skills, skill],
        }));

        setSkillInput("");
        setError("");
        setMessage("");
    }

    // Delete skill
    function removeSkill(indexToRemove) {
        setForm((prev) => ({
            ...prev,
            skills: prev.skills.filter(
                (_, index) => index !== indexToRemove
            ),
        }));

        setMessage("");
    }

    // Validate form
    function validateForm() {
        if (!form.firstName.trim()) {
            setError("Please enter your first name.");
            return false;
        }

        if (!form.lastName.trim()) {
            setError("Please enter your last name.");
            return false;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
            setError("Please enter a valid email address.");
            return false;
        }

        if (!form.phone.trim()) {
            setError("Please enter your phone number.");
            return false;
        }

        const digits = form.phone.replace(/\D/g, "");

        if (digits.length < 7 || digits.length > 15) {
            setError("Enter a valid phone number.");
            return false;
        }

        if (!form.professionalTitle.trim()) {
            setError("Please enter your professional title.");
            return false;
        }

        if (
            form.hourlyRate !== "" &&
            (!Number.isFinite(Number(form.hourlyRate)) ||
                Number(form.hourlyRate) < 0)
        ) {
            setError("Please enter a valid hourly rate.");
            return false;
        }

        if (form.about.length > 1500) {
            setError("About section cannot exceed 1500 characters.");
            return false;
        }

        if (form.portfolioWebsite.trim()) {
            try {
                new URL(
                    /^https?:\/\//i.test(form.portfolioWebsite)
                        ? form.portfolioWebsite
                        : `https://${form.portfolioWebsite}`
                );
            } catch {
                setError("Please enter a valid portfolio website.");
                return false;
            }
        }

        setError("");
        return true;
    }

    // Save complete profile
    async function handleSave(e) {
        e.preventDefault();

        setMessage("");
        setError("");

        if (!validateForm()) return;

        setSaving(true);

        try {
            const fullName =
                `${form.firstName.trim()} ${form.lastName.trim()}`.trim();

            const payload = {
                ...form,
                fullName,
                hourlyRate:
                    form.hourlyRate === "" ? 0 : Number(form.hourlyRate),
                skills: form.skills,
            };

            const data = await clientApi("/api/freelancer/profile", {
                method: "PUT",
                body: JSON.stringify(payload),
            });

            if (data.profile) {
                const profile = data.profile;
                const nameParts = (profile.fullName || "").trim().split(/\s+/);

                setForm((prev) => ({
                    ...prev,
                    ...profile,
                    firstName: profile.firstName || nameParts[0] || prev.firstName,
                    lastName:
                        profile.lastName ||
                        nameParts.slice(1).join(" ") ||
                        prev.lastName,
                    skills: Array.isArray(profile.skills)
                        ? profile.skills
                        : prev.skills,
                }));
            }

            setMessage("Your profile has been saved successfully.");
        } catch (err) {
            setError(err.message || "Unable to save your profile.");
        } finally {
            setSaving(false);
        }
    }

    // Logout
    function handleLogout() {
        clearAuthSession("freelancer");
        router.push("/login");
    }

    const fullName =
        `${form.firstName} ${form.lastName}`.trim() || "Your Name";

    if (loading) {
        return (
            <main className="flex min-h-screen w-full items-center justify-center bg-[#F8F7F2]">
                <p className="text-[15px] font-semibold text-[#59635B]">
                    Loading your profile...
                </p>
            </main>
        );
    }

    return (
        <main className="flex min-h-screen w-full flex-col bg-[#F8F7F2]">
            <FreelancerNavbar active="Profile" />

            <section className="mx-auto flex w-full max-w-[1250px] flex-col gap-7 px-[5%] py-8 sm:py-10 lg:px-[4%]">

                {/* Page Heading */}

                <div className="flex w-full flex-wrap items-end justify-between gap-5">
                    <div className="flex flex-col gap-2">
                        <Link
                            href="/freelancer/dashboard"
                            className="flex w-fit items-center gap-2 text-[13px] font-semibold text-[#788079] transition hover:text-[#294CE8]"
                        >
                            <ArrowLeft size={16} />
                            Back to Dashboard
                        </Link>

                        <h1 className="font-['Montserrat',sans-serif] text-[30px] font-extrabold tracking-[-1px] text-[#19251F] sm:text-[40px]">
                            Freelancer Profile
                        </h1>

                        <p className="text-[14px] text-[#788079] sm:text-[15px]">
                            Manage your professional profile and account information.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-2 rounded-full bg-[#19251F] px-5 py-3 text-[13px] font-bold text-white transition hover:bg-red-600"
                    >
                        <LogOut size={16} />
                        Logout
                    </button>
                </div>

                {/* Success and Error Messages */}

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

                {/* Profile Header */}

                <div className="flex w-full flex-wrap items-center gap-6 rounded-[25px] border border-[#EAE9E1] bg-white p-6 shadow-sm sm:p-8">

                    {/* Dummy Profile Picture */}

                    <div className="flex aspect-square w-[125px] shrink-0 items-center justify-center overflow-hidden rounded-[25px] border-4 border-[#EEF1FF] bg-[#E8EDFF] text-[#294CE8] sm:w-[155px]">
                        <UserRound size={85} strokeWidth={1.2} />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <h2 className="font-['Montserrat',sans-serif] text-[25px] font-extrabold text-[#19251F] sm:text-[31px]">
                            {fullName}
                        </h2>

                        <p className="text-[14px] font-semibold text-[#294CE8]">
                            {form.professionalTitle || "Professional Title Not Added"}
                        </p>

                        <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-[13px] text-[#788079]">
                            <span className="flex items-center gap-2">
                                <MapPin size={16} />
                                {form.location || "Location not added"}
                            </span>

                            <span className="flex items-center gap-2">
                                <Mail size={16} />
                                {form.email || "Email not added"}
                            </span>
                        </div>
                    </div>

                    {/* Profile Statistics */}

                    <div className="grid w-full grid-cols-2 gap-3 xl:w-[55%]">
                        {[
                            {
                                title: "Projects",
                                value: "0",
                                icon: BriefcaseBusiness,
                            },
                            {
                                title: "Experience",
                                value: form.experience || "Not Set",
                                icon: Clock,
                            },
                            {
                                title: "Rating",
                                value: "0.0",
                                icon: Star,
                            },
                            {
                                title: "Hourly Rate",
                                value: form.hourlyRate
                                    ? `₹${Number(form.hourlyRate).toLocaleString("en-IN")}`
                                    : "Not Set",
                                icon: Wallet,
                            },
                        ].map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.title}
                                    className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#EAE9E1] bg-[#F8F7F2] p-4"
                                >
                                    <div className="flex items-center gap-2 text-[#788079]">
                                        <Icon size={17} />
                                        <span className="text-[12px] font-semibold">
                                            {item.title}
                                        </span>
                                    </div>

                                    <p className="break-words text-[17px] font-extrabold text-[#19251F]">
                                        {item.value}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Complete Profile Form */}

                <form
                    onSubmit={handleSave}
                    className="flex w-full flex-col gap-6"
                >

                    {/* Personal Details */}

                    <section className="flex w-full flex-col gap-6 rounded-[24px] border border-[#EAE9E1] bg-white p-5 shadow-sm sm:p-7">
                        <SectionHeading
                            icon={UserRound}
                            title="Personal Details"
                            description="Add your basic contact information."
                        />

                        <div className="flex w-full flex-wrap gap-x-5 gap-y-5">
                            <InputField
                                label="First Name"
                                name="firstName"
                                placeholder="Enter your first name"
                                icon={UserRound}
                                value={form.firstName}
                                onChange={handleChange}
                                required
                            />

                            <InputField
                                label="Last Name"
                                name="lastName"
                                placeholder="Enter your last name"
                                icon={UserRound}
                                value={form.lastName}
                                onChange={handleChange}
                                required
                            />

                            <InputField
                                label="Email Address"
                                name="email"
                                placeholder="you@example.com"
                                icon={Mail}
                                type="email"
                                value={form.email}
                                onChange={handleChange}
                                required
                            />

                            <InputField
                                label="Phone Number"
                                name="phone"
                                placeholder="Enter phone number"
                                icon={Phone}
                                type="tel"
                                value={form.phone}
                                onChange={handleChange}
                                required
                            />

                            <InputField
                                label="Location"
                                name="location"
                                placeholder="City, Country"
                                icon={MapPin}
                                value={form.location}
                                onChange={handleChange}
                            />

                            <InputField
                                label="Portfolio Website"
                                name="portfolioWebsite"
                                placeholder="https://yourportfolio.com"
                                icon={Globe}
                                type="url"
                                value={form.portfolioWebsite}
                                onChange={handleChange}
                            />
                        </div>
                    </section>

                    {/* Professional Details */}

                    <section className="flex w-full flex-col gap-6 rounded-[24px] border border-[#EAE9E1] bg-white p-5 shadow-sm sm:p-7">
                        <SectionHeading
                            icon={BriefcaseBusiness}
                            title="Professional Details"
                            description="Share your professional experience and rates."
                        />

                        <div className="flex w-full flex-wrap gap-x-5 gap-y-5">
                            <InputField
                                label="Professional Title"
                                name="professionalTitle"
                                placeholder="e.g. Full Stack Developer"
                                icon={BriefcaseBusiness}
                                value={form.professionalTitle}
                                onChange={handleChange}
                                required
                            />

                            <InputField
                                label="Experience"
                                name="experience"
                                placeholder="e.g. 2 Years"
                                icon={Clock}
                                value={form.experience}
                                onChange={handleChange}
                            />

                            <InputField
                                label="Hourly Rate (₹)"
                                name="hourlyRate"
                                placeholder="Enter your hourly rate"
                                icon={Wallet}
                                type="number"
                                value={form.hourlyRate}
                                onChange={handleChange}
                            />
                        </div>
                    </section>

                    {/* About Me */}

                    <section className="flex w-full flex-col gap-6 rounded-[24px] border border-[#EAE9E1] bg-white p-5 shadow-sm sm:p-7">
                        <SectionHeading
                            icon={UserRound}
                            title="About Me"
                            description="Tell clients about yourself and your experience."
                        />

                        <textarea
                            name="about"
                            rows={6}
                            maxLength={1500}
                            value={form.about}
                            onChange={handleChange}
                            placeholder="Write something about yourself, your experience, your work, and the services you provide..."
                            className={`${inputClass} resize-y leading-7`}
                        />

                        <p className="text-right text-[12px] text-[#9AA09A]">
                            {form.about.length}/1500 characters
                        </p>
                    </section>

                    {/* Skills */}

                    <section className="flex w-full flex-col gap-6 rounded-[24px] border border-[#EAE9E1] bg-white p-5 shadow-sm sm:p-7">
                        <SectionHeading
                            icon={Code2}
                            title="Skills"
                            description="Add your technical and professional skills."
                        />

                        {/* Skills appear above the textbox */}

                        <div className="flex w-full flex-wrap gap-3">
                            {form.skills.length > 0 ? (
                                form.skills.map((skill, index) => (
                                    <div
                                        key={`${skill}-${index}`}
                                        className="flex items-center gap-2 rounded-full border border-[#DCE4FF] bg-[#EEF1FF] px-4 py-2.5 text-[13px] font-bold text-[#294CE8]"
                                    >
                                        {skill}

                                        <button
                                            type="button"
                                            onClick={() => removeSkill(index)}
                                            className="rounded-full p-1 transition hover:bg-[#294CE8] hover:text-white"
                                            aria-label={`Delete ${skill}`}
                                        >
                                            <X size={15} />
                                        </button>
                                    </div>
                                ))
                            ) : (
                                <p className="text-[13px] text-[#9AA09A]">
                                    No skills added yet. Add your skills below.
                                </p>
                            )}
                        </div>

                        {/* Skill textbox */}

                        <div className="flex w-full flex-wrap items-end gap-3">
                            <div className="flex min-w-[200px] flex-1 flex-col gap-2">
                                <label htmlFor="skillInput" className={labelClass}>
                                    Add a Skill
                                </label>

                                <input
                                    id="skillInput"
                                    type="text"
                                    value={skillInput}
                                    onChange={(e) => setSkillInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            addSkill(e);
                                        }
                                    }}
                                    placeholder="e.g. React, Node.js, MongoDB"
                                    className={inputClass}
                                />
                            </div>

                            <button
                                type="button"
                                onClick={addSkill}
                                className="flex items-center justify-center gap-2 rounded-xl bg-[#294CE8] px-6 py-3.5 text-[13px] font-bold text-white transition hover:bg-[#1D3AC4]"
                            >
                                <Plus size={18} />
                                Add Skill
                            </button>
                        </div>
                    </section>

                    {/* Single Save Button */}

                    <div className="flex w-full flex-wrap justify-end gap-3 pb-8">
                        <button
                            type="button"
                            onClick={() => router.push("/freelancer/dashboard")}
                            className="rounded-full border border-[#DEDED6] bg-white px-6 py-3 text-[14px] font-bold text-[#59635B] transition hover:bg-[#F0EFE9]"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="flex items-center justify-center gap-2 rounded-full bg-[#294CE8] px-8 py-3 text-[14px] font-bold text-white transition hover:bg-[#1D3AC4] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Save size={17} />
                            {saving ? "Saving Profile..." : "Save Profile"}
                        </button>
                    </div>
                </form>
            </section>
        </main>
    );
}
