import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight, CalendarClock, Cloud, Database, FileCheck2, History, Layers, Lock,
  Moon, RefreshCcw, Server, ShieldCheck, Sparkles, Zap,
} from "lucide-react";
import { useRef } from "react";
import CloudVisual from "@/components/vault/CloudVisual";
import { Counter, DemoBadge } from "@/components/vault/Shared";

export default function Landing({ onLaunch, onArchitecture }: { onLaunch: () => void; onArchitecture: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yCloud = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const yText = useTransform(scrollYProgress, [0, 1], [0, -30]);

  return (
    <div ref={ref} className="relative min-h-screen overflow-x-clip">
      {/* ambient background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-32 right-[10%] h-96 w-96 rounded-full bg-[#C5A46D]/20 blur-3xl animate-drift" />
        <div className="absolute top-[45%] -left-24 h-80 w-80 rounded-full bg-[#927548]/15 blur-3xl animate-drift" style={{ animationDelay: "-6s" }} />
        <div className="absolute top-24 left-[18%] h-2.5 w-2.5 rotate-45 border border-[#C5A46D]/50 animate-floaty2" />
        <div className="absolute top-[60%] right-[8%] h-3 w-3 rounded-full border border-[#927548]/40 animate-floaty" />
        <div className="absolute bottom-[20%] left-[6%] h-4 w-4 rounded-[4px] border border-[#C5A46D]/40 animate-floaty2" />
      </div>

      {/* nav */}
      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
        <div className="flex items-center gap-3">
          <div className="glass gold-border-grad flex h-10 w-10 items-center justify-center rounded-xl">
            <Cloud className="h-5 w-5 text-[#927548]" />
          </div>
          <div>
            <p className="font-serif-display text-xl font-semibold leading-none text-[#24231F] dark:text-[#EDE8DC]">Cloud<span className="gold-text">Vault</span></p>
            <p className="text-[9px] font-semibold tracking-[0.28em] uppercase text-[#927548] mt-0.5">Enterprise Backup</p>
          </div>
        </div>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#4A463E] dark:text-[#D8D2C2]">
          <a href="#architecture" className="hover:text-[#927548] transition-colors">Architecture</a>
          <a href="#capabilities" className="hover:text-[#927548] transition-colors">Capabilities</a>
          <a href="#readiness" className="hover:text-[#927548] transition-colors">Readiness</a>
        </nav>
        <button onClick={onLaunch} className="btn-gold rounded-full px-5 py-2.5 text-sm font-semibold flex items-center gap-2">
          Launch Dashboard <ArrowRight className="h-4 w-4" />
        </button>
      </header>

      {/* hero */}
      <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-6 md:px-8 lg:grid-cols-2 lg:pb-24 lg:pt-10">
        <motion.div style={{ y: yText }}>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="flex flex-wrap items-center gap-2">
            <span className="glass-soft inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#927548]">
              <Sparkles className="h-3.5 w-3.5" /> Next-generation recovery platform
            </span>
            <DemoBadge />
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif-display mt-6 text-[52px] leading-[1.02] font-medium text-[#24231F] dark:text-[#EDE8DC] sm:text-6xl lg:text-[76px]">
            Your Data.<br />Always <span className="gold-text italic">Protected.</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.18 }}
            className="mt-6 max-w-xl text-base leading-relaxed text-[#5C574C] dark:text-[#B8B2A0] md:text-lg">
            CloudVault automates enterprise backup, verifies every object, and restores any
            point in history — architected around Amazon S3, Lambda and EventBridge, with
            a control centre designed to feel as reliable as the infrastructure beneath it.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.28 }} className="mt-8 flex flex-wrap items-center gap-3">
            <button onClick={onLaunch} className="btn-gold group rounded-full px-7 py-3.5 text-sm font-semibold flex items-center gap-2.5">
              Launch Dashboard
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
            <button onClick={onArchitecture} className="btn-ghost-glass rounded-full px-7 py-3.5 text-sm font-semibold text-[#24231F] dark:text-[#EDE8DC] flex items-center gap-2.5">
              <Layers className="h-4 w-4 text-[#927548]" /> Explore Architecture
            </button>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.8 }} className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
            {[
              { v: 2841, s: "", l: "Backups completed" },
              { v: 748, s: " GB", l: "Under protection" },
              { v: 99, s: ".98%", l: "Success rate" },
            ].map((x) => (
              <div key={x.l}>
                <p className="font-serif-display text-2xl font-semibold text-[#24231F] dark:text-[#EDE8DC]"><Counter value={x.v} suffix={x.s} /></p>
                <p className="text-[11px] font-medium tracking-wider uppercase text-[#7C7668] dark:text-[#9A937F]">{x.l}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>

        <motion.div style={{ y: yCloud }} className="relative">
          <CloudVisual />
        </motion.div>
      </section>

      {/* trust strip */}
      <section className="relative z-10 mx-auto max-w-7xl px-5 md:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7 }}
          className="glass gold-border-grad rounded-3xl px-6 py-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
          {["Amazon S3", "S3 Versioning", "AWS Lambda", "EventBridge Scheduler", "IAM", "CloudWatch"].map((t) => (
            <span key={t} className="flex items-center gap-2 text-sm font-semibold text-[#6E6759] dark:text-[#B8B2A0]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C5A46D]" /> {t}
            </span>
          ))}
        </motion.div>
        <p className="mt-3 text-center text-[11px] text-[#9A937F]">Planned production stack — shown as design intent. No AWS services are connected in this demonstration.</p>
      </section>

      {/* capabilities */}
      <section id="capabilities" className="relative z-10 mx-auto max-w-7xl px-5 py-20 md:px-8">
        <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#927548] text-center">Capabilities</p>
        <h2 className="font-serif-display mt-2 text-center text-4xl font-medium text-[#24231F] dark:text-[#EDE8DC] md:text-5xl">Engineered for certainty</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-[#7C7668] dark:text-[#9A937F]">
          Every vault is encrypted, versioned and verified — so recovery is a decision, never a gamble.
        </p>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Zap, title: "Automated Backup Engine", desc: "Scheduled jobs run unattended via EventBridge and Lambda, capturing incremental changes with deduplication." },
            { icon: History, title: "Point-in-Time Recovery", desc: "Browse every versioned snapshot, preview its contents, and restore to any verified point in history." },
            { icon: ShieldCheck, title: "Verified Integrity", desc: "SHA-256 checksums validate each object after transfer. Nothing is marked protected until it is proven." },
            { icon: Lock, title: "Encryption at Rest", desc: "AES-256 server-side encryption with IAM-guarded access keeps every vault sealed and auditable." },
            { icon: RefreshCcw, title: "Intelligent Retry", desc: "Failed operations retry with backoff and surface clear, actionable diagnostics in the monitoring log." },
            { icon: FileCheck2, title: "Compliance Archiving", desc: "Tiered retention moves cold snapshots to S3 Glacier while keeping recent recovery points instant." },
          ].map((c, i) => (
            <motion.div key={c.title} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ delay: i * 0.07, duration: 0.55 }}
              className="glass card-hover gold-border-grad group rounded-3xl p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C5A46D]/30 to-[#927548]/15 border border-[#C5A46D]/40 group-hover:scale-105 transition-transform">
                <c.icon className="h-5 w-5 text-[#927548]" />
              </div>
              <h3 className="font-serif-display mt-4 text-xl font-medium text-[#24231F] dark:text-[#EDE8DC]">{c.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6E6759] dark:text-[#A8A28F]">{c.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* architecture */}
      <section id="architecture" className="relative z-10 mx-auto max-w-7xl px-5 pb-20 md:px-8">
        <div className="glass gold-border-grad rounded-[2rem] p-6 md:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#927548]">System Architecture</p>
              <h2 className="font-serif-display mt-2 text-3xl font-medium text-[#24231F] dark:text-[#EDE8DC] md:text-4xl">Designed for AWS. Ready to connect.</h2>
            </div>
            <DemoBadge />
          </div>

          <div className="mt-10 grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1.15fr_auto_1fr]">
            {[
              { icon: CalendarClock, title: "EventBridge Scheduler", items: ["Cron & rate triggers", "Nightly full backups", "Weekly Glacier tiering"], tone: "bg-[#7A8B6F]/15 border-[#7A8B6F]/40 text-[#5F7052]" },
            ].map((b) => (
              <ArchCard key={b.title} {...b} />
            ))}
            <FlowArrow />
            <div className="grid gap-4">
              <ArchCard icon={Zap} title="Lambda Automation" items={["Python + Boto3 workers", "Incremental capture", "Checksum verification"]} tone="bg-[#C5A46D]/20 border-[#C5A46D]/50 text-[#927548]" />
              <ArchCard icon={Server} title="CloudVault Console" items={["This interface", "Mock API layer today", "Live S3 adapter next"]} tone="bg-[#C5A46D]/20 border-[#C5A46D]/50 text-[#927548]" highlight />
            </div>
            <FlowArrow />
            <div className="grid gap-4">
              <ArchCard icon={Database} title="Amazon S3 + Versioning" items={["Versioned buckets", "SSE-KMS encryption", "Glacier lifecycle rules"]} tone="bg-[#927548]/15 border-[#927548]/40 text-[#927548]" />
              <ArchCard icon={Moon} title="CloudWatch + IAM" items={["Execution logs & alarms", "Least-privilege roles", "Audit trail"]} tone="bg-[#7A8B6F]/15 border-[#7A8B6F]/40 text-[#5F7052]" />
            </div>
          </div>

          <p className="mt-8 text-xs leading-relaxed text-[#9A937F]">
            Integration path: replace the in-browser demo data layer with authenticated API routes backed by Python/Boto3 —
            S3 multipart uploads, Lambda invocations and EventBridge schedules — without changing this interface.
            No credentials are ever exposed to the frontend.
          </p>
        </div>
      </section>

      {/* readiness / CTA */}
      <section id="readiness" className="relative z-10 mx-auto max-w-7xl px-5 pb-24 md:px-8">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
          className="relative overflow-hidden rounded-[2rem] bg-[#24231F] px-6 py-14 text-center md:px-12">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-[#C5A46D]/25 blur-3xl" aria-hidden="true" />
          <Cloud className="relative mx-auto h-10 w-10 text-[#C5A46D]" strokeWidth={1.4} />
          <h2 className="font-serif-display relative mt-4 text-4xl font-medium text-[#F5F2EB] md:text-5xl">Step inside the vault.</h2>
          <p className="relative mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#B8B2A0]">
            Explore the live-feeling control centre: upload, schedule, monitor and rehearse a full
            point-in-time recovery — all against clearly labelled demo data.
          </p>
          <button onClick={onLaunch} className="relative mt-8 inline-flex items-center gap-2.5 rounded-full bg-gradient-to-br from-[#E3C98F] to-[#C5A46D] px-8 py-3.5 text-sm font-semibold text-[#24231F] shadow-[0_16px_36px_-12px_rgba(197,164,109,0.7)] transition-transform hover:-translate-y-0.5 active:scale-[0.98]">
            Launch Dashboard <ArrowRight className="h-4 w-4" />
          </button>
        </motion.div>
        <p className="mt-8 text-center text-xs text-[#9A937F]">CloudVault · Enterprise Cloud Backup &amp; Disaster Recovery · Demonstration build — simulated data, AWS integration pending</p>
      </section>
    </div>
  );
}

function ArchCard({ icon: Icon, title, items, tone, highlight }: { icon: typeof Zap; title: string; items: string[]; tone: string; highlight?: boolean }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}
      className={`rounded-3xl border p-5 ${highlight ? "border-[#C5A46D]/70 bg-[#C5A46D]/10 shadow-[0_16px_36px_-16px_rgba(146,117,72,0.45)]" : "border-[#C5A46D]/25 bg-white/40 dark:bg-white/5"} backdrop-blur-md h-full`}>
      <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${tone}`}>
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-3 font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">{title}</h3>
      <ul className="mt-2 space-y-1.5">
        {items.map((it) => (
          <li key={it} className="flex items-center gap-2 text-xs text-[#6E6759] dark:text-[#A8A28F]">
            <span className="h-1 w-1 rounded-full bg-[#C5A46D]" /> {it}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

function FlowArrow() {
  return (
    <div className="hidden lg:flex flex-col items-center justify-center gap-2 px-1" aria-hidden="true">
      <motion.div animate={{ x: [0, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }} className="flex items-center">
        <span className="h-px w-6 bg-gradient-to-r from-transparent to-[#927548]" />
        <ArrowRight className="h-4 w-4 text-[#927548]" />
      </motion.div>
      <span className="text-[9px] font-semibold tracking-widest uppercase text-[#927548]">trigger</span>
    </div>
  );
}
