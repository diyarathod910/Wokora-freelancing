
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  ArrowRight,
  Eye,
  EyeOff,
  Check,
  MessageCircle,
} from "lucide-react";


export default function LoginPage() {
  const [role, setRole] = useState("client");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const router = useRouter();


  async function handleLogin(event) {
    event.preventDefault();

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
            role,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Login failed");
        return;
      }

      // Save token and user information
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      if (data.user.role !== role) {
        alert(`This account is registered as a ${data.user.role}. Please select the correct role.`);
        return;
      }

      // Redirect according to role
      if (data.user.role === "client") {
        router.push("/client/dashboard");
      } else if (data.user.role === "freelancer") {
        router.push("/freelancer/dashboard");
      } else {
        alert("Invalid account role");
      }

    } catch (error) {
      console.error("Login error:", error);
      alert("Unable to connect to server");
    }
  }


  return (
    <main className="flex min-w-0 flex-col overflow-hidden bg-[#F8F7F2] font-['Inter',sans-serif] lg:flex-row">

      {/* LEFT BRAND PANEL */}
      <section className="relative flex w-full flex-col overflow-hidden bg-[#17241E] px-[8%] py-10 text-white sm:px-[9%] sm:py-14 lg:w-[45%] lg:shrink-0 lg:justify-between lg:px-[9.2%] lg:py-[4.5%]">

        {/* Decorative circles */}
        <div className="pointer-events-none absolute -right-[16%] -top-[13%] aspect-square w-[48%] rounded-full bg-[#294CE8] opacity-60" />

        <div className="pointer-events-none absolute -right-[7%] -top-[4%] aspect-square w-[34%] rounded-full bg-[#17241E]" />

        <div className="pointer-events-none absolute -bottom-[14%] -left-[13%] aspect-square w-[46%] rounded-full bg-[#A8E36C]" />

        {/* Logo */}
        <a href="/" className="relative z-10 flex w-fit items-center gap-3">
          <span className="flex aspect-square w-[44px] items-center justify-center rounded-[13px] bg-[#294CE8] text-[19px] font-extrabold text-white">
            W
          </span>
          <span className="font-['Montserrat',sans-serif] text-[25px] font-extrabold tracking-[-1.2px]">
            workora
          </span>
        </a>

        {/* Brand message */}
        <div className="relative z-10 flex w-full flex-col gap-7 py-16 lg:py-0">
          <p className="text-[14px] font-bold uppercase tracking-[2px] text-[#A8E36C] sm:text-[16px]">
            Work, beautifully matched
          </p>

          <h1 className="font-['Montserrat',sans-serif] text-[clamp(38px,4.2vw,66px)] font-bold leading-[1.13] tracking-[-2.5px] sm:tracking-[-3px]">
            Great work starts with the right connection.
          </h1>

          {/* Testimonial card */}
          <div className="mt-2 flex w-full flex-col gap-5 rounded-[25px] border border-white/[0.1] bg-white/[0.07] p-6 sm:p-8">
            <div className="flex items-center gap-2 text-[#F6C84B]">
              {[1, 2, 3, 4, 5].map((star) => (
                <span key={star} className="text-[21px]">★</span>
              ))}
            </div>

            <p className="text-[18px] font-semibold leading-[1.8] text-[#F1F3F0] sm:text-[21px]">
              “Workora made hiring feel less like a process and more like
              finding the perfect collaborator.”
            </p>

            <p className="text-[14px] leading-[1.8] text-[#B0BBB3] sm:text-[15px]">
              <span className="font-bold text-white">Elena Park</span>
              {" "}— VP of Product, Northstar
            </p>
          </div>
        </div>

        {/* Trust text */}
        <p className="relative z-10 mt-8 text-[14px] leading-[1.8] text-[#A0ADA3] sm:text-[16px] lg:mt-10">
          Trusted by 12,000+ clients and independent experts.
        </p>
      </section>

      {/* RIGHT LOGIN PANEL */}
      <section className="flex w-full flex-col items-center justify-center px-[6%] py-14 sm:px-[9%] sm:py-16 lg:w-[55%] lg:px-[7%] lg:py-[4%]">

        <div className="flex w-full flex-col gap-8 lg:w-[78%] xl:w-[72%]">

          {/* Heading */}
          <div className="flex flex-col gap-3">
            <p className="text-[14px] font-bold uppercase tracking-[2px] text-[#294CE8] sm:text-[16px]">
              Welcome back
            </p>

            <h2 className="font-['Montserrat',sans-serif] text-[clamp(34px,3.2vw,54px)] font-extrabold leading-[1.15] tracking-[-2px] text-[#19251F]">
              Log in to Workora
            </h2>

            <p className="text-[16px] leading-[1.8] text-[#788079] sm:text-[18px]">
              Access your projects, messages, and opportunities.
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="flex w-full flex-col gap-6">

            {/* Role selection */}
            <div className="flex flex-col gap-3">
              <p className="text-[15px] font-bold sm:text-[16px]">
                I’m logging in as
              </p>

              <div className="flex flex-col gap-3 sm:flex-row">
                {/* Client */}
                <button
                  type="button"
                  onClick={() => setRole("client")}
                  className={`flex w-full items-start justify-between gap-3 rounded-[19px] border-2 p-4 text-left transition sm:w-1/2 sm:p-5 ${role === "client"
                    ? "border-[#294CE8] bg-[#EEF1FF]"
                    : "border-[#E1E0D8] bg-white hover:border-[#B7C3FF]"
                    }`}
                >
                  <span className="flex flex-col gap-2">
                    <span className={`text-[17px] font-bold sm:text-[19px] ${role === "client" ? "text-[#294CE8]" : "text-[#19251F]"}`}>
                      Client
                    </span>
                    <span className="text-[13px] leading-[1.6] text-[#788079] sm:text-[14px]">
                      I want to hire talent
                    </span>
                  </span>

                  <span className={`flex aspect-square w-[23px] shrink-0 items-center justify-center rounded-full border-2 ${role === "client"
                    ? "border-[#294CE8]"
                    : "border-[#D5D8D3]"
                    }`}>
                    {role === "client" && (
                      <span className="aspect-square w-[11px] rounded-full bg-[#294CE8]" />
                    )}
                  </span>
                </button>

                {/* Freelancer */}
                <button
                  type="button"
                  onClick={() => setRole("freelancer")}
                  className={`flex w-full items-start justify-between gap-3 rounded-[19px] border-2 p-4 text-left transition sm:w-1/2 sm:p-5 ${role === "freelancer"
                    ? "border-[#294CE8] bg-[#EEF1FF]"
                    : "border-[#E1E0D8] bg-white hover:border-[#B7C3FF]"
                    }`}
                >
                  <span className="flex flex-col gap-2">
                    <span className={`text-[17px] font-bold sm:text-[19px] ${role === "freelancer" ? "text-[#294CE8]" : "text-[#19251F]"}`}>
                      Freelancer
                    </span>
                    <span className="text-[13px] leading-[1.6] text-[#788079] sm:text-[14px]">
                      I want to find work
                    </span>
                  </span>

                  <span className={`flex aspect-square w-[23px] shrink-0 items-center justify-center rounded-full border-2 ${role === "freelancer"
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

            {/* Email */}
            <div className="flex flex-col gap-3">
              <label htmlFor="email" className="text-[15px] font-bold sm:text-[16px]">
                Email address
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-[18px] border border-[#DDDCD4] bg-white px-5 py-4 text-[16px] outline-none transition placeholder:text-[#9AA09A] focus:border-[#294CE8] focus:ring-4 focus:ring-[#294CE8]/10 sm:py-[18px] sm:text-[17px]"
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="password" className="text-[15px] font-bold sm:text-[16px]">
                  Password
                </label>

                <a href="/forgot-password" className="text-[13px] font-semibold text-[#294CE8] hover:underline sm:text-[14px]">
                  Forgot password?
                </a>
              </div>

              <div className="flex w-full items-center gap-3 rounded-[18px] border border-[#DDDCD4] bg-white px-5 transition focus-within:border-[#294CE8] focus-within:ring-4 focus-within:ring-[#294CE8]/10">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="min-w-0 flex-1 bg-transparent py-4 text-[16px] outline-none placeholder:text-[#9AA09A] sm:py-[18px] sm:text-[17px]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="flex shrink-0 items-center gap-2 py-2 text-[13px] font-medium text-[#59635B] hover:text-[#294CE8]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  <span>{showPassword ? "Hide" : "Show"}</span>
                </button>
              </div>
            </div>

            {/* Login button */}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-3 rounded-[17px] bg-[#294CE8] px-5 py-4 text-[16px] font-bold text-white transition hover:bg-[#1D3AC4] sm:py-[18px] sm:text-[17px]"
            >
              Log in
              <ArrowRight size={21} />
            </button>

            {/* Divider */}
            <div className="flex w-full items-center gap-4">
              <span className="flex-1 border-t border-[#D8D8D0]" />
              <span className="text-[13px] text-[#858D85] sm:text-[14px]">
                or continue with
              </span>
              <span className="flex-1 border-t border-[#D8D8D0]" />
            </div>

            {/* Google button */}
            <button
              type="button"
              onClick={() => {
                // Connect Google OAuth here.
              }}
              className="flex w-full items-center justify-center gap-3 rounded-[17px] border border-[#DDDCD4] bg-white px-5 py-4 text-[15px] font-bold transition hover:border-[#B8B9B2] hover:bg-[#FCFCFA] sm:py-[17px] sm:text-[16px]"
            >
              <span className="font-['Arial',sans-serif] text-[22px] font-extrabold text-[#4285F4]">
                <span className="text-[#4285F4]">G</span>
              </span>
              Sign in with Google
            </button>
          </form>

          {/* Create account */}
          <p className="text-center text-[14px] leading-[1.8] text-[#788079] sm:text-[16px]">
            New to Workora?{" "}
            <a href="/signup" className="font-bold text-[#294CE8] hover:underline">
              Create an account
            </a>
          </p>

          {/* Terms */}
          <p className="text-center text-[12px] leading-[1.9] text-[#929991] sm:text-[13px]">
            By continuing, you agree to Workora’s{" "}
            <a href="/terms" className="underline underline-offset-2 hover:text-[#294CE8]">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="/privacy" className="underline underline-offset-2 hover:text-[#294CE8]">
              Privacy Policy
            </a>.
          </p>

        </div>
      </section>
    </main>
  );
}
