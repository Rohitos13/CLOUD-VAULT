import { motion } from "framer-motion";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import {
  Activity, AlertTriangle, Bell, CheckCircle2, Database, Eye, FileWarning, KeyRound, Lock, Mail, ServerCog, ShieldCheck, TriangleAlert, Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { distributionData, logs, storageTrend, successData } from "@/lib/mockData";
import { cn } from "@/lib/utils";
import { Counter, DemoBadge, SectionTitle, StatusPill, fadeUp } from "./Shared";

const tooltipStyle = {
  contentStyle: { background: "rgba(255,253,248,0.92)", backdropFilter: "blur(12px)", border: "1px solid rgba(197,164,109,0.4)", borderRadius: 14, fontSize: 12, boxShadow: "0 12px 32px -12px rgba(36,35,31,0.25)" },
  labelStyle: { color: "#927548", fontWeight: 600 },
};

/* ---------------- Analytics ---------------- */
export function Analytics() {
  const activity = storageTrend.map((d, i) => ({ day: d.day, backups: d.backups, failures: successData[i]?.failed ?? 0 }));
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionTitle eyebrow="Insight" title="Storage Analytics" sub="Growth, composition and operational tempo across the vault — the numbers behind protection decisions." />
        <DemoBadge className="mt-2" />
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          { icon: Database, label: "Total Protected", value: 748, suffix: " GB", delta: "+38 GB this month" },
          { icon: Activity, label: "Backups (30d)", value: 1612, suffix: "", delta: "≈ 54 operations / day" },
          { icon: ShieldCheck, label: "Verified Objects", value: 148203, suffix: "", delta: "100% checksum-passed" },
          { icon: FileWarning, label: "Failed Runs (30d)", value: 11, suffix: "", delta: "All auto-retried" },
        ].map((s, i) => (
          <motion.div key={s.label} variants={fadeUp} initial="hidden" animate="show" custom={i} className="glass card-hover gold-border-grad rounded-3xl p-5">
            <s.icon className="h-5 w-5 text-[#927548]" />
            <p className="mt-3 font-serif-display text-3xl font-semibold text-[#24231F] dark:text-[#EDE8DC]"><Counter value={s.value} suffix={s.suffix} /></p>
            <p className="mt-1 text-sm font-medium text-[#4A463E] dark:text-[#D8D2C2]">{s.label}</p>
            <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">{s.delta}</p>
          </motion.div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-5">
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={4} className="glass gold-border-grad rounded-3xl p-5 xl:col-span-3">
          <h3 className="font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">Growth &amp; Backup Activity</h3>
          <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">Storage (GB, left) against daily backup volume</p>
          <div className="mt-4 h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={activity} margin={{ top: 6, right: 6, left: -24, bottom: 0 }}>
                <defs><linearGradient id="anaFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7A8B6F" stopOpacity={0.35} /><stop offset="100%" stopColor="#7A8B6F" stopOpacity={0.02} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 6" stroke="rgba(146,117,72,0.15)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#9A937F" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#9A937F" }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Line type="monotone" dataKey="backups" name="Backups" stroke="#927548" strokeWidth={2.4} dot={{ r: 3, fill: "#C5A46D" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={5} className="glass gold-border-grad rounded-3xl p-5 xl:col-span-2">
          <h3 className="font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">Category Breakdown</h3>
          <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">Share of 748 GB protected</p>
          <div className="mt-2 h-[190px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={distributionData} dataKey="value" nameKey="name" innerRadius={54} outerRadius={82} paddingAngle={3} stroke="rgba(255,255,255,0.7)" strokeWidth={2}>
                  {distributionData.map((d) => <Cell key={d.name} fill={d.color} />)}
                </Pie>
                <Tooltip {...tooltipStyle} formatter={(v, n) => [`${v}%`, n]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5">
            {distributionData.map((d) => (
              <div key={d.name} className="flex items-center gap-2 text-xs text-[#6E6759] dark:text-[#A8A28F]">
                <span className="h-2 w-2 rounded-[3px]" style={{ background: d.color }} />{d.name}
                <span className="ml-auto font-mono-tech text-[#927548]">{Math.round((748 * d.value) / 100)} GB</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={6} className="glass gold-border-grad mt-5 rounded-3xl p-5">
        <h3 className="font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">Storage by Day (GB)</h3>
        <div className="mt-4 h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={storageTrend} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 6" stroke="rgba(146,117,72,0.15)" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#9A937F" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#9A937F" }} axisLine={false} tickLine={false} domain={[580, 780]} />
              <Tooltip {...tooltipStyle} formatter={(v) => [`${v} GB`, "Used"]} cursor={{ fill: "rgba(197,164,109,0.08)" }} />
              <Bar dataKey="used" name="Used" fill="#C5A46D" radius={[8, 8, 0, 0]} maxBarSize={34} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
}

/* ---------------- Security ---------------- */
export function Security() {
  const controls = [
    { icon: Lock, title: "Encryption at Rest", status: "AES-256 · SSE-KMS", detail: "Every object encrypted server-side with managed keys. Verified on all 9 vault buckets.", ok: true },
    { icon: KeyRound, title: "In-Transit Encryption", status: "TLS 1.3 enforced", detail: "Plaintext HTTP is rejected at the bucket policy. All transfers run over TLS 1.3.", ok: true },
    { icon: Users, title: "IAM Access Control", status: "Least-privilege roles", detail: "Backup runner, verifier and console roles are scoped to single buckets and actions.", ok: true },
    { icon: Eye, title: "Access Logging", status: "Audit trail active", detail: "CloudTrail captures every console and API action; logs retained for 90 days.", ok: true },
    { icon: ShieldCheck, title: "Versioning & MFA Delete", status: "Enabled", detail: "S3 Versioning is on for all vaults; accidental deletes require MFA to purge.", ok: true },
    { icon: TriangleAlert, title: "Failed Verification", status: "1 item needs review", detail: "Weekly Archive Snapshot checksum mismatch on Dec 21 — retry scheduled, vault unaffected.", ok: false },
  ];
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionTitle eyebrow="Trust & Compliance" title="Security & Access" sub="Encryption, identity and audit posture for the vault — designed around IAM least-privilege and SSE-KMS." />
        <DemoBadge className="mt-2" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {controls.map((c, i) => (
          <motion.div key={c.title} variants={fadeUp} initial="hidden" animate="show" custom={i} className="glass card-hover gold-border-grad rounded-3xl p-5">
            <div className="flex items-start justify-between">
              <span className={cn("flex h-11 w-11 items-center justify-center rounded-2xl border", c.ok ? "border-[#C5A46D]/40 bg-gradient-to-br from-[#C5A46D]/25 to-transparent text-[#927548]" : "border-amber-300 bg-amber-100/70 text-amber-700 dark:bg-amber-950/40")}>
                <c.icon className="h-5 w-5" />
              </span>
              {c.ok ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <AlertTriangle className="h-5 w-5 text-amber-600" />}
            </div>
            <h3 className="font-serif-display mt-3.5 text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">{c.title}</h3>
            <p className="text-xs font-semibold text-[#927548]">{c.status}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#6E6759] dark:text-[#A8A28F]">{c.detail}</p>
          </motion.div>
        ))}
      </div>

      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={6} className="glass gold-border-grad mt-5 rounded-3xl p-5">
        <h3 className="font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">Access Roles (planned IAM mapping)</h3>
        <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">How identities will be scoped once AWS is connected — no credentials live in this frontend.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {[
            { role: "cloudvault-backup-runner", scope: "s3:PutObject, GetObject · prod buckets only", level: "Worker" },
            { role: "cloudvault-verifier", scope: "s3:GetObject, HeadObject · read-only", level: "Worker" },
            { role: "cloudvault-console-admin", scope: "Scoped console actions · MFA required", level: "Admin" },
          ].map((r) => (
            <div key={r.role} className="rounded-2xl border border-[#C5A46D]/30 bg-white/40 dark:bg-white/5 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono-tech truncate text-xs font-semibold text-[#24231F] dark:text-[#EDE8DC]">{r.role}</p>
                <span className="shrink-0 rounded-full bg-[#C5A46D]/20 border border-[#C5A46D]/40 px-2 py-0.5 text-[10px] font-bold text-[#927548]">{r.level}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#7C7668] dark:text-[#9A937F]">{r.scope}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

/* ---------------- Monitoring ---------------- */
const svcHealth = [
  { name: "S3 Vault Storage", detail: "ap-south-1 · 99.99% durability design", value: 100 },
  { name: "Lambda Backup Workers", detail: "Zero throttles in last 24h", value: 100 },
  { name: "EventBridge Scheduler", detail: "Next trigger · Tomorrow 02:00 AM", value: 100 },
  { name: "Verification Pipeline", detail: "1 retry queued · Weekly Archive", value: 92 },
  { name: "CloudWatch Logging", detail: "Ingestion healthy · 0 dropped", value: 100 },
];

export function Monitoring() {
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionTitle eyebrow="Observability" title="System Monitoring" sub="Live-feeling health across storage, automation and verification — mirroring the CloudWatch dashboards planned for production." />
        <DemoBadge className="mt-2" />
      </div>

      <div className="grid gap-5 xl:grid-cols-5">
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={0} className="glass gold-border-grad rounded-3xl p-5 xl:col-span-2">
          <h3 className="font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">Infrastructure Health</h3>
          <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">Simulated service status</p>
          <div className="mt-4 space-y-4">
            {svcHealth.map((s, i) => (
              <div key={s.name}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#24231F] dark:text-[#EDE8DC]">{s.name}</p>
                  <span className={cn("font-mono-tech text-xs font-semibold", s.value === 100 ? "text-emerald-600" : "text-amber-600")}>{s.value}%</span>
                </div>
                <p className="text-[11px] text-[#9A937F]">{s.detail}</p>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#927548]/12">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${s.value}%` }} transition={{ duration: 1, delay: 0.15 * i, ease: "easeOut" }}
                    className={cn("h-full rounded-full", s.value === 100 ? "bg-gradient-to-r from-emerald-600 to-emerald-400" : "bg-gradient-to-r from-amber-600 to-amber-400")} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-emerald-300/40 bg-emerald-50/60 px-4 py-3 text-xs text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100">
            <ShieldCheck className="h-4 w-4 shrink-0" /> All core services nominal. One verification retry is queued and self-healing.
          </div>
        </motion.div>

        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={1} className="glass gold-border-grad rounded-3xl p-5 xl:col-span-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">Execution Log</h3>
              <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">CloudWatch-style stream · demo entries</p>
            </div>
            <StatusPill status="Active" />
          </div>
          <div className="mt-4 space-y-1 max-h-[380px] overflow-y-auto pr-1">
            {logs.map((l, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}
                className="flex flex-wrap items-start gap-x-3 gap-y-1 rounded-xl px-3 py-2.5 transition-colors hover:bg-[#C5A46D]/8">
                <span className="font-mono-tech text-[11px] text-[#9A937F] pt-0.5">{l.time}</span>
                <span className={cn("rounded-md px-1.5 py-0.5 font-mono-tech text-[10px] font-bold",
                  l.level === "WARN" ? "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200" : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200")}>{l.level}</span>
                <span className="min-w-0 flex-1 text-xs leading-relaxed text-[#4A463E] dark:text-[#D8D2C2]">{l.msg}</span>
                <span className="font-mono-tech text-[10px] text-[#B0A892]">{l.svc}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={2} className="glass gold-border-grad mt-5 rounded-3xl p-5">
        <h3 className="font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">Backup Throughput</h3>
        <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">Objects processed per day</p>
        <div className="mt-4 h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={storageTrend} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
              <defs><linearGradient id="monFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#C5A46D" stopOpacity={0.4} /><stop offset="100%" stopColor="#C5A46D" stopOpacity={0.02} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 6" stroke="rgba(146,117,72,0.15)" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#9A937F" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#9A937F" }} axisLine={false} tickLine={false} />
              <Tooltip {...tooltipStyle} formatter={(v) => [`${v}`, "Objects"]} />
              <Area type="monotone" dataKey="backups" name="Objects" stroke="#927548" strokeWidth={2.4} fill="url(#monFill)" dot={{ r: 3, fill: "#C5A46D", stroke: "#fff", strokeWidth: 1.2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
}

/* ---------------- Settings ---------------- */
export function Settings() {
  const [region, setRegion] = useState("ap-south-1 (Mumbai)");
  const [retention, setRetention] = useState("30 days");
  const [alerts, setAlerts] = useState(true);
  const [verify, setVerify] = useState(true);
  const [mfa, setMfa] = useState(true);
  const [digest, setDigest] = useState(false);

  const toggleRow = (label: string, desc: string, on: boolean, set: (v: boolean) => void) => (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#C5A46D]/25 bg-white/40 dark:bg-white/5 px-4 py-3.5">
      <div>
        <p className="text-sm font-semibold text-[#24231F] dark:text-[#EDE8DC]">{label}</p>
        <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">{desc}</p>
      </div>
      <button role="switch" aria-checked={on} aria-label={label} onClick={() => { set(!on); toast.success(`${label} ${!on ? "enabled" : "disabled"}`, { description: "Preference saved locally for this demo session." }); }}
        className={cn("relative h-6.5 w-12 shrink-0 rounded-full border transition-all duration-300 active:scale-95",
          on ? "border-[#927548] bg-gradient-to-r from-[#927548] to-[#C5A46D]" : "border-[#C5A46D]/40 bg-[#ECE7DC] dark:bg-[#2C2A24]")}>
        <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 34 }} className={cn("absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow", on ? "right-[3px]" : "left-[3px]")} />
      </button>
    </div>
  );

  const inputCls = "focus-ring w-full rounded-xl border border-[#C5A46D]/35 bg-white/60 dark:bg-white/5 px-3.5 py-2.5 text-sm text-[#24231F] dark:text-[#EDE8DC] transition-shadow";

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionTitle eyebrow="Workspace" title="Settings" sub="Vault defaults, notifications and guardrails. Preferences apply to this demonstration session." />
        <DemoBadge className="mt-2" />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={0} className="glass gold-border-grad rounded-3xl p-6">
          <h3 className="flex items-center gap-2.5 font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]"><ServerCog className="h-5 w-5 text-[#927548]" /> Vault Configuration</h3>
          <div className="mt-4 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[#6E6759] dark:text-[#A8A28F]">Primary region</span>
              <select value={region} onChange={(e) => setRegion(e.target.value)} className={inputCls}>
                <option>ap-south-1 (Mumbai)</option><option>us-east-1 (N. Virginia)</option><option>eu-west-1 (Ireland)</option><option>ap-southeast-2 (Sydney)</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[#6E6759] dark:text-[#A8A28F]">Default retention</span>
              <select value={retention} onChange={(e) => setRetention(e.target.value)} className={inputCls}>
                <option>14 days</option><option>30 days</option><option>90 days</option><option>1 year</option>
              </select>
            </label>
            <div className="rounded-2xl border border-dashed border-[#C5A46D]/45 bg-[#C5A46D]/8 px-4 py-3.5 text-xs leading-relaxed text-[#6E6759] dark:text-[#A8A28F]">
              <span className="font-semibold text-[#24231F] dark:text-[#EDE8DC]">Planned bucket layout</span> — cloudvault-prod (hot), cloudvault-archive (Glacier), with versioning + SSE-KMS. Region &amp; retention above will map to bucket policies when connected.
            </div>
            <button onClick={() => toast.success("Vault configuration saved", { description: `${region} · retention ${retention} (demo).` })} className="btn-gold rounded-full px-6 py-2.5 text-sm font-semibold">Save configuration</button>
          </div>
        </motion.div>

        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={1} className="glass gold-border-grad rounded-3xl p-6">
          <h3 className="flex items-center gap-2.5 font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]"><Bell className="h-5 w-5 text-[#927548]" /> Notifications &amp; Guardrails</h3>
          <div className="mt-4 space-y-3">
            {toggleRow("Failure alerts", "Notify instantly when a backup fails verification", alerts, setAlerts)}
            {toggleRow("Verify after every backup", "SHA-256 checksum pass before marking Protected", verify, setVerify)}
            {toggleRow("Require MFA for purges", "Block permanent deletes without multi-factor auth", mfa, setMfa)}
            {toggleRow("Weekly digest email", "A calm Monday summary of vault health", digest, setDigest)}
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-[#9A937F]"><Mail className="h-3.5 w-3.5" /> Delivery channel: email (demo — no messages are sent).</p>
          <button onClick={() => toast.success("Notification preferences saved")} className="btn-ghost-glass mt-3 rounded-full px-6 py-2.5 text-sm font-semibold text-[#24231F] dark:text-[#EDE8DC]">Save preferences</button>
        </motion.div>
      </div>
    </div>
  );
}
