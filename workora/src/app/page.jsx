
"use client";

import { useState, useEffect } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Search,
  Menu,
  X,
  Star,
  Code2,
  PenTool,
  Palette,
  Sparkles,
} from "lucide-react";
import HowItWorks from "./components/HowItWorks";
import MainNav from "./components/MainNav";
import Footer from "./components/Footer";


const experts = [
  { name: "Maya Chen", role: "Product Designer", initials: "MC", rating: "5.0", color: "bg-[#F5C4B2]" },
  { name: "Noah Williams", role: "Webflow Developer", initials: "NW", rating: "4.9", color: "bg-[#B9DED5]" },
  { name: "Sofia Laurent", role: "Brand Strategist", initials: "SL", rating: "5.0", color: "bg-[#D2C6ED]" },
];

const stories = [
  {
    quote: "Workora helped us find a senior product designer in two days. She understood the brief immediately and made the whole team better.",
    name: "Elena Park",
    role: "VP of Product, Northstar",
    initials: "EP",
    result: "2 days",
    label: "Time to hire",
  },
  {
    quote: "We found the right developer without the usual back and forth. The quality of work and communication exceeded our expectations.",
    name: "Daniel Brooks",
    role: "Founder, Vertex",
    initials: "DB",
    result: "3 weeks",
    label: "Project delivered",
  },
  {
    quote: "Workora made hiring creative talent feel simple. We found someone who understood our vision and delivered fantastic results.",
    name: "Olivia James",
    role: "Marketing Lead, Ember",
    initials: "OJ",
    result: "98%",
    label: "Team satisfaction",
  },
];





function SectionLabel({ children, light = false }) {
  return (
    <p className={`mb-4 text-[13px] font-bold uppercase tracking-[2px] ${light ? "text-[#A8E36C]" : "text-[#3455E8]"}`}>
      {children}
    </p>
  );
}

function PrimaryButton({ children, href = "/" }) {
  return (
    <a href={href} className="flex w-fit items-center justify-center gap-3 rounded-full bg-[#A8E36C] px-6 py-4 text-[14px] font-bold text-[#19251F] transition hover:bg-[#BAF18B]">
      {children}
      <ArrowRight size={18} />
    </a>
  );
}

