import React, { useState, useEffect } from "react";
import {
  Hexagon,
  Shield,
  Zap,
  AlertOctagon,
  Lock,
  PhoneCall,
  ArrowRight,
  ArrowLeft,
  X,
  CheckCircle,
} from "lucide-react";

export interface InstructionSlide {
  badge: string;
  badgeColor: string;
  title: string;
  instruction: string;
  distressCode: string;
  codeAction: string;
  inputLocation: string;
  icon: "shield" | "zap" | "duress" | "vault" | "phone";
}

export const SAFETY_BRIEFING_SLIDES: InstructionSlide[] = [
  {
    badge: "Step 1 of 8",
    badgeColor: "text-sky-400 border-sky-500/40 bg-sky-950/60",
    title: "Getting started",
    instruction: "Open the guide in private. Use the arrows to move between topics. You can return here at any time.",
    distressCode: "Panic Hide",
    codeAction: "Return to the everyday screen.",
    inputLocation: "Close briefing takes you back to where you started.",
    icon: "zap",
  },
  {
    badge: "Step 2 of 8",
    badgeColor: "text-blue-400 border-blue-500/40 bg-blue-950/60",
    title: "Everyday screens",
    instruction: "PowerCalc estimates electricity units. Kingsmen displays messages and artwork. The launcher gives you an alternative home screen.",
    distressCode: "PowerCalc",
    codeAction: "Enter an amount and select Calculate Units & Generate Token.",
    inputLocation: "Sample tokens cannot recharge a meter.",
    icon: "zap",
  },
  {
    badge: "Step 3 of 8",
    badgeColor: "text-emerald-400 border-emerald-500/40 bg-emerald-950/60",
    title: "Find Safe Haven",
    instruction: "On PowerCalc, enter 8426 as the purchase amount and submit. In the full Kingsmen player, tap the album cover three times within 800 milliseconds.",
    distressCode: "App Launcher",
    codeAction: "Type 8426 in the launcher search field.",
    inputLocation: "The standalone player demo only includes media controls.",
    icon: "vault",
  },
  {
    badge: "Step 4 of 8",
    badgeColor: "text-indigo-400 border-indigo-500/40 bg-indigo-950/60",
    title: "Your safety network",
    instruction: "Follow the setup prompts. Choose an alias and private safe word, add at least one trusted emergency contact, then review permissions.",
    distressCode: "ICE contacts",
    codeAction: "Use a number you have verified with the contact.",
    inputLocation: "Check that changes were saved before relying on them.",
    icon: "shield",
  },
  {
    badge: "Step 5 of 8",
    badgeColor: "text-rose-400 border-rose-500/40 bg-rose-950/60",
    title: "Plan ahead",
    instruction: "Use the planning area to review essentials and locate a care centre. Check its address and opening hours before travel.",
    distressCode: "Location",
    codeAction: "A nearby result depends on available coordinates.",
    inputLocation: "Browse by province if your location is unavailable.",
    icon: "duress",
  },
  {
    badge: "Step 6 of 8",
    badgeColor: "text-cyan-400 border-cyan-500/40 bg-cyan-950/60",
    title: "Keep records private",
    instruction: "Open Vault and complete the unlock prompt. Review each incident before saving. Use fictional details for practice.",
    distressCode: "Exports",
    codeAction: "Files saved outside the vault may remain visible.",
    inputLocation: "Check the destination and recipient before sharing.",
    icon: "shield",
  },
  {
    badge: "Step 7 of 8",
    badgeColor: "text-amber-400 border-amber-500/40 bg-amber-950/60",
    title: "Understand SOS",
    instruction: "Location, permissions, coverage and provider availability affect delivery. Avoid live triggers during practice.",
    distressCode: "Simulation",
    codeAction: "A simulation cannot confirm live delivery.",
    inputLocation: "A queued message or screen colour change cannot prove help is coming.",
    icon: "shield",
  },
  {
    badge: "Step 8 of 8",
    badgeColor: "text-teal-400 border-teal-500/40 bg-teal-950/60",
    title: "Get urgent help",
    instruction: "In immediate danger in South Africa, call emergency services if safe to do so.",
    distressCode: "112 mobile · 10111 police",
    codeAction: "GBV Command Centre 0800 428 428",
    inputLocation: "Calling requires an available network.",
    icon: "phone",
  },
];

interface Props {
  onComplete: () => void;
  onPanicLock: () => void;
}

