
"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Menu,
  X,
  UserCircle,
  MessageCircle,
  FolderKanban,
  LayoutDashboard,
  Plus,
  LogOut,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { clearAuthSession } from "../lib/auth";

export default function ClientNavbar({ active = "Dashboard" }) {
  const [mobileMenu, setMobileMenu] = useState(false);
  const router = useRouter();

  const navLinks = [
    { name: "Dashboard", href: "/client/dashboard", icon: LayoutDashboard },
    { name: "Messages", href: "/messages", icon: MessageCircle },
    { name: "Projects", href: "/client/projects", icon: FolderKanban },
  ];

  function logout() {
    clearAuthSession("client");
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-50 flex w-full justify-center border-b border-[#E8E7DF] bg-[#F8F7F2]/95 px-[5%] py-4 shadow-sm backdrop-blur-md">

      <div className="flex w-full items-center justify-between gap-4">

        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex aspect-square w-[38px] items-center justify-center rounded-xl bg-[#294CE8] text-lg font-extrabold text-white">
            W
          </span>
          <span className="font-['Montserrat',sans-serif] text-[21px] font-extrabold tracking-tight text-[#19251F]">
            workora
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center justify-center gap-2 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`rounded-xl px-4 py-3 text-[14px] font-semibold transition ${
                active === link.name
                  ? "bg-[#E9EDFF] text-[#294CE8]"
                  : "text-[#59635B] hover:bg-white hover:text-[#294CE8]"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-3 md:flex">

          <Link
            href="/client/projects/new"
            className="flex items-center gap-2 rounded-full bg-[#294CE8] px-5 py-3 text-[13px] font-bold text-white transition hover:bg-[#1D3AC4]"
          >
            <Plus size={17} />
            Post a job
          </Link>

          <Link
            href="/client/profile"
            className={`flex items-center gap-2 rounded-full border px-4 py-3 text-[13px] font-bold transition ${
              active === "Profile"
                ? "border-[#294CE8] bg-[#EEF1FF] text-[#294CE8]"
                : "border-[#DEDED6] bg-white text-[#19251F] hover:border-[#294CE8]"
            }`}
          >
            <UserCircle size={18} />
            Profile
          </Link>

          <button
            onClick={logout}
            title="Logout"
            className="flex aspect-square w-[42px] items-center justify-center rounded-full border border-[#DEDED6] bg-white text-[#59635B] transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={18} />
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          className="flex aspect-square w-[42px] items-center justify-center rounded-xl border border-[#DEDED6] lg:hidden"
          aria-label="Toggle menu"
        >
          {mobileMenu ? <X size={23} /> : <Menu size={23} />}
        </button>

      </div>

      {/* Mobile Menu */}
      {mobileMenu && (
        <div className="absolute left-0 top-full flex w-full flex-col gap-2 border-b border-[#E8E7DF] bg-[#F8F7F2] p-5 shadow-lg lg:hidden">

          {navLinks.map((link) => {
            const Icon = link.icon;

            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenu(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 font-semibold ${
                  active === link.name
                    ? "bg-[#E9EDFF] text-[#294CE8]"
                    : "text-[#59635B]"
                }`}
              >
                <Icon size={19} />
                {link.name}
              </Link>
            );
          })}

          <Link
            href="/client/projects/new"
            className="flex items-center gap-3 rounded-xl bg-[#294CE8] px-4 py-3 font-bold text-white"
          >
            <Plus size={19} />
            Post a job
          </Link>

          <Link
            href="/client/profile"
            onClick={() => setMobileMenu(false)}
            className="flex items-center gap-3 rounded-xl px-4 py-3 font-semibold text-[#59635B]"
          >
            <UserCircle size={19} />
            Profile
          </Link>

          <button
            onClick={logout}
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-left font-semibold text-red-600"
          >
            <LogOut size={19} />
            Logout
          </button>

        </div>
      )}
    </header>
  );
}
