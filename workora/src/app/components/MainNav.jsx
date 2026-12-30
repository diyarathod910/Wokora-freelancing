"use client";

import { useState } from "react";
import { Menu,x } from "lucide-react";
function Logo({ light = false }) {
    return (
        <a href="/" className="logo flex w-fit items-center gap-3">
            <span className="flex aspect-square w-[38px] shrink-0 items-center justify-center rounded-xl bg-[#294CE8] text-lg font-extrabold text-white">
                W
            </span>
            <span className={`text-[23px] font-extrabold tracking-[-1px] ${light ? "text-white" : "text-[#19251F]"}`}>
                workora
            </span>
        </a>
    );
}

export default function MainNav() {
    const [mobileMenu, setMobileMenu] = useState(false);
    return (

       <header className="sticky top-0 z-50 mx-auto flex w-full items-center justify-between gap-6 border-b border-[#E8E7DF] bg-[#F8F7F2]/10 px-[5%] py-5 shadow-sm backdrop-blur-md lg:px-[7%]" id="home">
            <Logo />

            <nav className="hidden items-center justify-center gap-7 xl:flex">
                {[
                    ["Home", "#home"],
                    ["Services", "#service"],
                    ["Developers", "#developer"],
                    ["About", "#about"],
                    ["Reviews", "#review"],
                    ["Contacts", "#footer"]
                ].map(([label, href]) => (
                    <a key={label} href={href} className="text-[15px] font-medium text-[#59635B] transition hover:text-[#294CE8]">
                        {label}
                    </a>
                ))}
            </nav>

            <div className="hidden items-center gap-6 md:flex">
                {/* <a href="/login" className="text-[15px] font-bold hover:text-[#294CE8]">Log in</a> */}
                <a href="/login" className="rounded-full bg-[#17241E] px-6 py-4 text-[14px] font-bold text-white transition hover:bg-[#294CE8]">
                    Log in
                </a>
            </div>

            <button onClick={() => setMobileMenu(!mobileMenu)} className="flex aspect-square w-[46px] items-center justify-center rounded-xl border border-[#E4E3DB] md:hidden" aria-label="Toggle navigation">
                {mobileMenu ? <X size={24} /> : <Menu size={24} />}
            </button>

            {mobileMenu && (
                <nav className="absolute left-0 right-0 top-full flex flex-col gap-2 rounded-2xl border border-[#E8E7DF] bg-white p-5 shadow-xl md:hidden">
                    {[
                        ["Home", "/talent"],
                        ["Services", "/service"],
                        ["Developers", "/how-it-works"],
                        ["About", "/pricing"],
                        ["Reviews", "/"]
                        ["Contacts", "/"]
                        ["Log in", "/login"],
                      
                    ].map(([label, href]) => (
                        <a key={label} href={href} className="rounded-xl px-4 py-3 text-[16px] font-semibold hover:bg-[#F8F7F2]">
                            {label}
                        </a>
                    ))}
                </nav>
            )}
        </header>
    )
}