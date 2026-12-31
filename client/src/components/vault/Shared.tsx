import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export function useCounter(target: number, duration = 1600) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let raf = 0; const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target, duration]);
  return { ref, val };
}

export function Counter({ value, suffix = "", decimals = 0, className }: { value: number; suffix?: string; decimals?: number; className?: string }) {
  const { ref, val } = useCounter(Math.round(value * (decimals ? 10 ** decimals : 1)));
  const display = decimals ? (val / 10 ** decimals).toFixed(decimals) : val.toLocaleString("en-IN");
  return <span ref={ref} className={className}>{display}{suffix}</span>;
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    Completed: "bg-emerald-100/80 text-emerald-800 border-emerald-300/50 dark:bg-emerald-900/40 dark:text-emerald-200",
    Protected: "bg-emerald-100/80 text-emerald-800 border-emerald-300/50 dark:bg-emerald-900/40 dark:text-emerald-200",
    Verified: "bg-emerald-100/80 text-emerald-800 border-emerald-300/50 dark:bg-emerald-900/40 dark:text-emerald-200",
    Active: "bg-emerald-100/80 text-emerald-800 border-emerald-300/50 dark:bg-emerald-900/40 dark:text-emerald-200",
    Failed: "bg-red-100/80 text-red-800 border-red-300/50 dark:bg-red-900/40 dark:text-red-200",
    Running: "bg-amber-100/90 text-amber-800 border-amber-300/60 dark:bg-amber-900/40 dark:text-amber-200",
    Uploading: "bg-amber-100/90 text-amber-800 border-amber-300/60 dark:bg-amber-900/40 dark:text-amber-200",
    Scheduled: "bg-stone-200/80 text-stone-700 border-stone-300/50 dark:bg-stone-700/50 dark:text-stone-200",
    Paused: "bg-stone-200/80 text-stone-700 border-stone-300/50 dark:bg-stone-700/50 dark:text-stone-200",
    Latest: "bg-[#C5A46D]/25 text-[#6E5426] border-[#C5A46D]/50 dark:text-[#E3C98F]",
    Archived: "bg-stone-200/70 text-stone-600 border-stone-300/40 dark:bg-stone-700/40 dark:text-stone-300",
    Queued: "bg-stone-200/80 text-stone-700 border-stone-300/50",
    Verifying: "bg-amber-100/90 text-amber-800 border-amber-300/60",
  };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap", map[status] ?? map.Scheduled)}>
      <span className="relative flex h-1.5 w-1.5">
        {(status === "Running" || status === "Uploading") && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-500 opacity-60" />}
        <span className={cn("relative inline-flex h-1.5 w-1.5 rounded-full", status === "Failed" ? "bg-red-500" : (status === "Running" || status === "Uploading") ? "bg-amber-500" : "bg-emerald-500")} />
      </span>
      {status}
    </span>
  );
}

export function SectionTitle({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="mb-6">
      <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#927548] dark:text-[#C5A46D]">{eyebrow}</motion.p>
      <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="font-serif-display text-3xl md:text-4xl font-medium text-[#24231F] dark:text-[#EDE8DC] mt-1">{title}</motion.h2>
      {sub && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.12 }} className="text-sm text-[#7C7668] dark:text-[#9A937F] mt-2 max-w-2xl leading-relaxed">{sub}</motion.p>}
    </div>
  );
}

export const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number = 0) => ({ opacity: 1, y: 0, transition: { delay: 0.07 * i, duration: 0.55, ease: [0.22, 1, 0.36, 1] as const } }),
};

export function DemoBadge({
  className,
  connected = false,
}: {
  className?: string;
  connected?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#927548]/50 bg-[#C5A46D]/10 px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase text-[#927548] dark:text-[#C5A46D]", className)}>
      <span className={cn(
        "h-1.5 w-1.5 rounded-full",
        connected ? "bg-emerald-500" : "bg-[#C5A46D]"
      )} />
      {connected ? "CloudWatch connected" : "CloudWatch unavailable"}
    </span>
  );

}
