import { motion } from "framer-motion";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowUpRight, CheckCircle2, Database, HeartPulse, History, LifeBuoy, ShieldCheck, Timer } from "lucide-react";
import { distributionData, storageTrend, successData, type SectionId } from "@/lib/mockData";
import { Counter, DemoBadge, SectionTitle, StatusPill, fadeUp } from "./Shared";

const tooltipStyle = {
  contentStyle: { background: "rgba(255,253,248,0.92)", backdropFilter: "blur(12px)", border: "1px solid rgba(197,164,109,0.4)", borderRadius: 14, fontSize: 12, boxShadow: "0 12px 32px -12px rgba(36,35,31,0.25)" },
  labelStyle: { color: "#927548", fontWeight: 600 },
};

export default function Overview({ go }: { go: (s: SectionId) => void }) {
  const stats = [
    { icon: History, label: "Total Backup Operations", value: 2841, suffix: "", delta: "+12.4% this week", cls: "from-[#C5A46D]/25 to-transparent" },
    { icon: Database, label: "Storage Consumption", value: 748, suffix: " GB", delta: "74.8% of 1 TB vault", cls: "from-[#927548]/20 to-transparent" },
    { icon: Timer, label: "Last Successful Backup", value: 0, suffix: "", delta: "Today · 02:14 AM IST", cls: "from-[#7A8B6F]/25 to-transparent", text: "02:14 AM" },
    { icon: CheckCircle2, label: "Backup Success Rate", value: 99, suffix: ".98%", delta: "11 of 2,841 failed", cls: "from-emerald-500/20 to-transparent" },
    { icon: LifeBuoy, label: "Recovery Readiness", value: 100, suffix: "%", delta: "6 verified points", cls: "from-[#C5A46D]/25 to-transparent" },
    { icon: HeartPulse, label: "System Health", value: 0, suffix: "", delta: "All services nominal", cls: "from-[#7A8B6F]/25 to-transparent", text: "Healthy" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionTitle eyebrow="Command Centre" title="Vault Overview" sub="A single, calm view of protection posture across every vault — storage, operations and recovery readiness at a glance." />
        <DemoBadge className="mt-2" />
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s, i) => (
          <motion.div key={s.label} variants={fadeUp} initial="hidden" animate="show" custom={i}
            className="glass card-hover gold-border-grad relative overflow-hidden rounded-3xl p-5">
            <div className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br ${s.cls} blur-xl`} />
            <div className="relative flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#C5A46D]/40 bg-white/50 dark:bg-white/5">
                <s.icon className="h-5 w-5 text-[#927548]" strokeWidth={1.7} />
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#B8A88A]" />
            </div>
            <p className="relative mt-4 font-serif-display text-[34px] leading-none font-semibold text-[#24231F] dark:text-[#EDE8DC]">
              {s.text ? s.text : <Counter value={s.value} suffix={s.suffix} />}
            </p>
            <p className="relative mt-1.5 text-sm font-medium text-[#4A463E] dark:text-[#D8D2C2]">{s.label}</p>
            <p className="relative text-xs text-[#7C7668] dark:text-[#9A937F]">{s.delta}</p>
          </motion.div>
        ))}
      </div>

      {/* charts row */}
      <div className="mt-5 grid gap-5 xl:grid-cols-5">
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={6} className="glass gold-border-grad rounded-3xl p-5 xl:col-span-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">Storage Usage Over Time</h3>
              <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">Vault consumption · GB · last 8 days</p>
            </div>
            <StatusPill status="Completed" />
          </div>
          <div className="mt-4 h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={storageTrend} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="storageFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C5A46D" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#C5A46D" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 6" stroke="rgba(146,117,72,0.15)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#9A937F" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#9A937F" }} axisLine={false} tickLine={false} domain={[580, 780]} />
                <Tooltip {...tooltipStyle} formatter={(v) => [`${v} GB`, "Used"]} />
                <Area type="monotone" dataKey="used" stroke="#927548" strokeWidth={2.4} fill="url(#storageFill)" dot={{ r: 3.5, fill: "#C5A46D", stroke: "#fff", strokeWidth: 1.5 }} activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={7} className="glass gold-border-grad rounded-3xl p-5 xl:col-span-2">
          <h3 className="font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">Storage Distribution</h3>
          <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">By vault category · 748 GB total</p>
          <div className="mt-2 h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={distributionData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={78} paddingAngle={3} stroke="rgba(255,255,255,0.7)" strokeWidth={2}>
                  {distributionData.map((d) => <Cell key={d.name} fill={d.color} />)}
                </Pie>
                <Tooltip {...tooltipStyle} formatter={(v, n) => [`${v}%`, n]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-1.5">
            {distributionData.map((d) => (
              <div key={d.name} className="flex items-center gap-2 text-xs text-[#6E6759] dark:text-[#A8A28F]">
                <span className="h-2 w-2 rounded-[3px]" style={{ background: d.color }} />
                <span className="truncate">{d.name}</span>
                <span className="ml-auto font-mono-tech font-medium text-[#927548]">{d.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-5">
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={8} className="glass gold-border-grad rounded-3xl p-5 xl:col-span-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">Backup Activity &amp; Outcomes</h3>
              <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">Successful vs failed operations per day</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[#7C7668]">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#C5A46D]" /> Success</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#B26A5A]" /> Failed</span>
            </div>
          </div>
          <div className="mt-4 h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={successData} margin={{ top: 6, right: 6, left: -18, bottom: 0 }} barCategoryGap="28%">
                <CartesianGrid strokeDasharray="3 6" stroke="rgba(146,117,72,0.15)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#9A937F" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#9A937F" }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} cursor={{ fill: "rgba(197,164,109,0.08)" }} />
                <Bar dataKey="success" name="Successful" fill="#C5A46D" radius={[6, 6, 0, 0]} maxBarSize={22} />
                <Bar dataKey="failed" name="Failed" fill="#B26A5A" radius={[6, 6, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* quick actions */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={9} className="glass gold-border-grad rounded-3xl p-5 xl:col-span-2 flex flex-col">
          <h3 className="font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">Quick Actions</h3>
          <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">Jump straight into protection workflows</p>
          <div className="mt-4 grid flex-1 gap-3">
            {[
              { icon: Database, label: "Upload protected files", desc: "Stage new data into the vault", to: "files" as SectionId },
              { icon: History, label: "Run a backup now", desc: "Trigger an on-demand snapshot", to: "backups" as SectionId },
              { icon: LifeBuoy, label: "Rehearse a recovery", desc: "Restore from a verified point", to: "recovery" as SectionId },
              { icon: ShieldCheck, label: "Review security posture", desc: "Encryption, IAM and audit", to: "security" as SectionId },
            ].map((a) => (
              <button key={a.label} onClick={() => go(a.to)} className="group flex items-center gap-3 rounded-2xl border border-[#C5A46D]/25 bg-white/40 dark:bg-white/5 px-4 py-3 text-left transition-all hover:border-[#C5A46D]/55 hover:bg-[#C5A46D]/10 hover:-translate-y-0.5 active:scale-[0.99]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#C5A46D]/30 to-[#927548]/10 border border-[#C5A46D]/40">
                  <a.icon className="h-4.5 w-4.5 text-[#927548]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-[#24231F] dark:text-[#EDE8DC]">{a.label}</span>
                  <span className="block truncate text-xs text-[#7C7668] dark:text-[#9A937F]">{a.desc}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#B8A88A] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
