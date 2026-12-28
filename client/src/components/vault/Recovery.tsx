import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Eye, FileStack, History, LifeBuoy, RotateCcw, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { recoveryPoints, type RecoveryPoint } from "@/lib/mockData";
import { cn } from "@/lib/utils";
import { DemoBadge, SectionTitle, StatusPill, fadeUp } from "./Shared";

export default function Recovery() {
  const [points, setPoints] = useState<RecoveryPoint[]>(recoveryPoints);
  const [selected, setSelected] = useState<RecoveryPoint>(recoveryPoints[0]);
  const [confirming, setConfirming] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const startRestore = () => {
    setConfirming(false); setRestoring(true); setDone(false); setProgress(0);
    toast.info("Restore initiated", { description: `Rebuilding from “${selected.label}”.` });
    let p = 0;
    const iv = setInterval(() => {
      p += 3 + Math.random() * 6;
      if (p >= 100) {
        clearInterval(iv); setProgress(100); setRestoring(false); setDone(true);
        setPoints((prev) => prev.map((x) => x.id === selected.id ? { ...x, status: "Latest" } : { ...x, status: x.status === "Latest" ? "Verified" : x.status }));
        toast.success("Recovery complete", { description: "Vault rebuilt and integrity-verified at the selected point." });
      } else setProgress(Math.floor(p));
    }, 170);
  };

  const stage = restoring ? Math.floor(progress / 25) : done ? 4 : 0;
  const stages = ["Snapshot located", "Objects streaming from S3", "Decrypting & verifying", "Rebuilding vault index", "Complete"];

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionTitle eyebrow="Disaster Recovery" title="Recovery Centre" sub="Choose a verified point in history, preview exactly what it contains, then restore with full integrity checks." />
        <DemoBadge className="mt-2" />
      </div>

      <div className="grid gap-5 xl:grid-cols-5">
        {/* timeline */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={0} className="glass gold-border-grad rounded-3xl p-5 xl:col-span-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">Recovery Points</h3>
              <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">Version history · S3 Versioning (demo)</p>
            </div>
            <History className="h-5 w-5 text-[#B8A88A]" />
          </div>

          <div className="relative mt-5 space-y-2">
            <div className="absolute bottom-4 left-[27px] top-4 w-px bg-gradient-to-b from-[#C5A46D]/60 via-[#C5A46D]/25 to-transparent" aria-hidden="true" />
            {points.map((pt) => {
              const active = selected.id === pt.id;
              return (
                <button key={pt.id} onClick={() => { setSelected(pt); setDone(false); setProgress(0); }}
                  className={cn("relative flex w-full items-center gap-4 rounded-2xl px-3 py-3 text-left transition-all active:scale-[0.995]",
                    active ? "border border-[#C5A46D]/45 bg-[#C5A46D]/12" : "border border-transparent hover:bg-white/40 dark:hover:bg-white/5")}>
                  <span className={cn("relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition-all",
                    active ? "border-[#927548] bg-gradient-to-br from-[#E3C98F] to-[#C5A46D] text-[#24231F] shadow-[0_8px_20px_-8px_rgba(146,117,72,0.8)]" : "border-[#C5A46D]/40 bg-white/70 text-[#927548] dark:bg-[#2C2A24]")}>
                    <LifeBuoy className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-[#24231F] dark:text-[#EDE8DC]">{pt.label}</span>
                    <span className="block text-xs text-[#7C7668] dark:text-[#9A937F]">{pt.timestamp} · {pt.files.toLocaleString("en-IN")} files · {pt.size}</span>
                  </span>
                  <StatusPill status={pt.status} />
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* preview + restore */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={1} className="xl:col-span-2 space-y-4">
          <div className="glass gold-border-grad rounded-3xl p-6">
            <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#927548]">Selected Recovery Point</p>
            <h3 className="font-serif-display mt-1.5 text-2xl font-medium text-[#24231F] dark:text-[#EDE8DC]">{selected.label}</h3>
            <div className="mt-3 flex flex-wrap gap-2"><StatusPill status={selected.status} /><StatusPill status="Verified" /></div>

            <dl className="mt-5 space-y-3 text-sm">
              {[
                { k: "Timestamp", v: selected.timestamp },
                { k: "Objects", v: `${selected.files.toLocaleString("en-IN")} files` },
                { k: "Data volume", v: selected.size },
                { k: "Retention", v: selected.retention },
                { k: "Source", v: "s3://cloudvault-prod · ap-south-1" },
                { k: "Integrity", v: "SHA-256 verified" },
              ].map((r) => (
                <div key={r.k} className="flex items-center justify-between gap-3 border-b border-dashed border-[#C5A46D]/25 pb-3 last:border-0 last:pb-0">
                  <dt className="text-[#7C7668] dark:text-[#9A937F]">{r.k}</dt>
                  <dd className="text-right font-medium text-[#24231F] dark:text-[#EDE8DC]">{r.v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 flex gap-2.5">
              <button onClick={() => setPreviewOpen(true)} className="btn-ghost-glass flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-[#24231F] dark:text-[#EDE8DC]">
                <Eye className="h-4 w-4 text-[#927548]" /> Preview contents
              </button>
              <button onClick={() => setConfirming(true)} disabled={restoring} className="btn-gold flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold disabled:opacity-60">
                <RotateCcw className="h-4 w-4" /> {restoring ? "Restoring…" : "Restore"}
              </button>
            </div>
          </div>

          {/* restore progress */}
          <AnimatePresence>
            {(restoring || done) && (
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass gold-border-grad rounded-3xl p-6">
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-2 text-sm font-semibold text-[#24231F] dark:text-[#EDE8DC]">
                    {done ? <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" /> : <RotateCcw className="h-4.5 w-4.5 animate-spin text-[#927548]" style={{ animationDuration: "2.2s" }} />}
                    {done ? "Recovery complete" : "Restoring vault…"}
                  </p>
                  <span className="font-mono-tech text-sm font-semibold text-[#927548]">{progress}%</span>
                </div>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#927548]/15">
                  <motion.div className="h-full rounded-full bg-gradient-to-r from-[#927548] via-[#C5A46D] to-[#E3C98F]" animate={{ width: `${progress}%` }} transition={{ duration: 0.25 }} />
                </div>
                <ul className="mt-4 space-y-2">
                  {stages.map((s, i) => (
                    <li key={s} className={cn("flex items-center gap-2.5 text-xs transition-colors", i <= stage ? "text-[#4A463E] dark:text-[#D8D2C2] font-medium" : "text-[#B0A892]")}>
                      <span className={cn("flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-bold",
                        i < stage || done ? "border-emerald-500 bg-emerald-500 text-white" : i === stage ? "border-[#927548] text-[#927548]" : "border-[#D8C49A] text-[#B8A88A]")}>
                        {i < stage || done ? <CheckCircle2 className="h-3 w-3" /> : i + 1}
                      </span>
                      {s}
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* confirm dialog */}
      <AnimatePresence>
        {confirming && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] flex items-center justify-center bg-[#24231F]/40 p-4 backdrop-blur-sm" onClick={() => setConfirming(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.94, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 8 }} transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()} className="glass gold-border-grad w-full max-w-md rounded-3xl p-6 shadow-2xl" role="alertdialog" aria-modal="true">
              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber-300 bg-amber-100/80 text-amber-700 dark:bg-amber-950/40">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-serif-display text-xl font-medium text-[#24231F] dark:text-[#EDE8DC]">Restore this recovery point?</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#6E6759] dark:text-[#A8A28F]">
                    The vault will be rebuilt from <strong className="text-[#24231F] dark:text-[#EDE8DC]">{selected.label}</strong> ({selected.timestamp}).
                    Current state remains versioned in S3 and can be rolled back.
                  </p>
                </div>
              </div>
              <div className="mt-5 flex gap-2.5">
                <button onClick={() => setConfirming(false)} className="btn-ghost-glass flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-[#24231F] dark:text-[#EDE8DC]"><X className="h-4 w-4" /> Cancel</button>
                <button onClick={startRestore} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#24231F] px-4 py-3 text-sm font-semibold text-[#F5EEDD] shadow-lg transition-all hover:-translate-y-0.5 active:scale-[0.98] dark:bg-[#C5A46D] dark:text-[#24231F]">
                  <ShieldCheck className="h-4 w-4" /> Yes, restore
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* preview dialog */}
      <AnimatePresence>
        {previewOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] flex items-center justify-center bg-[#24231F]/40 p-4 backdrop-blur-sm" onClick={() => setPreviewOpen(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.94, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 8 }} transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()} className="glass gold-border-grad w-full max-w-lg rounded-3xl p-6 shadow-2xl" role="dialog" aria-modal="true">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#927548]">Snapshot Preview</p>
                  <h3 className="font-serif-display mt-1 text-xl font-medium text-[#24231F] dark:text-[#EDE8DC]">{selected.label}</h3>
                </div>
                <button onClick={() => setPreviewOpen(false)} aria-label="Close preview" className="btn-ghost-glass flex h-8 w-8 items-center justify-center rounded-full"><X className="h-4 w-4" /></button>
              </div>
              <div className="mt-4 space-y-2">
                {[
                  ["Production-Database-Full-Export.sql", "4.82 GB"],
                  ["Customer-Records-EU-Archive.zip", "1.24 GB"],
                  ["Application-Source-Code-v4.2.tar.gz", "320 MB"],
                  ["Q4-Financial-Statements-2026.xlsx", "84 MB"],
                  [`+ ${(selected.files - 4).toLocaleString("en-IN")} more objects`, selected.size],
                ].map(([n, s]) => (
                  <div key={n} className="flex items-center gap-3 rounded-2xl border border-[#C5A46D]/25 bg-white/40 dark:bg-white/5 px-4 py-2.5">
                    <FileStack className="h-4 w-4 shrink-0 text-[#927548]" />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-[#24231F] dark:text-[#EDE8DC]">{n}</span>
                    <span className="font-mono-tech text-xs text-[#927548]">{s}</span>
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs leading-relaxed text-[#7C7668] dark:text-[#9A937F]">Preview generated from the demo snapshot index. In production this reads the S3 object manifest for the selected version.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
