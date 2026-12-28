import { AnimatePresence, motion } from "framer-motion";
import { Archive, CalendarClock, Database, Moon, Plus, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { initialJobs, type AutomationJob } from "@/lib/mockData";
import { cn } from "@/lib/utils";
import { DemoBadge, SectionTitle, StatusPill, fadeUp } from "./Shared";

const ICONS: Record<string, typeof Moon> = { moon: Moon, db: Database, archive: Archive, shield: ShieldCheck, calendar: CalendarClock };

function Switch({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button role="switch" aria-checked={on} onClick={onToggle}
      className={cn("relative h-6.5 w-12 shrink-0 rounded-full border transition-all duration-300 active:scale-95",
        on ? "border-[#927548] bg-gradient-to-r from-[#927548] to-[#C5A46D] shadow-[0_6px_16px_-6px_rgba(146,117,72,0.7)]" : "border-[#C5A46D]/40 bg-[#ECE7DC] dark:bg-[#2C2A24]")}>
      <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 34 }}
        className={cn("absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow", on ? "right-[3px]" : "left-[3px]")} />
    </button>
  );
}

export default function Automation() {
  const [jobs, setJobs] = useState<AutomationJob[]>(initialJobs);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: "", frequency: "Daily · 3:00 AM IST", target: "All production vaults", retention: "30 days" });

  const toggle = (id: string) => {
    setJobs((prev) => prev.map((j) => {
      if (j.id !== id) return j;
      const next = j.status === "Active" ? "Paused" as const : "Active" as const;
      toast.success(next === "Active" ? `"${j.name}" resumed` : `"${j.name}" paused`, { description: next === "Active" ? "EventBridge schedule re-enabled (demo)." : "Schedule disabled — existing snapshots unaffected." });
      return { ...j, status: next };
    }));
  };

  const create = () => {
    if (!form.name.trim()) { toast.error("Give the job a name"); return; }
    const job: AutomationJob = {
      id: `j${Date.now()}`, name: form.name.trim(), frequency: form.frequency,
      next: "Tomorrow, 03:00 AM", last: "Never run yet", status: "Active",
      target: form.target, retention: form.retention, icon: "calendar",
    };
    setJobs((p) => [job, ...p]); setAdding(false); setForm({ name: "", frequency: "Daily · 3:00 AM IST", target: "All production vaults", retention: "30 days" });
    toast.success("Automation job created", { description: `"${job.name}" will run on its ${job.frequency.toLowerCase()} schedule (demo).` });
  };

  const inputCls = "focus-ring w-full rounded-xl border border-[#C5A46D]/35 bg-white/60 dark:bg-white/5 px-3.5 py-2.5 text-sm text-[#24231F] dark:text-[#EDE8DC] placeholder:text-[#9A937F] transition-shadow";

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionTitle eyebrow="Unattended Protection" title="Automation Engine" sub="Scheduled jobs powered by EventBridge triggers and Lambda workers — review cadence, next runs and retention at a glance." />
        <DemoBadge className="mt-2" />
      </div>

      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={0} className="flex justify-end">
        <button onClick={() => setAdding((v) => !v)} className="btn-gold rounded-full px-5 py-2.5 text-sm font-semibold flex items-center gap-2">
          {adding ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />} {adding ? "Cancel" : "New Schedule"}
        </button>
      </motion.div>

      <AnimatePresence>
        {adding && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="glass gold-border-grad mt-4 rounded-3xl p-6">
              <h3 className="font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">Configure recurring backup</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-[#6E6759] dark:text-[#A8A28F]">Job name</span>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Evening Finance Snapshot" className={inputCls} />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-[#6E6759] dark:text-[#A8A28F]">Frequency</span>
                  <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} className={inputCls}>
                    <option>Daily · 3:00 AM IST</option><option>Every 6 hours</option><option>Weekly · Sun 11:30 PM</option><option>Monthly · 1st, 3:00 AM</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-[#6E6759] dark:text-[#A8A28F]">Target vault</span>
                  <select value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} className={inputCls}>
                    <option>All production vaults</option><option>Production database</option><option>Finance vault</option><option>HR vault (encrypted)</option><option>Archive vault</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-[#6E6759] dark:text-[#A8A28F]">Retention</span>
                  <select value={form.retention} onChange={(e) => setForm({ ...form, retention: e.target.value })} className={inputCls}>
                    <option>14 days</option><option>30 days</option><option>90 days</option><option>1 year</option>
                  </select>
                </label>
              </div>
              <button onClick={create} className="btn-gold mt-5 rounded-full px-6 py-2.5 text-sm font-semibold">Create schedule</button>
              <p className="mt-2 text-[11px] text-[#9A937F]">Demo only — in production this creates an EventBridge schedule targeting the backup Lambda.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {jobs.map((job, i) => {
          const Icon = ICONS[job.icon] ?? CalendarClock;
          const on = job.status === "Active";
          return (
            <motion.div key={job.id} variants={fadeUp} initial="hidden" animate="show" custom={i}
              className={cn("glass card-hover gold-border-grad rounded-3xl p-5 transition-opacity", !on && "opacity-75")}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#C5A46D]/40 bg-gradient-to-br from-[#C5A46D]/25 to-transparent">
                    <Icon className="h-5 w-5 text-[#927548]" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">{job.name}</h3>
                    <p className="truncate text-xs text-[#7C7668] dark:text-[#9A937F]">{job.frequency}</p>
                  </div>
                </div>
                <Switch on={on} onToggle={() => toggle(job.id)} />
              </div>
              <dl className="mt-4 space-y-2 text-xs">
                {[
                  ["Next execution", job.next], ["Last execution", job.last],
                  ["Target", job.target], ["Retention", job.retention],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-2">
                    <dt className="text-[#9A937F]">{k}</dt>
                    <dd className="truncate font-medium text-[#4A463E] dark:text-[#D8D2C2]">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 flex items-center justify-between border-t border-dashed border-[#C5A46D]/25 pt-3">
                <StatusPill status={job.status} />
                <span className="text-[10px] font-medium tracking-wider uppercase text-[#B0A892]">EventBridge · demo</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