export const SafetyBriefingLoader: React.FC<Props> = ({ onComplete, onPanicLock }) => {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const dialogRef = React.useRef<HTMLDialogElement>(null);

  React.useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  useEffect(() => {
    if (isPaused || index === SAFETY_BRIEFING_SLIDES.length - 1) return;
    const timer = window.setTimeout(() => setIndex(index + 1), 12000);
    return () => window.clearTimeout(timer);
  }, [isPaused, index]);

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPaused(true);
    if (index < SAFETY_BRIEFING_SLIDES.length - 1) {
      setIndex(index + 1);
    } else {
      onComplete();
    }
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPaused(true);
    if (index > 0) {
      setIndex(index - 1);
    }
  };

  const currentSlide = SAFETY_BRIEFING_SLIDES[index];

  return (
    <dialog
      ref={dialogRef}
      onCancel={onPanicLock}
      onKeyDown={(event) => {
        // Tabbing into browser chrome would trigger the window blur panic lock.
        if (event.key !== "Tab") return;
        const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled");
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.target === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }}
      aria-modal="true"
      aria-label="Umkhuseli Safety briefing"
      className="fixed inset-0 m-0 h-full w-full max-h-none max-w-none bg-[#030712] text-white flex flex-col items-center gap-4 overflow-y-auto overscroll-contain px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6"
    >
      {/* Top Header Bar */}
      <div className="w-full max-w-xl flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-sky-400" />
          <span className="font-bold text-white tracking-wide uppercase text-[11px]">
            Umkhuseli: How to use Umkhuseli
          </span>
        </div>
        <button
          type="button"
          onClick={onPanicLock}
          className="flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-[11px] font-semibold transition-colors"
        >
          <span>Panic Hide</span>
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Center Interactive Anchor & Content */}
      <div className="w-full max-w-xl flex flex-col items-center text-center space-y-3">
        {/* Visual Anchor: Rotating Hexagon with Glowing Symbol */}
        <div className="relative flex h-16 w-16 items-center justify-center sm:h-20 sm:w-20">
          <div className="absolute inset-0 bg-sky-500/15 blur-2xl rounded-full animate-pulse" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Hexagon className="h-full w-full text-sky-500/60 animate-[spin_18s_linear_infinite]" />
          </div>
          <div className="relative z-10 w-12 h-12 rounded-full bg-slate-900 border border-sky-400/50 flex items-center justify-center shadow-lg shadow-sky-500/20">
            {currentSlide.icon === "zap" && <Zap className="w-6 h-6 text-amber-400 fill-amber-400/40" />}
            {currentSlide.icon === "vault" && <Lock className="w-6 h-6 text-emerald-400" />}
            {currentSlide.icon === "duress" && <AlertOctagon className="w-6 h-6 text-rose-400 animate-pulse" />}
            {currentSlide.icon === "shield" && <Shield className="w-6 h-6 text-sky-400" />}
            {currentSlide.icon === "phone" && <PhoneCall className="w-6 h-6 text-teal-400" />}
          </div>
        </div>

        {/* Badge & Title */}
        <div className="space-y-2">
          <span
            className={`inline-block px-3 py-1 rounded-full border text-[10px] font-bold tracking-widest uppercase transition-colors ${currentSlide.badgeColor}`}
          >
            {currentSlide.badge}
          </span>
          <h2
            key={currentSlide.title}
            className="text-xl sm:text-2xl font-black text-white tracking-tight animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            {currentSlide.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
            {currentSlide.instruction}
          </p>
        </div>

        {/* Highlighted Distress Code & Input Location Card */}
        <div className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 text-left shadow-2xl space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                Key point
              </span>
              <span className="font-mono text-base font-black text-amber-400 tracking-wider">
                {currentSlide.distressCode}
              </span>
            </div>
            <div className="text-right sm:text-right">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                What to expect
              </span>
              <span className="text-xs font-semibold text-sky-300">
                {currentSlide.codeAction}
              </span>
            </div>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider mb-1">
              Remember
            </span>
            <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-emerald-400 flex items-center gap-2">
              <span className="text-slate-500">▶</span>
              <span>{currentSlide.inputLocation}</span>
            </div>
          </div>
        </div>

        {/* Slide Indicators & Manual Step Controls (WCAG 2.5.8 Compliant Touch Targets >= 32px) */}
        <div className="flex w-full flex-wrap items-center justify-center gap-1 pt-1 sm:justify-between">
          <button
            type="button"
            onClick={handlePrev}
            disabled={index === 0}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-800/80 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed text-slate-300 transition-colors"
            title="Previous instruction"
            aria-label="Previous instruction"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* Dots with 32x32px Accessible Touch Targets */}
          <div className="flex min-w-0 flex-wrap items-center justify-center gap-0.5">
            {SAFETY_BRIEFING_SLIDES.map((_, i) => (
              <button
                type="button"
                key={i}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPaused(true);
                  setIndex(i);
                }}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-800/60 focus:outline-none focus:ring-2 focus:ring-sky-400 transition-colors"
                aria-label={`Go to instruction ${i + 1}`}
              >
                <span
                  className={`block h-2 rounded-full transition-all ${
                    i === index ? "w-6 bg-sky-400" : "w-2 bg-slate-600 hover:bg-slate-400"
                  }`}
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors"
            title={index === SAFETY_BRIEFING_SLIDES.length - 1 ? "Close briefing" : "Next instruction"}
            aria-label={index === SAFETY_BRIEFING_SLIDES.length - 1 ? "Close briefing" : "Next instruction"}
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Progress Bar */}
        <button type="button" className="py-2 text-sm text-sky-200" onClick={() => {
          if (index === SAFETY_BRIEFING_SLIDES.length - 1) {
            setIndex(0);
            setIsPaused(false);
          } else setIsPaused(!isPaused);
        }}>
          {index === SAFETY_BRIEFING_SLIDES.length - 1 ? "Replay guide" : isPaused ? "Resume slides" : "Pause slides"}
        </button>
        <div className="relative w-48 h-1 mx-auto overflow-hidden bg-slate-800 rounded-full">
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-sky-500 via-teal-400 to-amber-400 transition-all duration-500 rounded-full"
            style={{ width: `${((index + 1) / SAFETY_BRIEFING_SLIDES.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Bottom Action Footer */}
      <div className="w-full max-w-xl flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-800/80 text-xs">
        <button
          type="button"
          onClick={onComplete}
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-teal-500 hover:from-sky-500 hover:to-teal-400 text-white font-bold text-xs tracking-wide shadow-lg shadow-sky-600/20 transition-all flex items-center justify-center gap-2"
        >
          <span>Close briefing</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

    </dialog>
  );
};

export default SafetyBriefingLoader;
