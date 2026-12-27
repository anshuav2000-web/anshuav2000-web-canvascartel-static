import { useEffect, useId, useRef } from "react";
import { ArrowRight, Briefcase, Building2, Globe, Palette, PenTool, Search, Share2, Target, X } from "lucide-react";
import brandLogo from "@/assets/brand-logo.png";

type LeadSuccessPopupProps = {
  open: boolean;
  name: string;
  serviceValue?: string;
  serviceLabel?: string;
  onClose: () => void;
  onBackToWebsite: () => void;
};

const normalize = (value: string) => value.toLowerCase().trim();

const getServiceMessage = (name: string, serviceValue?: string, serviceLabel?: string) => {
  const key = normalize(`${serviceValue || ""} ${serviceLabel || ""}`);
  const safeName = name.trim() || "there";

  if (key.includes("social") || key.includes("smm")) {
    return {
      label: serviceLabel || "Social Media Management",
      icon: Share2,
      message: `We're excited to help ${safeName} build a stronger social presence with thoughtful content, engaging creatives, and a consistent strategy that turns attention into meaningful growth.`,
    };
  }
  if (key.includes("performance")) {
    return {
      label: serviceLabel || "Performance Marketing",
      icon: Target,
      message: `We're excited to help ${safeName} reach the right audience through targeted campaigns, data-driven optimisation, and performance-focused marketing.`,
    };
  }
  if (key.includes("seo") || key.includes("search engine")) {
    return {
      label: serviceLabel || "SEO",
      icon: Search,
      message: `We're excited to help ${safeName} improve online visibility, strengthen search rankings, and attract more relevant organic traffic.`,
    };
  }
  if (key.includes("website") || key.includes("web")) {
    return {
      label: serviceLabel || "Website Development",
      icon: Globe,
      message: `We're excited to help ${safeName} create a powerful digital experience with modern design, seamless functionality, and a website that represents the brand.`,
    };
  }
  if (key.includes("brand identity")) {
    return {
      label: serviceLabel || "Brand Identity",
      icon: PenTool,
      message: `We're excited to help ${safeName} build a memorable brand identity with a clear visual direction, consistent branding, and a distinctive personality.`,
    };
  }
  if (key.includes("graphic") || key.includes("advertisement") || key.includes("design")) {
    return {
      label: serviceLabel || "Graphic Design",
      icon: Palette,
      message: `We're excited to help ${safeName} create a distinctive visual identity through thoughtful design and impactful creative communication.`,
    };
  }
  if (key.includes("marketing strategy") || (key.includes("marketing") && key.includes("strategy"))) {
    return {
      label: serviceLabel || "Marketing Strategy",
      icon: Briefcase,
      message: `We're excited to help ${safeName} build a smarter marketing strategy, reach the right audience, and turn business objectives into measurable growth.`,
    };
  }
  if (key.includes("marketing")) {
    return {
      label: serviceLabel || "Marketing Strategy",
      icon: Briefcase,
      message: `We're excited to help ${safeName} build a smarter marketing strategy, reach the right audience, and turn business objectives into measurable growth.`,
    };
  }
  if (key.includes("brand")) {
    return {
      label: serviceLabel || "Brand Identity",
      icon: PenTool,
      message: `We're excited to help ${safeName} build a memorable brand identity with a clear visual direction, consistent branding, and a distinctive personality.`,
    };
  }

  return {
    label: serviceLabel || "Your Selected Service",
    icon: Briefcase,
    message: "Thank you for considering Canvas Cartel. We're looking forward to understanding your requirements and exploring how we can help your business grow.",
  };
};

