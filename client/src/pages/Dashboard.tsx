import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Bell, ChevronDown, LogOut, Menu, Moon, Search, Sun } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import Automation from "@/components/vault/Automation";
import Backups from "@/components/vault/Backups";
import Files from "@/components/vault/Files";
import { Analytics, Monitoring, Security, Settings } from "@/components/vault/InsightSections";
import Overview from "@/components/vault/Overview";
import Recovery from "@/components/vault/Recovery";
import Sidebar, { NAV } from "@/components/vault/Sidebar";
import { useTheme } from "@/contexts/ThemeContext";
import { initialFiles, type SectionId, type VaultFile } from "@/lib/mockData";
import { cn } from "@/lib/utils";

const NOTIFS = [
  { title: "Nightly backup verified", body: "148,203 objects · SHA-256 passed", time: "02:14 AM" },
  { title: "Weekly Archive retry queued", body: "Checksum mismatch — auto-retry scheduled", time: "11:30 PM" },
  { title: "Storage at 74.8%", body: "748 GB of 1 TB vault consumed", time: "Yesterday" },
];

export default function Dashboard({ onExit }: { onExit: () => void }) {
  const [section, setSection] = useState<SectionId>("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [files, setFiles] = useState<VaultFile[]>(initialFiles);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");
  const [booting, setBooting] = useState(true);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const t = setTimeout(() => setBooting(false), 650);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => { window.scrollTo({ top: 0 }); }, [section]);

  const current = useMemo(() => NAV.find((n) => n.id === section) ?? NAV[0], [section]);

  const goSearch = () => {
    const q = globalQuery.toLowerCase().trim();
    if (!q) return;
    if (["file", "upload", "vault"].some((k) => q.includes(k))) setSection("files");
    else if (["recover", "restore", "point"].some((k) => q.includes(k))) setSection("recovery");
    else if (["backup", "snapshot", "run"].some((k) => q.includes(k))) setSection("backups");
    else if (["auto", "schedul", "job"].some((k) => q.includes(k))) setSection("automation");
    else if (["secur", "iam", "encrypt"].some((k) => q.includes(k))) setSection("security");
    else if (["monitor", "log", "health"].some((k) => q.includes(k))) setSection("monitoring");
    else if (["analytic", "storage", "chart"].some((k) => q.includes(k))) setSection("analytics");
    else if (["setting", "config"].some((k) => q.includes(k))) setSection("settings");
    else setSection("overview");
    toast.info(`Showing results for “${globalQuery}”`);
    setGlobalQuery("");
  };

  const content = () => {
    switch (section) {
      case "files": return <Files files={files} setFiles={setFiles} />;
      case "backups": return <Backups />;
      case "recovery": return <Recovery />;
      case "automation": return <Automation />;
      case "analytics": return <Analytics />;
      case "security": return <Security />;
      case "monitoring": return <Monitoring />;
      case "settings": return <Settings />;
      default: return <Overview go={setSection} />;
    }
  };

  if (booting) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="w-full max-w-sm px-6">
          <div className="skeleton h-8 w-40 rounded-full mx-auto" />
          <div className="skeleton mt-4 h-24 rounded-3xl" />
          <div className="skeleton mt-3 h-24 rounded-3xl" />
          <div className="skeleton mt-3 h-24 rounded-3xl" />
          <p className="mt-4 text-center text-xs font-medium tracking-wider uppercase text-[#9A937F]">Opening the vault…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      {/* ambient */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-24 right-[12%] h-80 w-80 rounded-full bg-[#C5A46D]/14 blur-3xl animate-drift" />
        <div className="absolute bottom-[10%] left-[30%] h-72 w-72 rounded-full bg-[#927548]/10 blur-3xl animate-drift" style={{ animationDelay: "-7s" }} />
      </div>

      <Sidebar section={section} setSection={setSection} collapsed={collapsed} setCollapsed={setCollapsed}
        mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} onExit={onExit} />

      <div className={cn("relative transition-[padding] duration-300 ease-[cubic-bezier(.22,1,.36,1)]", collapsed ? "md:pl-[76px]" : "md:pl-[272px]")}>
        {/* topbar */}
        <header className="glass sticky top-0 z-30 border-b border-[#C5A46D]/25">
          <div className="flex items-center gap-2.5 px-4 py-3 md:px-6">
            <button onClick={() => setMobileOpen(true)} aria-label="Open navigation" className="btn-ghost-glass flex h-9 w-9 items-center justify-center rounded-full md:hidden">
              <Menu className="h-4.5 w-4.5" />
            </button>
            <button onClick={onExit} className="hidden sm:flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium text-[#7C7668] hover:text-[#927548] transition-colors">
              <ArrowLeft className="h-3.5 w-3.5" /> Landing
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#24231F] dark:text-[#EDE8DC]">{current.label}</p>
              <p className="hidden text-[10px] text-[#9A937F] sm:block">ap-south-1 · demo workspace</p>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <div className="glass-soft hidden items-center gap-2 rounded-full px-3.5 py-2 lg:flex focus-within:border-[#C5A46D]/60 transition-colors">
                <Search className="h-4 w-4 text-[#927548]" />
                <input value={globalQuery} onChange={(e) => setGlobalQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && goSearch()}
                  placeholder="Search vault… (try “restore”)" className="w-44 bg-transparent text-sm text-[#24231F] dark:text-[#EDE8DC] placeholder:text-[#9A937F] xl:w-56" aria-label="Global search" />
              </div>

              <button onClick={toggleTheme} aria-label="Toggle theme" className="btn-ghost-glass flex h-9 w-9 items-center justify-center rounded-full text-[#927548]">
                {theme === "dark" ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
              </button>

              <div className="relative">
                <button onClick={() => { setNotifOpen((v) => !v); setProfileOpen(false); }} aria-label="Notifications" className="btn-ghost-glass relative flex h-9 w-9 items-center justify-center rounded-full text-[#927548]">
                  <Bell className="h-4.5 w-4.5" />
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#C5A46D] ring-2 ring-[#F5F2EB]" />
                </button>
                <AnimatePresence>
                  {notifOpen && (
                    <motion.div initial={{ opacity: 0, y: 6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 4, scale: 0.97 }} transition={{ duration: 0.18 }}
                      className="glass gold-border-grad absolute right-0 top-12 z-50 w-80 rounded-3xl p-3 shadow-2xl">
                      <p className="px-2 pb-2 text-xs font-semibold tracking-wider uppercase text-[#927548]">Notifications</p>
                      {NOTIFS.map((n) => (
                        <div key={n.title} className="rounded-2xl px-3 py-2.5 transition-colors hover:bg-[#C5A46D]/10">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-[#24231F] dark:text-[#EDE8DC]">{n.title}</p>
                            <span className="text-[10px] text-[#9A937F]">{n.time}</span>
                          </div>
                          <p className="text-xs text-[#7C7668] dark:text-[#9A937F]">{n.body}</p>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="relative">
                <button onClick={() => { setProfileOpen((v) => !v); setNotifOpen(false); }} className="btn-ghost-glass flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#E3C98F] to-[#927548] text-[11px] font-bold text-white shadow">AR</span>
                  <span className="hidden text-left sm:block">
                    <span className="block text-xs font-semibold leading-tight text-[#24231F] dark:text-[#EDE8DC]">Aarav Rao</span>
                    <span className="block text-[10px] leading-tight text-[#9A937F]">Vault Admin</span>
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#9A937F]" />
                </button>
                <AnimatePresence>
                  {profileOpen && (
                    <motion.div initial={{ opacity: 0, y: 6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 4, scale: 0.97 }} transition={{ duration: 0.18 }}
                      className="glass gold-border-grad absolute right-0 top-12 z-50 w-56 rounded-3xl p-2 shadow-2xl">
                      <button onClick={() => { setSection("settings"); setProfileOpen(false); }} className="w-full rounded-2xl px-3 py-2.5 text-left text-sm font-medium text-[#4A463E] dark:text-[#D8D2C2] hover:bg-[#C5A46D]/12 transition-colors">Workspace settings</button>
                      <button onClick={() => { setSection("security"); setProfileOpen(false); }} className="w-full rounded-2xl px-3 py-2.5 text-left text-sm font-medium text-[#4A463E] dark:text-[#D8D2C2] hover:bg-[#C5A46D]/12 transition-colors">Security &amp; access</button>
                      <button onClick={onExit} className="flex w-full items-center gap-2 rounded-2xl px-3 py-2.5 text-left text-sm font-medium text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950/30 transition-colors"><LogOut className="h-4 w-4" /> Back to landing</button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] px-4 py-6 md:px-6 md:py-8">
          <AnimatePresence mode="wait">
            <motion.div key={section} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
              {content()}
            </motion.div>
          </AnimatePresence>
          <p className="mt-10 pb-4 text-center text-[11px] text-[#9A937F]">
            CloudVault demonstration build · simulated data — AWS services are not connected · ap-south-1 (planned)
          </p>
        </main>
      </div>
    </div>
  );
}
