import { motion } from "framer-motion";
import { Database, FileArchive, FolderLock, ShieldCheck } from "lucide-react";

export default function CloudVisual() {
  return (
    <div className="relative w-full max-w-[560px] mx-auto aspect-square" aria-hidden="true">
      {/* ambient glows */}
      <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,rgba(197,164,109,0.35),transparent_65%)] blur-2xl animate-drift" />
      <div className="absolute inset-[30%] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.8),transparent_70%)] blur-xl" />

      {/* orbit rings */}
      <div className="absolute inset-[6%] rounded-full border border-dashed border-[#927548]/25 animate-orbit">
        <span className="absolute -top-1 left-1/2 h-2 w-2 rounded-full bg-[#C5A46D] shadow-[0_0_12px_rgba(197,164,109,0.9)]" />
      </div>
      <div className="absolute inset-[18%] rounded-full border border-[#927548]/15" />
      <svg className="absolute inset-[6%] h-full w-full text-[#927548]/20" viewBox="0 0 200 200" fill="none">
        <path d="M100 4 L100 40 M196 100 L160 100 M100 196 L100 160 M4 100 L40 100" stroke="currentColor" strokeDasharray="3 5" />
      </svg>

      {/* main cloud */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
        className="absolute inset-[24%] flex items-center justify-center"
      >
        <div className="relative animate-floaty">
          <svg viewBox="0 0 220 140" className="w-[280px] md:w-[340px] drop-shadow-[0_24px_40px_rgba(146,117,72,0.28)]">
            <defs>
              <linearGradient id="cloudGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#FBF6EA" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#EFE3C8" stopOpacity="0.8" />
              </linearGradient>
              <linearGradient id="goldStroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#C5A46D" />
                <stop offset="50%" stopColor="#E3C98F" />
                <stop offset="100%" stopColor="#927548" />
              </linearGradient>
            </defs>
            <path d="M55 118 C28 118 12 100 14 80 C16 60 32 48 52 50 C60 28 84 14 110 18 C138 22 154 42 156 62 C178 58 198 72 200 92 C202 108 190 118 172 118 Z"
              fill="url(#cloudGrad)" stroke="url(#goldStroke)" strokeWidth="1.6" />
            <path d="M70 88 h80 M70 100 h52" stroke="#927548" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
            <ShieldCheck className="h-9 w-9 text-[#927548]" strokeWidth={1.4} />
            <span className="mt-1 text-[10px] font-semibold tracking-[0.24em] uppercase text-[#927548]">AES-256 Sealed</span>
          </div>
        </div>
      </motion.div>

      {/* satellite chips */}
      {[
        { icon: Database, label: "S3 · Versioned", pos: "top-[6%] left-[2%]", delay: 0.7, cls: "animate-floaty2" },
        { icon: FileArchive, label: "Glacier Archive", pos: "top-[14%] right-[0%]", delay: 0.9, cls: "animate-floaty" },
        { icon: FolderLock, label: "IAM Guarded", pos: "bottom-[10%] left-[0%]", delay: 1.05, cls: "animate-floaty" },
      ].map(({ icon: Icon, label, pos, delay, cls }) => (
        <motion.div key={label} initial={{ opacity: 0, y: 14, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className={`absolute ${pos} ${cls}`}>
          <div className="glass gold-border-grad flex items-center gap-2 rounded-2xl px-3.5 py-2.5 shadow-lg">
            <Icon className="h-4 w-4 text-[#927548]" />
            <span className="text-xs font-semibold text-[#24231F] dark:text-[#EDE8DC] whitespace-nowrap">{label}</span>
          </div>
        </motion.div>
      ))}

      {/* bottom status bar */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.25, duration: 0.6 }}
        className="absolute bottom-[2%] left-1/2 -translate-x-1/2 w-[86%]">
        <div className="glass gold-border-grad rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <div>
              <p className="text-xs font-semibold leading-tight text-[#24231F] dark:text-[#EDE8DC]">All vaults protected</p>
              <p className="text-[10px] text-[#7C7668] dark:text-[#9A937F] leading-tight">Last verified · 02:14 AM IST</p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-mono-tech text-sm font-semibold text-[#927548]">99.98%</p>
            <p className="text-[10px] text-[#7C7668] dark:text-[#9A937F] leading-tight">success rate</p>
          </div>
        </div>
      </motion.div>

      {/* floating geometry */}
      <div className="absolute top-[38%] left-[6%] h-3 w-3 rotate-45 border border-[#C5A46D]/60 animate-floaty2" />
      <div className="absolute top-[30%] right-[10%] h-2 w-2 rounded-full bg-[#C5A46D]/70 animate-floaty" />
      <div className="absolute bottom-[28%] right-[4%] h-4 w-4 rounded-[4px] border border-[#927548]/40 animate-floaty2" />
    </div>
  );
}