export default function Home() {
  const [search, setSearch] = useState("");

  const [activeTab, setActiveTab] = useState("talent");
  const [storyIndex, setStoryIndex] = useState(0);

  const [freelancers, setFreelancers] = useState([]);
  const [loadingFreelancers, setLoadingFreelancers] = useState(true);

  useEffect(() => {
    const fetchFreelancers = async () => {
      try {
        const API_URL =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

        const response = await fetch(`${API_URL}/api/freelancer`);

        const data = await response.json();

        if (response.ok && data.success) {
          setFreelancers(data.freelancers || []);
        }
      } catch (error) {
        console.error("Error fetching freelancers:", error);
      } finally {
        setLoadingFreelancers(false);
      }
    };

    fetchFreelancers();
  }, []);

  const story = stories[storyIndex];

  function submitSearch(event) {
    event.preventDefault();
    const destination = activeTab === "talent" ? "/talent" : "/projects";
    window.location.href = `${destination}?search=${encodeURIComponent(search.trim())}`;
  }

  function changeStory(direction) {
    setStoryIndex((current) => (current + direction + stories.length) % stories.length);
  }

  return (
    <main className=" bg-[#F8F7F2] text-[#19251F]">

      <MainNav></MainNav>

      {/* HERO */}
      <section className="mx-auto flex w-[90%] flex-col items-center justify-between gap-16 py-16 sm:py-20 lg:w-[86%] lg:flex-row lg:gap-8 lg:py-24">
        <div className="flex w-full flex-col items-start lg:w-[52%]">
          <div className="mb-8 flex flex-wrap items-center gap-3 rounded-full border border-[#E7E6DE] bg-white px-5 py-3">
            <span className="aspect-square w-[10px] rounded-full bg-[#67C99B]" />
            <span className="text-[12px] font-bold uppercase tracking-[1.3px] text-[#5E6A62]">
              18,000+ vetted independent experts
            </span>
          </div>

          <h1 className="text-[clamp(44px,6vw,82px)] font-bold leading-[1.06] tracking-[-3px] sm:tracking-[-4px]">
            Big ideas need
            <span className="block text-[#294CE8]">great people</span>
          </h1>

          <div className="my-3 w-[75%] rounded-full bg-[#A8E36C] py-[3px]" />

          <p className="max-w-[95%] text-[18px] leading-[1.8] text-[#788079] sm:text-[20px]">
            Meet trusted freelance talent ready to turn ambitious projects into exceptional work—without the usual hiring friction.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button onClick={() => setActiveTab("talent")} className={`rounded-full px-6 py-3 text-[15px] font-bold ${activeTab === "talent" ? "bg-[#DFE5FF] text-[#294CE8]" : "text-[#667068] hover:bg-white"}`}>
              Find Talent
            </button>
            <button onClick={() => setActiveTab("projects")} className={`rounded-full px-6 py-3 text-[15px] font-bold ${activeTab === "projects" ? "bg-[#DFE5FF] text-[#294CE8]" : "text-[#667068] hover:bg-white"}`}>
              Find Projects
            </button>
          </div>

          <form onSubmit={submitSearch} className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-[#ECEBE5] bg-white p-2 pl-5 shadow-[0_12px_35px_rgba(30,40,30,0.07)]">
            <Search className="shrink-0 text-[#88918A]" size={23} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={activeTab === "talent" ? 'Try "Web designer for a SaaS brand"' : 'Try "Build a landing page"'}
              className="min-w-0 flex-1 bg-transparent px-1 py-4 text-[15px] outline-none placeholder:text-[#929991] sm:text-[17px]"
              aria-label="Search talent or projects"
            />
            <button type="submit" aria-label="Search" className="flex aspect-square w-[52px] shrink-0 items-center justify-center rounded-xl bg-[#294CE8] text-white hover:bg-[#1D3AC4]">
              <ArrowRight size={23} />
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-[14px]">
            <span className="font-bold">Popular:</span>
            {["UI/UX design", "Development", "Video editing"].map((item) => (
              <button key={item} onClick={() => setSearch(item)} className="text-[#858D85] underline decoration-[#D3D5CD] underline-offset-4 hover:text-[#294CE8]">
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* HERO GRAPHIC */}
        <div className="relative flex w-full items-center justify-center py-12 sm:py-16 lg:w-[45%] lg:py-20">
          <div className="absolute left-[12%] top-[8%] aspect-[0.86] w-[76%] rotate-[4deg] rounded-[9%] bg-[#DCE2FF]" />

          <div className="absolute right-[0%] top-[3%] z-10 flex w-[45%] rotate-[6deg] flex-col gap-3 rounded-[22px] bg-[#A8E36C] p-[5%] shadow-xl sm:rounded-[28px]">
            <p className="text-[clamp(9px,1vw,14px)] font-bold uppercase tracking-[1px] text-[#45662B]">Project success</p>
            <p className="text-[clamp(32px,4vw,58px)] font-extrabold leading-none tracking-[-2px]">98%</p>
            <p className="text-[clamp(10px,1.1vw,15px)] text-[#45662B]">of clients hire again</p>
          </div>

          <div className="relative z-20 mr-[12%] mt-[8%] flex w-[70%] -rotate-[3deg] flex-col rounded-[24px] bg-[#17241E] p-[6%] text-white shadow-[0_25px_45px_rgba(18,30,22,0.18)] sm:rounded-[30px]">
            <div className="flex items-start justify-between gap-3">
              <span className="flex aspect-square w-[19%] items-center justify-center rounded-full bg-[#F4C5B3] text-[clamp(11px,1vw,15px)] font-bold text-[#584039]">MC</span>
              <span className="rounded-full bg-[#29372F] px-3 py-2 text-[clamp(9px,0.8vw,12px)] text-[#D6E3D9]">Available</span>
            </div>
            <p className="mt-[12%] text-[clamp(16px,1.7vw,25px)] font-bold">Maya Chen</p>
            <p className="mt-2 text-[clamp(11px,1.1vw,15px)] text-[#B0BDB4]">Senior Product Designer</p>
            <div className="mt-4 flex flex-wrap items-center gap-1 text-[#F6C84B]">
              {[1, 2, 3, 4, 5].map((star) => <Star key={star} size={15} fill="currentColor" strokeWidth={0} />)}
              <span className="ml-2 text-[12px] font-bold text-white">5.0</span>
            </div>
          </div>

          <div className="absolute -bottom-[2%] right-[1%] z-30 flex w-[50%] rotate-[2deg] flex-col rounded-[22px] border border-[#F0EFE8] bg-white p-[5%] shadow-[0_20px_35px_rgba(20,30,20,0.12)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[clamp(9px,0.9vw,13px)] font-bold uppercase tracking-[1px] text-[#8B948C]">Active project</span>
              <span className="aspect-square w-[8px] rounded-full bg-[#63C99A]" />
            </div>
            <p className="mt-4 text-[clamp(12px,1.4vw,19px)] font-bold">Fintech mobile app</p>
            <div className="mt-4 flex w-full overflow-hidden rounded-full bg-[#E8E9E5] py-[3px]">
              <div className="w-[72%] rounded-full bg-[#294CE8] py-[3px]" />
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 text-[clamp(9px,0.8vw,12px)] text-[#8B948C]">
              <span>Design system</span>
              <span>72%</span>
            </div>
          </div>
        </div>
      </section>

      {/* TRUSTED COMPANIES */}
      <section className="border-y border-[#F0EFE8] bg-[#FCFBF8]">
        <div className="mx-auto flex w-[90%] flex-wrap items-center justify-between gap-6 py-8 lg:w-[86%]">
          <p className="text-[13px] font-bold uppercase tracking-[1.5px] text-[#90968F]">Trusted by teams at</p>
          {[
            ["Northstar", "font-extrabold"],
            ["MONO", "font-bold tracking-[1px]"],
            ["Vertex", "font-bold italic"],
            ["EMBER", "font-extrabold tracking-[2px]"],
            ["plain.", "font-bold"],
          ].map(([brand, style]) => (
            <span key={brand} className={`text-[21px] text-[#858B84] sm:text-[24px] ${style}`}>{brand}</span>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto flex w-[90%] flex-col py-20 sm:py-24 lg:w-[86%] lg:py-28" id="service">
        <SectionLabel>Explore the network</SectionLabel>


        {/* Services Section */}
        <div className="flex w-full flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="font-['Montserrat',sans-serif] text-[21px] font-extrabold text-[#19251F] sm:text-[24px]">
              Explore Services
            </h2>

            <p className="text-[13px] text-[#788079]">
              Discover different service categories and find opportunities that match your skills.
            </p>
          </div>

          <div className="flex w-full flex-wrap gap-5">
            {[
              {
                title: "Web Development",
                description: "Websites, web applications and custom development.",
                icon: "💻",
                color: "bg-[#EEF1FF]",
              },
              {
                title: "Graphic Design",
                description: "Logos, branding, illustrations and creative designs.",
                icon: "🎨",
                color: "bg-[#FFF0E8]",
              },
              {
                title: "Content Writing",
                description: "Articles, blogs, copywriting and proofreading.",
                icon: "✍️",
                color: "bg-[#F4EDFF]",
              },
              {
                title: "Digital Marketing",
                description: "SEO, social media and online marketing services.",
                icon: "📈",
                color: "bg-[#EAF7ED]",
              },
              {
                title: "Video Editing",
                description: "Video editing, reels and motion graphics.",
                icon: "🎬",
                color: "bg-[#FFF4DF]",
              },
              {
                title: "Mobile App Development",
                description: "Android, iOS and cross-platform applications.",
                icon: "📱",
                color: "bg-[#E8F5FA]",
              },
            ].map((service) => (
              <div
                key={service.title}
                className="flex w-full  flex-col gap-4 rounded-[22px] border border-[#EAE9E1] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#294CE8]/40 hover:shadow-lg sm:w-[31%]"
              >
                <div className={`flex aspect-square w-[55px] items-center justify-center rounded-2xl text-[27px] ${service.color}`}>
                  {service.icon}
                </div>

                <div className="flex flex-col gap-2">
                  <h3 className="text-[21px] font-extrabold text-[#19251F]">
                    {service.title}
                  </h3>

                  <p className="text-[14px] leading-6 text-[#788079]">
                    {service.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </section>

      {/* FEATURED EXPERTS */}

      {/* FEATURED EXPERTS */}
      <section className="bg-[#17241E] text-white" id="developer">
        <div className="mx-auto flex w-[90%] flex-col items-start justify-between gap-12 py-20 sm:py-24 lg:w-[86%] lg:flex-row lg:items-center lg:gap-16 lg:py-28">

          <div className="flex w-full flex-col items-start lg:w-[43%]">
            <SectionLabel light>Top talent, ready now</SectionLabel>

            <h2 className="text-[clamp(36px,4.5vw,58px)] font-extrabold leading-[1.12] tracking-[-2px]">
              Hire with confidence, not guesswork.
            </h2>

            <p className="mt-6 text-[18px] leading-[1.9] text-[#A6B2A9]">
              Meet talented freelancers who are part of the Workora community.
              Find the right people for your next project.
            </p>

            <div className="mt-7">
              <PrimaryButton href="/talent">Meet our experts</PrimaryButton>
            </div>
          </div>

          <div className="flex w-full flex-col gap-4 lg:w-[53%]">

            {loadingFreelancers ? (
              <div className="rounded-[22px] border border-white/[0.07] bg-white/[0.065] p-8 text-center text-[#A6B2A9]">
                Loading freelancers...
              </div>
            ) : freelancers.length > 0 ? (

              freelancers.map((freelancer) => (
                <div
                  key={freelancer._id}
                  className="flex items-center gap-5 rounded-[22px] border border-white/[0.07] bg-white/[0.065] p-5 transition hover:bg-white/[0.1] sm:p-6"
                >

                  {freelancer.profileImage ? (
                    <img
                      src={freelancer.profileImage}
                      alt={`${freelancer.firstName} ${freelancer.lastName}`}
                      className="h-[65px] w-[65px] shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-[65px] w-[65px] shrink-0 items-center justify-center rounded-full bg-[#A8E36C] text-lg font-bold text-[#19251F]">
                      {`${freelancer.firstName?.[0] || ""}${freelancer.lastName?.[0] || ""}`}
                    </div>
                  )}

                  <div className="flex min-w-0 flex-col gap-2">
                    <p className="text-[18px] font-bold">
                      {freelancer.firstName} {freelancer.lastName}
                    </p>

                    <p className="text-[14px] leading-6 text-[#A6B2A9]">
                      {freelancer.about?.trim() ||
                        "Freelancer and member of the Workora community."}
                    </p>
                  </div>

                </div>
              ))

            ) : (
              <div className="rounded-[22px] border border-white/[0.07] bg-white/[0.065] p-8 text-center">
                <p className="text-lg font-bold">No freelancers yet</p>
                <p className="mt-2 text-sm text-[#A6B2A9]">
                  Registered freelancer profiles will appear here.
                </p>
              </div>
            )}

          </div>
        </div>
      </section>


      <HowItWorks></HowItWorks>

      {/* TESTIMONIALS */}
      <section className="mx-auto flex w-[90%] flex-col py-20 sm:py-24 lg:w-[86%] lg:py-28" id="review">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col">
            <SectionLabel>Client stories</SectionLabel>
            <h2 className="text-[clamp(32px,4vw,52px)] font-extrabold tracking-[-2px]">
              Loved by ambitious teams.
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => changeStory(-1)} aria-label="Previous testimonial" className="flex aspect-square w-[48px] items-center justify-center rounded-full border border-[#E7E6DE] bg-white hover:border-[#294CE8] hover:text-[#294CE8]">
              <ArrowLeft size={21} />
            </button>
            <button onClick={() => changeStory(1)} aria-label="Next testimonial" className="flex aspect-square w-[48px] items-center justify-center rounded-full bg-[#294CE8] text-white hover:bg-[#1D3AC4]">
              <ArrowRight size={21} />
            </button>
          </div>
        </div>

        <div className="flex flex-col overflow-hidden rounded-[28px] border border-[#ECEBE5] bg-white shadow-[0_15px_40px_rgba(25,35,25,0.06)] md:flex-row">
          <div className="flex w-full flex-col items-start justify-between gap-10 p-7 sm:p-10 lg:p-14 md:w-[72%]">
            <div className="flex flex-col">
              <div className="mb-7 flex items-center gap-1 text-[#F3B847]">
                {[1, 2, 3, 4, 5].map((star) => <Star key={star} size={19} fill="currentColor" strokeWidth={0} />)}
              </div>
              <blockquote className="text-[clamp(23px,3vw,36px)] font-bold leading-[1.4] tracking-[-1px]">
                “{story.quote}”
              </blockquote>
            </div>

            <div className="flex items-center gap-4">
              <span className="flex aspect-square w-[52px] items-center justify-center rounded-full bg-[#DFE5FF] text-[14px] font-bold text-[#294CE8]">
                {story.initials}
              </span>
              <div className="flex flex-col gap-2">
                <p className="text-[16px] font-bold">{story.name}</p>
                <p className="text-[14px] text-[#90968F]">{story.role}</p>
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col justify-between gap-8 bg-[#A8E36C] p-7 sm:p-10 md:w-[28%]">
            <p className="text-[13px] font-bold uppercase tracking-[1.5px] text-[#47672D]">The result</p>

            <div className="flex flex-col gap-3">
              <p className="text-[clamp(38px,5vw,58px)] font-extrabold leading-none tracking-[-2px] text-[#24371B]">
                {story.result}
              </p>
              <p className="text-[15px] text-[#47672D]">{story.label}</p>
            </div>

            <div className="flex items-center gap-3">
              {stories.map((item, index) => (
                <button
                  key={item.name}
                  onClick={() => setStoryIndex(index)}
                  aria-label={`Show testimonial ${index + 1}`}
                  className={`rounded-full py-[4px] transition-all ${index === storyIndex ? "w-[30px] bg-[#29451E]" : "w-[10px] bg-[#6FAD43]"}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer></Footer>

    </main>
  );
}
