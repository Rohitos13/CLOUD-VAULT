
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarClock,
  CheckCircle2,
  Clock3,
  Database,
  FileStack,
  Gauge,
  Play,
  RefreshCw,
  ShieldCheck,
  XCircle,

} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { SectionTitle, StatusPill, fadeUp } from "./Shared";

function formatBytes(bytes: number) {
  if (bytes === 0) return "0 Bytes";
  const units = ["Bytes", "KB", "MB", "GB", "TB"];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, index)).toFixed(2)} ${units[index]}`;
}

function formatDate(value?: Date | string) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return {
    date: date.toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    time: date.toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

export default function Backups() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const backupsQuery = trpc.cloudStorage.listBackups.useQuery();

const runBackupMutation = trpc.cloudStorage.runBackup.useMutation({
  onSuccess: async (result) => {
    toast.success(
      result.result?.message ?? "Backup completed successfully"
    );
    await backupsQuery.refetch();
  },
  onError: (error) => {
    toast.error(`Backup failed: ${error.message}`);
  },
});

  const ops = (backupsQuery.data ?? []).map((backup) => {
    const timestamp = formatDate(backup.latestModified);

    return {
      id: backup.id,
      name: `S3 Backup · ${backup.id}`,
      time: timestamp?.time ?? "Unknown",
      date: timestamp?.date ?? "Unknown",
      duration: "Not recorded",
      files: backup.files,
      size: formatBytes(backup.size),
      destination: "ap-south-1 · Amazon S3",
      status: "Completed" as const,
      trigger: "S3 object listing",
      integrity: "Not verified",
    };
  });

  const selected =
    ops.find((op) => op.id === selectedId) ?? ops[0];

  const refreshBackups = async () => {
    try {
      await backupsQuery.refetch();
      toast.success("S3 backup list refreshed");
    } catch {
      toast.error("Unable to refresh S3 backups");
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionTitle
          eyebrow="Protection Runs"
          title="Backup Operations"
          sub="Real backup objects stored in your Amazon S3 bucket."
        />

        <span className="mt-2 rounded-full border border-[#C5A46D]/40 bg-[#C5A46D]/10 px-3 py-1.5 text-xs font-medium text-[#927548]">
          Live S3 Data
        </span>
      </div>

      <div className="grid gap-5 xl:grid-cols-5">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={0}
          className="glass gold-border-grad rounded-3xl p-5 xl:col-span-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-serif-display text-lg font-medium text-[#24231F] dark:text-[#EDE8DC]">
                Operation Timeline
              </h3>
              <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">
                Real objects · ap-south-1
              </p>
            </div>

           <div className="flex flex-wrap items-center gap-2">
  <button
    onClick={() => runBackupMutation.mutate()}
    disabled={runBackupMutation.isPending}
    className="btn-gold flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
  >
    <Play className="h-4 w-4" />
    {runBackupMutation.isPending ? "Running Backup..." : "Run Backup Now"}
  </button>

  <button
    onClick={refreshBackups}
    disabled={backupsQuery.isFetching}
    className="btn-gold flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
  >
    <RefreshCw
      className={cn(
        "h-4 w-4",
        backupsQuery.isFetching && "animate-spin"
      )}
    />
    {backupsQuery.isFetching ? "Refreshing..." : "Refresh S3"}
  </button>
</div>
          
          </div>

          {backupsQuery.isLoading && (
            <p className="py-12 text-center text-sm text-[#7C7668]">
              Loading backups from Amazon S3...
            </p>
          )}

          {backupsQuery.isError && (
            <div className="mt-5 rounded-2xl border border-red-300/40 bg-red-50/60 p-5 text-sm text-red-800">
              Unable to load backups from S3.
              <p className="mt-1 text-xs">
                Check your backend server and AWS connection.
              </p>
              <button
                onClick={() => backupsQuery.refetch()}
                className="mt-3 font-semibold underline"
              >
                Try again
              </button>
            </div>
          )}

          {!backupsQuery.isLoading &&
            !backupsQuery.isError &&
            ops.length === 0 && (
              <p className="py-12 text-center text-sm text-[#7C7668]">
                No backup objects found in your S3 bucket yet.
              </p>
            )}

          <div className="relative mt-5 space-y-1">
            <div
              className="absolute bottom-3 left-[19px] top-3 w-px bg-gradient-to-b from-[#C5A46D]/50 via-[#C5A46D]/20 to-transparent"
              aria-hidden="true"
            />

            <AnimatePresence initial={false}>
              {ops.map((op) => {
                const active = selected?.id === op.id;

                return (
                  <motion.button
                    key={op.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setSelectedId(op.id)}
                    className={cn(
                      "relative flex w-full items-start gap-4 rounded-2xl border px-3 py-3.5 text-left transition-all active:scale-[0.995]",
                      active
                        ? "border-[#C5A46D]/40 bg-[#C5A46D]/14"
                        : "border-transparent hover:bg-white/40 dark:hover:bg-white/5"
                    )}
                  >
                    <span className="relative z-10 mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C5A46D]/50 bg-gradient-to-br from-white to-[#F5EEDD] text-[#927548] shadow-sm dark:from-[#2C2A24] dark:to-[#24231F]">
                      <CheckCircle2 className="h-5 w-5" />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-semibold text-[#24231F] dark:text-[#EDE8DC]">
                          {op.name}
                        </span>
                        <StatusPill status={op.status} />
                      </span>

                      <span className="mt-0.5 block truncate text-xs text-[#7C7668] dark:text-[#9A937F]">
                        {op.date} · {op.time} · {op.files} files · {op.size}
                      </span>
                    </span>

                    <span className="hidden shrink-0 text-right sm:block">
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#9A937F]">
                        Source
                      </span>
                      <span className="block text-xs font-medium text-[#6E6759] dark:text-[#A8A28F]">
                        Amazon S3
                      </span>
                    </span>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={1}
          className="xl:col-span-2"
        >
          <AnimatePresence mode="wait">
            {selected && (
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.3 }}
                className="glass gold-border-grad sticky top-24 rounded-3xl p-6"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#927548]">
                  Backup Detail
                </p>

                <h3 className="font-serif-display mt-1.5 text-2xl font-medium text-[#24231F] dark:text-[#EDE8DC]">
                  {selected.name}
                </h3>

                <div className="mt-3">
                  <StatusPill status={selected.status} />
                </div>

                <dl className="mt-5 space-y-3 text-sm">
                  {[
                    {
                      icon: Clock3,
                      k: "Last modified",
                      v: `${selected.date} · ${selected.time}`,
                    },
                    {
                      icon: Gauge,
                      k: "Duration",
                      v: selected.duration,
                    },
                    {
                      icon: FileStack,
                      k: "Objects stored",
                      v: `${selected.files} files`,
                    },
                    {
                      icon: Database,
                      k: "Data volume",
                      v: selected.size,
                    },
                    {
                      icon: Database,
                      k: "Destination",
                      v: selected.destination,
                    },
                    {
                      icon: CalendarClock,
                      k: "Source",
                      v: selected.trigger,
                    },
                    {
                      icon: ShieldCheck,
                      k: "Integrity",
                      v: selected.integrity,
                    },
                  ].map((r) => (
                    <div
                      key={r.k}
                      className="flex items-center justify-between gap-3 border-b border-dashed border-[#C5A46D]/25 pb-3 last:border-0 last:pb-0"
                    >
                      <dt className="flex items-center gap-2 text-[#7C7668] dark:text-[#9A937F]">
                        <r.icon className="h-4 w-4 text-[#B8A88A]" />
                        {r.k}
                      </dt>
                      <dd className="text-right font-medium text-[#24231F] dark:text-[#EDE8DC]">
                        {r.v}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-5 rounded-2xl border border-[#C5A46D]/35 bg-[#C5A46D]/10 px-4 py-3 text-xs leading-relaxed text-[#6E5426] dark:text-[#E3C98F]">
                  Amazon S3 confirms these objects exist in your backup
                  folder. Checksum verification and backup execution
                  duration are not currently recorded by this listing.
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
