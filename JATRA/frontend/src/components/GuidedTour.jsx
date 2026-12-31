
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { destinations } from "../data/destinations";
import {
  X,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Compass,
} from "lucide-react";

import taraHappy from "../assets/tara-happy.png";
import taraCurious from "../assets/tara-curious.png";
import taraHelpful from "../assets/tara-helpful.png";
import taraThinking from "../assets/tara-thinking.png";
import taraReward from "../assets/tara-reward.png";
import taraDestination from "../assets/tara-destination.png";

const steps = [
  {
    title: "Welcome to JATRA!",
    text: "Namaste, traveller! I'm TARA, your travel companion. Let me show you around the unexplored heart of India.",
    image: taraHappy,
    route: "/",
    target: null,
  },
  {
    title: "Explore destinations",
    text: "Discover Jharkhand's waterfalls, scenic hills, wildlife and cultural heritage. Explore the destination cards and category filters!",
    image: taraCurious,
    route: "/",
    target: "destinations",
  },
  {
    title: "Discover every destination",
    text: "Open a destination to explore photographs, highlights, visitor information and location details. There's so much to discover!",
    image: taraDestination,
    route: destinations[0]
      ? `/destinations/${destinations[0].slug}`
      : "/",
    target: null,
  },
  {
    title: "Plan your journey",
    text: "Choose your starting city, interests, budget, travel pace and trip duration. JATRA will recommend destinations and arrange your itinerary.",
    image: taraThinking,
    route: "/plan",
    target: null,
  },
  {
    title: "Meet TARA",
    text: "Need help? I'm right here! Open the floating chatbot to ask about destinations and travel around Jharkhand. I can also respond in six languages.",
    image: taraHelpful,
    route: "/",
    target: null,
  },
  {
    title: "Sustainability rewards",
    text: "Make your travels greener! Log in to your JATRA account, visit Sustainability Rewards and scan a participating vendor's QR code to earn points. You can check your points balance and reward history right here!",
    image: taraReward,
    route: "/rewards",
    target: null,
  },
  {
    title: "Local workspace",
    text: "Coming soon! A dedicated space for local vendors and artisans to showcase their offerings and connect with travellers.",
    image: taraHelpful,
    route: "/",
    target: null,
  },
];

export default function GuidedTour() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  const current = steps[step];

  useEffect(() => {
    if (!open) return;

    if (location.pathname !== current.route) {
      navigate(current.route);
      return;
    }

    if (current.target) {
      const element = document.getElementById(current.target);

      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    } else {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  }, [open, step, location.pathname, current, navigate]);

  useEffect(() => {
    if (!open || !current.target) return;

    const element = document.getElementById(current.target);
    if (!element) return;

    element.classList.add("jatra-tour-highlight");

    return () => {
      element.classList.remove("jatra-tour-highlight");
    };
  }, [open, step, current.target]);

  const startTour = () => {
    setStep(0);
    setOpen(true);
  };

  const nextStep = () => {
    if (step === steps.length - 1) {
      setOpen(false);
      setStep(0);
      navigate("/");
      return;
    }

    setStep((previous) => previous + 1);
  };

  const previousStep = () => {
    if (step > 0) {
      setStep((previous) => previous - 1);
    }
  };

  const closeTour = () => {
    setOpen(false);
    setStep(0);
  };

  return (
    <>
      <style>{`
        .jatra-tour-highlight {
          position: relative;
          z-index: 41;
          outline: 3px solid #D9A85B;
          outline-offset: 6px;
          border-radius: 12px;
          box-shadow: 0 0 0 9999px rgba(0,0,0,0.12),
                      0 0 25px rgba(217,168,91,0.35);
          transition: outline 0.3s ease;
        }
      `}</style>

      {!open && (
        <button
          onClick={startTour}
          className="fixed bottom-6 left-6 z-[60] flex items-center gap-2 rounded-full bg-[#D9A85B] px-5 py-3 font-semibold text-[#17241A] shadow-xl transition hover:bg-white"
        >
          <Compass size={19} />
          Take a tour
        </button>
      )}

      {open && (
        <div className="fixed bottom-5 right-5 z-[100] w-[calc(100%-40px)] max-w-sm overflow-hidden rounded-3xl border border-[#D9A85B]/50 bg-[#14251A] shadow-2xl sm:bottom-7 sm:right-7">
          <div className="p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-[#D9A85B] bg-[#1C3022]">
                  <img
                    src={current.image}
                    alt="TARA"
                    className="h-full w-full object-cover"
                  />
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-[3px] text-[#D9A85B]">
                    Your JATRA guide
                  </p>
                  <p className="font-display text-xl text-white">
                    TARA
                  </p>
                </div>
              </div>

              <button
                onClick={closeTour}
                aria-label="Close tour"
                className="rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-4 flex gap-1">
              {steps.map((item, index) => (
                <div
                  key={item.title}
                  className={`h-1 flex-1 rounded-full ${
                    index <= step
                      ? "bg-[#D9A85B]"
                      : "bg-white/15"
                  }`}
                />
              ))}
            </div>

            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[3px] text-[#D9A85B]">
              Stop {step + 1} of {steps.length}
            </p>

            <h2 className="mb-2 font-display text-3xl font-semibold text-white">
              {current.title}
            </h2>

            <p className="min-h-[85px] text-sm leading-7 text-white/70">
              {current.text}
            </p>

            <div className="mt-5 flex items-center justify-between gap-2">
              <button
                onClick={previousStep}
                disabled={step === 0}
                className="flex items-center gap-1 rounded-full border border-white/20 px-3 py-2.5 text-xs text-white hover:border-[#D9A85B] disabled:opacity-30"
              >
                <ArrowLeft size={14} />
                Back
              </button>

              <button
                onClick={closeTour}
                className="text-xs text-white/50 hover:text-white"
              >
                Skip
              </button>

              <button
                onClick={nextStep}
                className="flex items-center gap-2 rounded-full bg-[#D9A85B] px-5 py-2.5 text-xs font-semibold text-[#17241A] hover:bg-white"
              >
                {step === steps.length - 1 ? "Finish" : "Next"}
                {step === steps.length - 1 ? (
                  <Sparkles size={14} />
                ) : (
                  <ArrowRight size={14} />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
