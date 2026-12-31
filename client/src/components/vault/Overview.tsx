
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  ArrowUpRight,
  CheckCircle2,
  Database,
  HeartPulse,
  History,
  LifeBuoy,
  ShieldCheck,
  Timer,
} from "lucide-react";

import type { SectionId } from "@/lib/mockData";
import {
  Counter,
  DemoBadge,
  SectionTitle,
  fadeUp,
} from "./Shared";

import { trpc } from "@/lib/trpc";

const tooltipStyle = {
  contentStyle: {
    background: "rgba(255,253,248,0.92)",
    backdropFilter: "blur(12px)",
    border: "1px solid rgba(197,164,109,0.4)",
    borderRadius: 14,
    fontSize: 12,
    boxShadow: "0 12px 32px -12px rgba(36,35,31,0.25)",
  },
  labelStyle: {
    color: "#927548",
    fontWeight: 600,
  },
};

const chartColors = ["#C5A46D", "#7A8B6F", "#B26A5A"];

function formatBytes(bytes: number) {
  if (bytes === 0) return "0 Bytes";

  const units = ["Bytes", "KB", "MB", "GB", "TB"];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = bytes / Math.pow(1024, index);

  return `${value.toFixed(2)} ${units[index]}`;
}

export default function Overview({
  go,
}: {
  go: (s: SectionId) => void;
}) {
  // LIVE AWS QUERIES

  const metricsQuery =
    trpc.cloudStorage.getLambdaMetrics.useQuery(
      undefined,
      { refetchInterval: 60000 }
    );

  const storageQuery =
    trpc.cloudStorage.getStorageOverview.useQuery(
      undefined,
      { refetchInterval: 60000 }
    );

  const distributionQuery =
    trpc.cloudStorage.getStorageDistribution.useQuery(
      undefined,
      { refetchInterval: 60000 }
    );

  const historyQuery =
    trpc.cloudStorage.getBackupHistory.useQuery(
      undefined,
      { refetchInterval: 60000 }
    );

  const activityQuery =
    trpc.cloudStorage.getLambdaDailyActivity.useQuery(
      undefined,
      { refetchInterval: 60000 }
    );

  const metrics = metricsQuery.data;
  const storage = storageQuery.data;

  const distributionData = (
    distributionQuery.data ?? []
  ).map((item, index) => ({
    ...item,
    color: chartColors[index % chartColors.length],
  }));

  const storageHistory = historyQuery.data ?? [];
  const successData = activityQuery.data ?? [];

  const latestBackupText =
    storage?.latestBackupAgeHours !== null &&
    storage?.latestBackupAgeHours !== undefined
      ? `${storage.latestBackupAgeHours} hours ago`
      : "No backup snapshots found";

  // LIVE DASHBOARD STATISTICS

  const stats = [
    {
      icon: History,
      label: "Total Backup Operations",
      value: metrics?.invocations ?? 0,
      suffix: "",
      delta: "AWS Lambda · Last 24 hours",
      cls: "from-[#C5A46D]/25 to-transparent",
    },
    {
      icon: Database,
      label: "Storage Consumption",
      text: formatBytes(storage?.totalBytes ?? 0),
      delta: `${storage?.totalFiles ?? 0} actual S3 objects`,
      cls: "from-[#927548]/20 to-transparent",
    },
    {
      icon: Timer,
      label: "Average Execution Time",
      value: Math.round(metrics?.averageDurationMs ?? 0),
      suffix: " ms",
      delta: "AWS CloudWatch · Last 24 hours",
      cls: "from-[#7A8B6F]/25 to-transparent",
    },
    {
      icon: CheckCircle2,
      label: "Successful Executions",
      value: metrics?.successfulInvocations ?? 0,
      suffix: "",
      delta: `${metrics?.errors ?? 0} failed executions`,
      cls: "from-emerald-500/20 to-transparent",
    },
    {
      icon: LifeBuoy,
      label: "Backup Availability",
      text: storageQuery.isLoading
        ? "Checking"
        : (storage?.backupCount ?? 0) > 0
          ? "Available"
          : "No backups",
      delta: `${storage?.backupCount ?? 0} backup groups · ${latestBackupText}`,
      cls: "from-[#C5A46D]/25 to-transparent",
    },
    {
      icon: HeartPulse,
      label: "Lambda System Health",
      text: metricsQuery.isLoading
        ? "Checking"
        : metricsQuery.isError
          ? "Unavailable"
          : (metrics?.errors ?? 0) === 0
            ? "Healthy"
            : "Errors detected",
      delta: `${metrics?.errors ?? 0} errors · ${metrics?.throttles ?? 0} throttles`,
      cls: "from-[#7A8B6F]/25 to-transparent",
    },
  ];

  const queryErrors = [
    metricsQuery.error,
    storageQuery.error,
    distributionQuery.error,
    historyQuery.error,
    activityQuery.error,
  ].filter(Boolean);

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionTitle
          eyebrow="Command Centre"
          title="Vault Overview"
          sub="A live view of CloudVault protection, storage, backup activity and AWS infrastructure."
        />

        <DemoBadge
          className="mt-2"
          connected={
            metricsQuery.isSuccess &&
            storageQuery.isSuccess &&
            distributionQuery.isSuccess &&
            historyQuery.isSuccess &&
            activityQuery.isSuccess
          }
        />
      </div>

      {queryErrors.length > 0 && (
        <div className="mb-4 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          <p className="font-semibold">
            Some AWS dashboard data could not be loaded
          </p>
          {queryErrors.map((error, index) => (
            <p key={index} className="mt-1">
              {error?.message}
            </p>
          ))}
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={i}
            className="glass card-hover gold-border-grad relative overflow-hidden rounded-3xl p-5"
          >
            <div
              className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br ${s.cls} blur-xl`}
            />

            <div className="relative flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#C5A46D]/40 bg-white/50 dark:bg-white/5">
                <s.icon
                  className="h-5 w-5 text-[#927548]"
                  strokeWidth={1.7}
                />
              </div>

              <ArrowUpRight className="h-4 w-4 text-[#B8A88A]" />
            </div>

            <p className="relative mt-4 font-serif-display text-[30px] leading-tight font-semibold text-[#24231F] dark:text-[#EDE8DC]">
              {"text" in s && s.text !== undefined ? (
                s.text
              ) : (
                <Counter
                  value={"value" in s ? s.value : 0}
                  suffix={"suffix" in s ? s.suffix : ""}
                />
              )}
            </p>

            <p className="relative mt-1.5 text-sm font-medium text-[#4A463E] dark:text-[#D8D2C2]">
              {s.label}
            </p>

            <p className="relative text-xs text-[#7C7668] dark:text-[#9A937F]">
              {s.delta}
            </p>
          </motion.div>
        ))}
      </div>

      {/* STORAGE HISTORY AND DISTRIBUTION */}

      <div className="mt-5 grid gap-5 xl:grid-cols-5">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={6}
          className="glass gold-border-grad rounded-3xl p-5 xl:col-span-3"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">
                Backup Storage History
              </h3>
              <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">
                Actual S3 backup volume · Last 7 days · MB
              </p>
            </div>
          </div>

          <div className="mt-4 h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={storageHistory}
                margin={{
                  top: 6,
                  right: 6,
                  left: -18,
                  bottom: 0,
                }}
              >
                <defs>
                  <linearGradient
                    id="storageFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#C5A46D"
                      stopOpacity={0.45}
                    />
                    <stop
                      offset="100%"
                      stopColor="#C5A46D"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 6"
                  stroke="rgba(146,117,72,0.15)"
                  vertical={false}
                />

                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: "#9A937F" }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{ fontSize: 11, fill: "#9A937F" }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  {...tooltipStyle}
                  formatter={(value) => [
                    `${value} MB`,
                    "Backup storage",
                  ]}
                />

                <Area
                  type="monotone"
                  dataKey="sizeMB"
                  stroke="#927548"
                  strokeWidth={2.4}
                  fill="url(#storageFill)"
                  dot={{
                    r: 3.5,
                    fill: "#C5A46D",
                    stroke: "#fff",
                    strokeWidth: 1.5,
                  }}
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={7}
          className="glass gold-border-grad rounded-3xl p-5 xl:col-span-2"
        >
          <h3 className="font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">
            Storage Distribution
          </h3>

          <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">
            Actual S3 objects by category
          </p>

          <div className="mt-2 h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={3}
                  stroke="rgba(255,255,255,0.7)"
                  strokeWidth={2}
                >
                  {distributionData.map((item) => (
                    <Cell
                      key={item.name}
                      fill={item.color}
                    />
                  ))}
                </Pie>

                <Tooltip
                  {...tooltipStyle}
                  formatter={(value) => [
                    `${value}%`,
                    "Storage",
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-2">
            {distributionData.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-2 text-xs text-[#6E6759] dark:text-[#A8A28F]"
              >
                <span
                  className="h-2 w-2 rounded-[3px]"
                  style={{ background: item.color }}
                />

                <span className="truncate">
                  {item.name}
                </span>

                <span className="ml-auto font-mono-tech font-medium text-[#927548]">
                  {item.value}%
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* LAMBDA ACTIVITY */}

      <div className="mt-5 grid gap-5 xl:grid-cols-5">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={8}
          className="glass gold-border-grad rounded-3xl p-5 xl:col-span-3"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">
                Lambda Backup Activity
              </h3>

              <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">
                Actual CloudWatch executions · Last 7 days
              </p>
            </div>

            <div className="flex items-center gap-3 text-[11px] text-[#7C7668]">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#C5A46D]" />
                Success
              </span>

              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#B26A5A]" />
                Failed
              </span>
            </div>
          </div>

          <div className="mt-4 h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={successData}
                margin={{
                  top: 6,
                  right: 6,
                  left: -18,
                  bottom: 0,
                }}
                barCategoryGap="28%"
              >
                <CartesianGrid
                  strokeDasharray="3 6"
                  stroke="rgba(146,117,72,0.15)"
                  vertical={false}
                />

                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: "#9A937F" }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{ fontSize: 11, fill: "#9A937F" }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />

                <Tooltip
                  {...tooltipStyle}
                  cursor={{
                    fill: "rgba(197,164,109,0.08)",
                  }}
                />

                <Bar
                  dataKey="success"
                  name="Successful"
                  fill="#C5A46D"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={22}
                />

                <Bar
                  dataKey="failed"
                  name="Failed"
                  fill="#B26A5A"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={22}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* QUICK ACTIONS */}

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={9}
          className="glass gold-border-grad rounded-3xl p-5 xl:col-span-2 flex flex-col"
        >
          <h3 className="font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">
            Quick Actions
          </h3>

          <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">
            Jump straight into protection workflows
          </p>

          <div className="mt-4 grid flex-1 gap-3">
            {[
              {
                icon: Database,
                label: "Upload protected files",
                desc: "Stage new data into the vault",
                to: "files" as SectionId,
              },
              {
                icon: History,
                label: "Run a backup now",
                desc: "Trigger an on-demand snapshot",
                to: "backups" as SectionId,
              },
              {
                icon: LifeBuoy,
                label: "Rehearse a recovery",
                desc: "Restore from a verified point",
                to: "recovery" as SectionId,
              },
              {
                icon: ShieldCheck,
                label: "Review security posture",
                desc: "Encryption, IAM and audit",
                to: "security" as SectionId,
              },
            ].map((action) => (
              <button
                key={action.label}
                onClick={() => go(action.to)}
                className="group flex items-center gap-3 rounded-2xl border border-[#C5A46D]/25 bg-white/40 dark:bg-white/5 px-4 py-3 text-left transition-all hover:border-[#C5A46D]/55 hover:bg-[#C5A46D]/10 hover:-translate-y-0.5 active:scale-[0.99]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#C5A46D]/30 to-[#927548]/10 border border-[#C5A46D]/40">
                  <action.icon className="h-4.5 w-4.5 text-[#927548]" />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-[#24231F] dark:text-[#EDE8DC]">
                    {action.label}
                  </span>

                  <span className="block truncate text-xs text-[#7C7668] dark:text-[#9A937F]">
                    {action.desc}
                  </span>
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
