
import {
  Workflow,
  Users,
  MessageCircle,
  CreditCard,
  ArrowRight,
} from "lucide-react";

const steps = [
  {
    id: 1,
    title: "Post a Project",
    description:
      "Share your project requirements, budget, and deadlines to get started.",
    icon: Workflow,
  },
  {
    id: 2,
    title: "Find the Right Talent",
    description:
      "Explore verified freelancers and hire the perfect expert for your project.",
    icon: Users,
  },
  {
    id: 3,
    title: "Collaborate & Track",
    description:
      "Communicate with your team, manage tasks, and track project progress.",
    icon: MessageCircle,
  },
  {
    id: 4,
    title: "Payment & Delivery",
    description:
      "Review completed work and manage payments through your project workflow.",
    icon: CreditCard,
  },
];

export default function HowItWorks() {
  return (
    <section className="flex w-full flex-col items-center bg-white px-[5%] py-[7%]" id="about">

      {/* Section Heading */}
      <div className="flex w-full flex-col items-center gap-4 text-center">

        <span className="rounded-full bg-[#EEF1FF] px-5 py-2 text-[12px] font-bold uppercase tracking-[2px] text-[#294CE8] sm:text-[14px]">
          Simple process, better results
        </span>

        <h2 className="font-['Montserrat',sans-serif] text-[32px] font-extrabold leading-tight tracking-[-1.5px] text-[#19251F] sm:text-[40px] md:text-[48px]">
          How Workora Works
        </h2>

        <p className="w-full text-[15px] leading-[1.8] text-[#737D76] sm:w-[75%] sm:text-[17px] lg:w-[55%]">
          A simple and professional workflow that connects clients
          with talented freelancers and makes every project easier.
        </p>
      </div>

      {/* Cards */}
      <div className="mt-[7%] flex w-full flex-wrap justify-between gap-y-6">

        {steps.map((step) => {
          const Icon = step.icon;

          return (
            <div
              key={step.id}
              className="group flex w-full flex-col items-center rounded-[28px] border border-[#F0EAF8] bg-[#F9F5FF] px-[5%] py-9 text-center shadow-[0_8px_18px_rgba(25,37,31,0.08)] transition-all duration-300 hover:-translate-y-2 hover:border-[#294CE8]/20 hover:shadow-[0_15px_30px_rgba(41,76,232,0.12)] sm:w-[48%] lg:w-[23%] lg:px-[2%] lg:py-[3.5%]"
            >

              {/* Icon */}
              <div className="mb-7 flex aspect-square w-[65px] items-center justify-center rounded-[18px] bg-[#E8EDFF] text-[#294CE8] transition-all duration-300 group-hover:bg-[#294CE8] group-hover:text-white sm:w-[75px]">
                <Icon
                  size={38}
                  strokeWidth={2.5}
                />
              </div>

              {/* Title */}
              <h3 className="mb-4 font-['Montserrat',sans-serif] text-[19px] font-extrabold leading-snug text-[#19251F] sm:text-[21px]">
                {step.title}
              </h3>

              {/* Description */}
              <p className="text-[14px] leading-[1.9] text-[#66716B] sm:text-[16px]">
                {step.description}
              </p>

              

            </div>
          );
        })}

      </div>

     

    </section>
  );
}
