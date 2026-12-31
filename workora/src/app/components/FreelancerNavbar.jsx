
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearAuthSession } from "../lib/auth";
import {
    LayoutDashboard,
    MessageCircle,
    FolderKanban,
    UserRound,
    Menu,
    X,
    LogOut,
} from "lucide-react";

export default function FreelancerNavbar({ active = "Dashboard" }) {
    const [mobileMenu, setMobileMenu] = useState(false);
    const router = useRouter();
    const pathname = usePathname();

    const navLinks = [
        {
            name: "Dashboard",
            href: "/freelancer/dashboard",
            icon: LayoutDashboard,
        },
        {
            name: "Messages",
            href: "/freelancer/messages",
            icon: MessageCircle,
        },
        {
            name: "Projects",
            href: "/freelancer/projects",
            icon: FolderKanban,
        },
        {
            name: "Profile",
            href: "/freelancer/profile",
            icon: UserRound,
        },
    ];

    function handleLogout() {
        clearAuthSession("freelancer");
        router.push("/login");
    }

    return (
        <header className="sticky top-0 z-50 w-full border-b border-[#EAE9E1] bg-white">
            <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-5 px-[5%] py-4">

                {/* Logo */}
                <Link href="/freelancer/dashboard" className="flex shrink-0 items-center gap-3">
                    <span className="flex aspect-square w-[42px] items-center justify-center rounded-xl bg-[#294CE8] text-[20px] font-extrabold text-white">
                        W
                    </span>

                    <span className="font-['Montserrat',sans-serif] text-[24px] font-extrabold tracking-[-1px] text-[#19251F]">
                        workora
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden items-center gap-2 lg:flex">
                    {navLinks.map((link) => {
                        const Icon = link.icon;
                        const isActive = active === link.name;

                        return (
                            <Link
                                key={link.name}
                                href={link.href}
                                className={`flex items-center gap-2 rounded-full px-5 py-3 text-[14px] font-bold transition ${isActive
                                        ? "bg-[#EEF1FF] text-[#294CE8]"
                                        : "text-[#59635B] hover:bg-[#F8F7F2] hover:text-[#294CE8]"
                                    }`}
                            >
                                <Icon size={18} />
                                {link.name}
                            </Link>
                        );
                    })}
                </nav>

                {/* Right Side */}
                <div className="hidden items-center gap-3 lg:flex">
                    <span className="rounded-full bg-[#E8F6E8] px-4 py-2 text-[12px] font-bold text-[#4A9C62]">
                        Freelancer
                    </span>

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 rounded-full border border-[#EAE9E1] px-4 py-3 text-[13px] font-bold text-[#59635B] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                        <LogOut size={16} />
                        Logout
                    </button>
                </div>

                {/* Mobile Menu Button */}
                <button
                    type="button"
                    onClick={() => setMobileMenu(!mobileMenu)}
                    className="rounded-xl border border-[#EAE9E1] p-2.5 text-[#19251F] lg:hidden"
                    aria-label="Toggle navigation"
                >
                    {mobileMenu ? <X size={22} /> : <Menu size={22} />}
                </button>
            </div>

            {/* Mobile Navigation */}
            {mobileMenu && (
                <div className="flex w-full flex-col gap-2 border-t border-[#EAE9E1] bg-white px-[5%] py-4 lg:hidden">
                    {navLinks.map((link) => {
                        const Icon = link.icon;

                        return (
                            <Link
                                key={link.name}
                                href={link.href}
                                onClick={() => setMobileMenu(false)}
                                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-[14px] font-bold ${active === link.name
                                        ? "bg-[#EEF1FF] text-[#294CE8]"
                                        : "text-[#59635B] hover:bg-[#F8F7F2]"
                                    }`}
                            >
                                <Icon size={19} />
                                {link.name}
                            </Link>
                        );
                    })}

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-[14px] font-bold text-red-600 hover:bg-red-50"
                    >
                        <LogOut size={19} />
                        Logout
                    </button>
                </div>
            )}
        </header>
    );
}
