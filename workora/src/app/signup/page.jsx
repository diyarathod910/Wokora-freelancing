
"use client";

import { useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import {
    signInWithPopup,
    createUserWithEmailAndPassword,
    updateProfile,
} from "firebase/auth";

import { auth, googleProvider } from "../lib/firebase";

export default function SignupPage() {
    const [role, setRole] = useState("client");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [agree, setAgree] = useState(false);
    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [error, setError] = useState("");

    function handleChange(event) {
        setForm({ ...form, [event.target.name]: event.target.value });
    }


    async function handleSignup(event) {
        event.preventDefault();
        setError("");

        if (form.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (!agree) {
            setError("Please accept the terms and privacy policy.");
            return;
        }

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/auth/signup`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        firstName: form.firstName,
                        lastName: form.lastName,
                        email: form.email,
                        password: form.password,
                        confirmPassword: form.confirmPassword,
                        role,
                        agree,
                    }),
                }
            );


            const responseText = await response.text();

            let data;

            try {
                data = JSON.parse(responseText);
            } catch {
                console.error("Backend returned non-JSON response:", responseText);
                setError(`Server error (${response.status}). Check backend terminal.`);
                return;
            }

            if (!response.ok) {
                console.error("Signup API error:", data);
                setError(data.message || `Signup failed (${response.status}).`);
                return;
            }


            alert("Account created successfully! You can now log in.");
            window.location.href = "/login";
        } catch (error) {
            console.error("Signup error:", error);
            setError("Unable to connect to the server. Please try again.");
        }
    }

    async function handleGoogleSignup() {
        setError("");

        if (!agree) {
            setError("Please accept the terms and privacy policy.");
            return;
        }

        try {
            const result = await signInWithPopup(auth, googleProvider);
            const idToken = await result.user.getIdToken();

            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/auth/google`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        idToken,
                        role,
                        agree,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Google signup failed.");
                return;
            }

            if (response.status === 201) {
                window.location.href = "/login";
            } else {
                setError("This account already exists. Please log in.");
            }
        } catch (error) {
            console.error("Google signup error:", error);
            setError("Google signup failed. Please try again.");
        }
    }


    const inputClass =
        "w-full min-w-0 rounded-[16px] border border-[#DEDED6] bg-white px-4 py-[15px] text-[16px] text-[#19251F] outline-none transition placeholder:text-[#9AA09A] focus:border-[#294CE8] focus:ring-4 focus:ring-[#294CE8]/10 sm:px-5 sm:py-[17px]";

    const labelClass = "text-[14px] font-bold text-[#19251F] sm:text-[15px]";

    return (
        <main className="flex min-w-0 flex-col overflow-hidden bg-[#F8F7F2] font-['Inter',sans-serif] lg:flex-row">

            {/* LEFT: SIGNUP FORM */}
            <section className="flex w-full flex-col items-center px-[6%] py-8 sm:px-[8%] sm:py-10 lg:w-[54%] lg:shrink-0 lg:items-start lg:px-[10%] lg:py-[2.5%]">

                <div className="flex w-full flex-col gap-8 lg:w-full">

                    {/* Logo and login link */}
                    <header className="flex w-full flex-wrap items-center justify-between gap-4">
                        <a href="/" className="flex w-fit items-center gap-2">
                            <span className="flex aspect-square w-[34px] items-center justify-center rounded-[11px] bg-[#294CE8] text-[15px] font-extrabold text-white sm:w-[39px] sm:text-[17px]">
                                W
                            </span>
                            <span className="font-['Montserrat',sans-serif] text-[20px] font-extrabold tracking-[-1px] text-[#19251F] sm:text-[23px]">
                                workora
                            </span>
                        </a>

                        <p className="text-[13px] text-[#788079] sm:text-[15px]">
                            Already joined?{" "}
                            <a
                                href="/login"
                                className="font-bold text-[#294CE8] hover:underline"
                            >
                                Log in
                            </a>
                        </p>
                    </header>

                    {/* Heading */}
                    <div className="flex w-full flex-col gap-3">
                        <p className="text-[14px] font-bold uppercase tracking-[2px] text-[#294CE8] sm:text-[15px]">
                            Join the network
                        </p>

                        <h1 className="font-['Montserrat',sans-serif] text-[clamp(32px,3.1vw,49px)] font-extrabold leading-[1.15] tracking-[-1.8px] text-[#19251F]">
                            Create your account
                        </h1>

                        <p className="text-[15px] leading-[1.8] text-[#788079] sm:text-[17px]">
                            Start building better work with people you can trust.
                        </p>
                    </div>

                    {/* Signup Form */}
                    <form onSubmit={handleSignup} className="flex w-full flex-col gap-5">

                        {/* Role selector */}
                        <div className="flex w-full flex-col gap-3">
                            <p className={labelClass}>What brings you to Workora?</p>

                            <div className="flex w-full flex-col gap-3 sm:flex-row">

                                <button
                                    type="button"
                                    onClick={() => setRole("client")}
                                    className={`flex w-full items-start justify-between gap-2 rounded-[17px] border-2 p-4 text-left transition sm:w-1/2 sm:p-4 ${role === "client"
                                        ? "border-[#294CE8] bg-[#EEF1FF]"
                                        : "border-[#DEDED6] bg-white hover:border-[#B9C4FF]"
                                        }`}
                                >
                                    <span className="flex flex-col gap-1">
                                        <span className={`text-[16px] font-bold sm:text-[17px] ${role === "client" ? "text-[#294CE8]" : "text-[#19251F]"
                                            }`}>
                                            Client
                                        </span>
                                        <span className="text-[12px] text-[#788079] sm:text-[13px]">
                                            I’m here to hire
                                        </span>
                                    </span>

                                    <span className={`flex aspect-square w-[21px] shrink-0 items-center justify-center rounded-full border-2 ${role === "client"
                                        ? "border-[#294CE8]"
                                        : "border-[#D5D8D3]"
                                        }`}>
                                        {role === "client" && (
                                            <span className="aspect-square w-[11px] rounded-full bg-[#294CE8]" />
                                        )}
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setRole("freelancer")}
                                    className={`flex w-full items-start justify-between gap-2 rounded-[17px] border-2 p-4 text-left transition sm:w-1/2 sm:p-4 ${role === "freelancer"
                                        ? "border-[#294CE8] bg-[#EEF1FF]"
                                        : "border-[#DEDED6] bg-white hover:border-[#B9C4FF]"
                                        }`}
                                >
                                    <span className="flex flex-col gap-1">
                                        <span className={`text-[16px] font-bold sm:text-[17px] ${role === "freelancer" ? "text-[#294CE8]" : "text-[#19251F]"
                                            }`}>
                                            Freelancer
                                        </span>
                                        <span className="text-[12px] text-[#788079] sm:text-[13px]">
                                            I’m here to work
                                        </span>
                                    </span>

                                    <span className={`flex aspect-square w-[21px] shrink-0 items-center justify-center rounded-full border-2 ${role === "freelancer"
                                        ? "border-[#294CE8]"
                                        : "border-[#D5D8D3]"
                                        }`}>
                                        {role === "freelancer" && (
                                            <span className="aspect-square w-[11px] rounded-full bg-[#294CE8]" />
                                        )}
                                    </span>
                                </button>
                            </div>
                        </div>

                        {/* First and last name */}
                        <div className="flex w-full flex-col gap-4 sm:flex-row">

                            <div className="flex w-full flex-col gap-2 sm:w-1/2">
                                <label htmlFor="firstName" className={labelClass}>
                                    First name
                                </label>
                                <input
                                    id="firstName"
                                    name="firstName"
                                    type="text"
                                    autoComplete="given-name"
                                    placeholder="Alex"
                                    value={form.firstName}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div className="flex w-full flex-col gap-2 sm:w-1/2">
                                <label htmlFor="lastName" className={labelClass}>
                                    Last name
                                </label>
                                <input
                                    id="lastName"
                                    name="lastName"
                                    type="text"
                                    autoComplete="family-name"
                                    placeholder="Morgan"
                                    value={form.lastName}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div className="flex w-full flex-col gap-2">
                            <label htmlFor="email" className={labelClass}>
                                Email address
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                placeholder="you@company.com"
                                value={form.email}
                                onChange={handleChange}
                                required
                                className={inputClass}
                            />
                        </div>

                        {/* Password fields */}
                        <div className="flex w-full flex-col gap-4 sm:flex-row">

                            <div className="flex w-full flex-col gap-2 sm:w-1/2">
                                <label htmlFor="password" className={labelClass}>
                                    Password
                                </label>

                                <div className="flex w-full items-center gap-2 rounded-[16px] border border-[#DEDED6] bg-white px-4 transition focus-within:border-[#294CE8] focus-within:ring-4 focus-within:ring-[#294CE8]/10 sm:px-4">
                                    <input
                                        id="password"
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        autoComplete="new-password"
                                        placeholder="8+ characters"
                                        value={form.password}
                                        onChange={handleChange}
                                        required
                                        minLength={8}
                                        className="w-full min-w-0 bg-transparent py-[15px] text-[15px] outline-none placeholder:text-[#9AA09A] sm:py-[17px]"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="shrink-0 text-[12px] font-medium text-[#59635B] hover:text-[#294CE8]"
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? <EyeOff size={17} /> : "Show"}
                                    </button>
                                </div>
                            </div>

                            <div className="flex w-full flex-col gap-2 sm:w-1/2">
                                <label htmlFor="confirmPassword" className={labelClass}>
                                    Confirm password
                                </label>

                                <div className="flex w-full items-center gap-2 rounded-[16px] border border-[#DEDED6] bg-white px-4 transition focus-within:border-[#294CE8] focus-within:ring-4 focus-within:ring-[#294CE8]/10">
                                    <input
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        autoComplete="new-password"
                                        placeholder="Repeat password"
                                        value={form.confirmPassword}
                                        onChange={handleChange}
                                        required
                                        className="w-full min-w-0 bg-transparent py-[15px] text-[15px] outline-none placeholder:text-[#9AA09A] sm:py-[17px]"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="shrink-0 text-[12px] font-medium text-[#59635B] hover:text-[#294CE8]"
                                        aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                                    >
                                        {showConfirmPassword ? <EyeOff size={17} /> : "Show"}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Terms and conditions */}
                        <label className="flex w-full cursor-pointer items-start gap-3">
                            <input
                                type="checkbox"
                                checked={agree}
                                onChange={(event) => setAgree(event.target.checked)}
                                className="mt-1 aspect-square w-[16px] shrink-0 accent-[#294CE8]"
                            />

                            <span className="text-[12px] leading-[1.8] text-[#788079] sm:text-[14px]">
                                I agree to Workora’s{" "}
                                <a href="/terms" className="font-semibold text-[#294CE8] hover:underline">
                                    Terms of Service
                                </a>{" "}
                                and{" "}
                                <a href="/privacy" className="font-semibold text-[#294CE8] hover:underline">
                                    Privacy Policy
                                </a>.
                            </span>
                        </label>

                        {/* Error message */}
                        {error && (
                            <p role="alert" className="text-[13px] font-medium text-red-600">
                                {error}
                            </p>
                        )}

                        {/* Create account button */}
                        <button
                            type="submit"
                            className="flex w-full items-center justify-center gap-3 rounded-[16px] bg-[#294CE8] px-5 py-4 text-[15px] font-bold text-white transition hover:bg-[#1D3AC4] sm:py-[17px] sm:text-[16px]"
                        >
                            Create my account
                            <ArrowRight size={20} />
                        </button>

                        {/* Divider */}
                        <div className="flex w-full items-center gap-4">
                            <span className="flex-1 border-t border-[#D8D8D0]" />
                            <span className="shrink-0 text-[12px] text-[#858D85] sm:text-[13px]">
                                or sign up with
                            </span>
                            <span className="flex-1 border-t border-[#D8D8D0]" />
                        </div>

                        {/* Google signup */}
                        <button
                            type="button"
                            onClick={() => {
                                handleGoogleSignup
                            }}
                            className="flex w-full items-center justify-center gap-3 rounded-[16px] border border-[#DEDED6] bg-white px-5 py-4 text-[14px] font-bold transition hover:bg-[#FCFCFA] sm:py-[16px] sm:text-[15px]"
                        >
                            <svg
                                viewBox="0 0 48 48"
                                className="aspect-square w-[19px]"
                                aria-hidden="true"
                            >
                                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" transform="translate(0 4)" />
                                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 38.02 46.98 31.88 46.98 24.55z" transform="translate(0 0)" />
                                <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19z" transform="translate(1 0)" />
                                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" transform="translate(0 0)" />
                            </svg>
                            Sign up with Google
                        </button>
                    </form>
                </div>
            </section>

            {/* RIGHT: PROMOTIONAL PANEL */}
            <aside className="relative flex w-full flex-col overflow-hidden bg-[#2948DF] px-[8%] py-12 text-white sm:px-[9%] sm:py-16 lg:w-[46%] lg:shrink-0 lg:justify-between lg:px-[8.5%] lg:py-[4.2%]">

                {/* Decorative ring */}
                <div className="pointer-events-none absolute -right-[17%] top-[9%] aspect-square w-[48%] rounded-full border-[clamp(35px,4vw,62px)] border-white/10" />

                {/* Bottom lime circle */}
                <div className="pointer-events-none absolute -bottom-[15%] -left-[15%] aspect-square w-[57%] rounded-full bg-[#A8E36C]" />

                {/* Expert badge */}
                <div className="relative z-10 flex w-full justify-end">
                    <span className="rounded-full border border-white/20 bg-white/10 px-5 py-3 text-[12px] font-bold tracking-[1.4px] sm:text-[13px]">
                        18,000+ EXPERTS
                    </span>
                </div>

                {/* Promotional content */}
                <div className="relative z-10 flex w-full flex-col gap-7 py-14 lg:py-0">

                    <p className="text-[13px] font-bold uppercase tracking-[1.7px] text-[#D4DDFF] sm:text-[15px]">
                        One account, endless possibilities
                    </p>

                    <h2 className="font-['Montserrat',sans-serif] text-[clamp(36px,3.7vw,61px)] font-extrabold leading-[1.12] tracking-[-2.4px] text-white">
                        Do your best work, together.
                    </h2>

                    {/* Benefits */}
                    <div className="flex w-full flex-col gap-4 pt-2">

                        <div className="flex w-full items-center gap-4 rounded-[19px] border border-white/15 bg-white/[0.08] p-4 sm:gap-5 sm:p-5">
                            <span className="flex aspect-square w-[41px] shrink-0 items-center justify-center rounded-full bg-[#A8E36C] text-[13px] font-extrabold text-[#17241E] sm:w-[46px] sm:text-[14px]">
                                01
                            </span>
                            <p className="text-[14px] font-bold leading-[1.6] sm:text-[16px] lg:text-[17px]">
                                Meet verified talent and trusted clients
                            </p>
                        </div>

                        <div className="flex w-full items-center gap-4 rounded-[19px] border border-white/15 bg-white/[0.08] p-4 sm:gap-5 sm:p-5">
                            <span className="flex aspect-square w-[41px] shrink-0 items-center justify-center rounded-full bg-[#A8E36C] text-[13px] font-extrabold text-[#17241E] sm:w-[46px] sm:text-[14px]">
                                02
                            </span>
                            <p className="text-[14px] font-bold leading-[1.6] sm:text-[16px] lg:text-[17px]">
                                Manage projects and payments in one place
                            </p>
                        </div>

                        <div className="flex w-full items-center gap-4 rounded-[19px] border border-white/15 bg-white/[0.08] p-4 sm:gap-5 sm:p-5">
                            <span className="flex aspect-square w-[41px] shrink-0 items-center justify-center rounded-full bg-[#A8E36C] text-[13px] font-extrabold text-[#17241E] sm:w-[46px] sm:text-[14px]">
                                03
                            </span>
                            <p className="text-[14px] font-bold leading-[1.6] sm:text-[16px] lg:text-[17px]">
                                Build relationships that grow with you
                            </p>
                        </div>

                    </div>
                </div>

                {/* Bottom caption */}
                <p className="relative z-10 mt-8 text-[13px] leading-[1.8] text-white/75 sm:text-[15px] lg:mt-10">
                    No setup fees. Get started in minutes.
                </p>
            </aside>
        </main>
    );
}
