
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarClock,
  ChartPie,
  Cloud,
  FileStack,
  History,
  LayoutDashboard,
  LifeBuoy,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Activity,
  Settings,
} from "lucide-react";

import type { SectionId } from "@/lib/mockData";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc";

export const NAV: {
  id: SectionId;
  label: string;
  icon: typeof LayoutDashboard;
  group: string;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, group: "Command" },
  { id: "files", label: "File Management", icon: FileStack, group: "Command" },
  { id: "backups", label: "Backup Operations", icon: History, group: "Protection" },
  { id: "recovery", label: "Recovery Centre", icon: LifeBuoy, group: "Protection" },
  { id: "automation", label: "Automation Engine", icon: CalendarClock, group: "Protection" },
  { id: "analytics", label: "Storage Analytics", icon: ChartPie, group: "Insight" },
  { id: "security", label: "Security & Access", icon: ShieldCheck, group: "Insight" },
  { id: "monitoring", label: "System Monitoring", icon: Activity, group: "Insight" },
  { id: "settings", label: "Settings", icon: Settings, group: "System" },
];

function formatBytes(bytes: number) {
  if (bytes === 0) return "0 Bytes";

  const units = ["Bytes", "KB", "MB", "GB", "TB"];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = bytes / Math.pow(1024, index);

  return `${value.toFixed(2)} ${units[index]}`;
}

export default function Sidebar({
  section,
  setSection,
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  onExit,
}: {
  section: SectionId;
  setSection: (s: SectionId) => void;
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  onExit: () => void;
}) {
  const storageQuery =
    trpc.cloudStorage.getStorageOverview.useQuery(
      undefined,
      { refetchInterval: 60000 }
    );

  const storage = storageQuery.data;

  const totalBytes = storage?.totalBytes ?? 0;
  const totalFiles = storage?.totalFiles ?? 0;
  const backupBytes = storage?.backupBytes ?? 0;

  const backupShare =
    totalBytes > 0
      ? Math.min(100, (backupBytes / totalBytes) * 100)
      : 0;

  const content = (
    <div className="flex h-full flex-col">
      {/* BRAND */}

      <div
        className={cn(
          "flex items-center gap-3 px-4 pt-5 pb-4",
          collapsed && "justify-center px-2"
        )}
      >
        <button
          onClick={onExit}
          title="Back to landing"
          className="glass gold-border-grad flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform hover:scale-105 active:scale-95"
        >
          <Cloud className="h-5 w-5 text-[#927548]" />
        </button>

        {!collapsed && (
          <div className="min-w-0">
            <p className="font-serif-display text-lg font-semibold leading-none text-[#24231F] dark:text-[#EDE8DC]">
              Cloud<span className="gold-text">Vault</span>
            </p>
            <p className="mt-1 text-[9px] font-semibold tracking-[0.24em] uppercase text-[#927548]">
              Control Centre
            </p>
          </div>
        )}
      </div>

      {/* NAVIGATION */}

      <nav
        className="flex-1 overflow-y-auto px-3 pb-3 space-y-4"
        aria-label="Dashboard"
      >
        {["Command", "Protection", "Insight", "System"].map((group) => (
          <div key={group}>
            {!collapsed && (
              <p className="px-2 pb-1.5 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#9A937F]">
                {group}
              </p>
            )}

            <div className="space-y-1">
              {NAV.filter((n) => n.group === group).map((item) => {
                const active = section === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSection(item.id);
                      setMobileOpen(false);
                    }}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      "nav-item group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
                      collapsed && "justify-center px-2",
                      active
                        ? "text-[#24231F] dark:text-[#F5EEDD]"
                        : "text-[#6E6759] dark:text-[#A8A28F] hover:text-[#24231F] dark:hover:text-[#EDE8DC]"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#C5A46D]/30 via-[#C5A46D]/18 to-transparent border border-[#C5A46D]/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]"
                      />
                    )}

                    {active && (
                      <motion.span
                        layoutId="nav-bar"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-gradient-to-b from-[#C5A46D] to-[#927548]"
                      />
                    )}

                    <item.icon
                      className={cn(
                        "relative h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110",
                        active && "text-[#927548] dark:text-[#E3C98F]"
                      )}
                      strokeWidth={1.8}
                    />

                    {!collapsed && (
                      <span className="relative truncate">
                        {item.label}
                      </span>
                    )}

                    {!collapsed && active && (
                      <span className="relative ml-auto h-1.5 w-1.5 rounded-full bg-[#C5A46D] shadow-[0_0_8px_rgba(197,164,109,0.9)]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* LIVE S3 STORAGE FOOTER */}

      <div className="px-3 pb-4">
        {!collapsed && (
          <div className="glass-soft rounded-2xl p-3.5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold text-[#24231F] dark:text-[#EDE8DC]">
                Storage vault
              </p>

              <span className="font-mono-tech text-[11px] text-[#927548]">
                {storageQuery.isLoading
                  ? "Loading"
                  : storageQuery.isError
                    ? "Unavailable"
                    : "S3 Live"}
              </span>
            </div>

            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#927548]/15">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${backupShare}%` }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-[#927548] via-[#C5A46D] to-[#E3C98F]"
              />
            </div>

            {storageQuery.isLoading ? (
              <p className="mt-2 text-[10px] text-[#7C7668] dark:text-[#9A937F]">
                Fetching S3 storage information...
              </p>
            ) : storageQuery.isError ? (
              <p className="mt-2 text-[10px] text-red-600">
                Unable to fetch S3 storage
              </p>
            ) : (
              <>
                <p className="mt-2 text-[10px] text-[#7C7668] dark:text-[#9A937F]">
                  {formatBytes(totalBytes)} used · {totalFiles} objects
                </p>

                <p className="mt-1 text-[10px] text-[#7C7668] dark:text-[#9A937F]">
                  {backupShare.toFixed(1)}% backup storage share
                </p>
              </>
            )}
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="btn-ghost-glass mt-3 hidden md:flex w-full items-center justify-center gap-2 rounded-xl py-2 text-xs font-medium text-[#6E6759] dark:text-[#A8A28F]"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <>
              <PanelLeftClose className="h-4 w-4" />
              Collapse
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* DESKTOP */}

      <aside
        className={cn(
          "glass fixed inset-y-0 left-0 z-40 hidden md:flex flex-col transition-[width] duration-300 ease-[cubic-bezier(.22,1,.36,1)] border-r border-[#C5A46D]/25",
          collapsed ? "w-[76px]" : "w-[272px]"
        )}
      >
        {content}
      </aside>

      {/* MOBILE DRAWER */}

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-[#24231F]/35 backdrop-blur-sm md:hidden"
            />

            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{
                type: "spring",
                stiffness: 320,
                damping: 32,
              }}
              className="glass fixed inset-y-0 left-0 z-50 w-[280px] md:hidden border-r border-[#C5A46D]/30"
            >
              {content}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