export function LeadSuccessPopup({ open, name, serviceValue, serviceLabel, onClose, onBackToWebsite }: LeadSuccessPopupProps) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => closeRef.current?.focus(), 50);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const safeName = name.trim() || "there";
  const service = getServiceMessage(safeName, serviceValue, serviceLabel);
  const ServiceIcon = service.icon;
  const displayServiceLabel = (serviceLabel || service.label || "General Enquiry").trim();

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <style>{`
        @keyframes ccPopupFade { from { opacity: 0 } to { opacity: 1 } }
        @keyframes ccPopupScale { from { opacity: 0; transform: translateY(12px) scale(.96) } to { opacity: 1; transform: translateY(0) scale(1) } }
        @keyframes ccCheckDraw { 0% { stroke-dashoffset: 28; opacity: .4 } 100% { stroke-dashoffset: 0; opacity: 1 } }
        @keyframes ccGlowPulse { 0%,100% { box-shadow: 0 0 0 1px rgba(220,38,38,.55), 0 0 24px rgba(220,38,38,.18), 0 24px 80px rgba(0,0,0,.65); } 50% { box-shadow: 0 0 0 1px rgba(220,38,38,.7), 0 0 36px rgba(220,38,38,.26), 0 24px 80px rgba(0,0,0,.65); } }
        @media (prefers-reduced-motion: reduce) {
          .cc-popup-overlay, .cc-popup-panel, .cc-check-path, .cc-glow { animation: none !important; transition: none !important; }
        }
      `}</style>

      <div
        className="cc-popup-overlay absolute inset-0 bg-black/72 backdrop-blur-[6px]"
        style={{ animation: "ccPopupFade .28s ease-out" }}
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className="cc-popup-panel cc-glow relative z-10 w-full max-w-[560px] overflow-y-auto rounded-[20px] border border-red-600/70 bg-[#0a0a0a] px-6 py-7 text-center sm:px-10 sm:py-9"
        style={{ animation: "ccPopupScale .32s cubic-bezier(.16,1,.3,1), ccGlowPulse 3s ease-in-out .4s infinite", maxHeight: "calc(100svh - 2rem)" }}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/5 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-6 flex justify-center">
          <img src={brandLogo} alt="Canvas Cartel" className="h-12 w-auto max-w-[180px] object-contain sm:h-14" draggable={false} />
        </div>

        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/12 ring-1 ring-emerald-500/40">
          <svg viewBox="0 0 24 24" className="h-8 w-8 text-emerald-400" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" className="opacity-60" />
            <path d="M7.5 12.5l3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="cc-check-path" style={{ strokeDasharray: 28, strokeDashoffset: 0, animation: "ccCheckDraw .55s ease-out .15s both" }} />
          </svg>
        </div>

        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-red-500/90">Enquiry Received</p>
        <h2 id={titleId} className="font-display text-3xl font-bold tracking-tight text-white sm:text-[2.2rem]">
          Thank You, <span className="text-white">{safeName}!</span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-[15px]">Your enquiry has been received successfully.</p>

        <div className="mx-auto mt-6 flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-700 to-transparent" />
          <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-700 to-transparent" />
        </div>

        <div className="mt-6">
          <div className="mx-auto inline-flex max-w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-500/10 text-red-400 ring-1 ring-red-500/20">
              <ServiceIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0 text-left">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-zinc-500">Your Selected Service</p>
              <p className="mt-0.5 truncate text-sm font-semibold text-white sm:text-[15px]">{displayServiceLabel}</p>
            </div>
          </div>
        </div>

        <p className="mx-auto mt-6 max-w-[440px] text-sm leading-7 text-zinc-400 sm:text-[15px]">{service.message}</p>

        <div className="mx-auto mt-6 flex max-w-[320px] items-center justify-between rounded-lg border border-white/8 bg-white/[0.02] px-4 py-3 text-sm">
          <span className="flex items-center gap-2 text-zinc-500">
            <Building2 className="h-4 w-4 text-zinc-500" />
            Company
          </span>
          <span className="font-medium text-zinc-200">Canvas Cartel</span>
        </div>

        <p className="mt-6 text-sm text-zinc-400">Our team will review your requirements and get in touch with you shortly.</p>

        <button
          type="button"
          onClick={onBackToWebsite}
          className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-red-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a] sm:w-auto sm:min-w-[220px]"
        >
          Back to Website
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
