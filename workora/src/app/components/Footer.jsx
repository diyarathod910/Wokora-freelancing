import { ArrowRight } from "lucide-react";

const footerColumns = [
  {
    title: "For clients",
    links: [["Find talent", "/login"], ["Post a project", "/projects/new"], ["How it works", "/how-it-works"], ["Pricing", "/pricing"]],
  },
  {
    title: "For talent",
    links: [["Find work", "/login"], ["Create profile", "/profile/create"], ["Community", "/community"], ["Resources", "/resources"]],
  },
  {
    title: "Company",
    links: [["About", "/login"], ["Careers", "/careers"], ["Contact", "/contact"], ["Journal", "/journal"]],
  },
];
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
function PrimaryButton({ children, href = "/talent" }) {
  return (
    <a href={href} className="flex w-fit items-center justify-center gap-3 rounded-full bg-[#A8E36C] px-6 py-4 text-[14px] font-bold text-[#19251F] transition hover:bg-[#BAF18B]">
      {children}
      <ArrowRight size={18} />
    </a>
  );
}

export default function   Footer()
{
    return(
        
      <footer className="bg-[#17241E] text-white" id="footer">
        <div className="mx-auto flex w-[90%] flex-col lg:w-[86%]">
          <div className="flex flex-col justify-between gap-14 py-16 sm:py-20 lg:flex-row lg:gap-16 lg:py-24">
            <div className="flex w-full flex-col items-start lg:w-[55%]">
              <Logo light />
              <h2 className="mt-8 text-[clamp(34px,4.5vw,55px)] font-extrabold leading-[1.15] tracking-[-2px]">
                Your next great collaboration starts here.
              </h2>
              <div className="mt-7">
                <PrimaryButton>Find your expert</PrimaryButton>
              </div>
            </div>

            <div className="flex w-full flex-wrap gap-y-10 sm:flex-nowrap sm:justify-between lg:w-[43%] lg:gap-6">
              {footerColumns.map((column) => (
                <div key={column.title} className="flex w-[50%] flex-col gap-5 sm:w-[32%]">
                  <h3 className="text-[15px] font-bold">{column.title}</h3>
                  <div className="flex flex-col items-start gap-4">
                    {column.links.map(([label, href]) => (
                      <a key={label} href={href} className="text-[14px] text-[#A0ADA3] transition hover:text-[#A8E36C]">
                        {label}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-5 border-t border-white/[0.09] py-7 text-[13px] text-[#A0ADA3] sm:flex-row sm:items-center">
            <p>© 2025 Workora. Work, beautifully matched.</p>
            <div className="flex flex-wrap gap-x-6 gap-y-4">
              {[
                ["Terms", "/terms"],
                ["Privacy", "/privacy"],
                ["Accessibility", "/accessibility"],
                ["LinkedIn", "https://linkedin.com"],
                ["Instagram", "https://instagram.com"],
              ].map(([label, href]) => (
                <a key={label} href={href} className="hover:text-white">{label}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    )
}