import { AnimatePresence, motion } from "framer-motion";
import { Check, CloudUpload, File, FileArchive, FileCode2, FileImage, FileSpreadsheet, FileText, FolderOpen, Music, Search, Trash2, Video, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { formatSize, type VaultFile } from "@/lib/mockData";
import { cn } from "@/lib/utils";
import { DemoBadge, SectionTitle, StatusPill, fadeUp } from "./Shared";

const CATEGORIES = ["All", "Databases", "Finance", "Documents", "Archives", "Media", "Engineering", "Infrastructure"];

function fileIcon(name: string) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["sql", "db", "csv", "json"].includes(ext)) return FileCode2;
  if (["xlsx", "xls"].includes(ext)) return FileSpreadsheet;
  if (["pdf", "doc", "docx", "txt"].includes(ext)) return FileText;
  if (["zip", "tar", "gz"].includes(ext)) return FileArchive;
  if (["png", "jpg", "psd", "svg"].includes(ext)) return FileImage;
  if (["mp4", "mov"].includes(ext)) return Video;
  if (["mp3", "wav"].includes(ext)) return Music;
  return File;
}

function guessCategory(name: string) {
  const n = name.toLowerCase();
  if (n.includes("financ") || n.includes("invoice") || n.includes("budget")) return "Finance";
  if (n.includes("legal") || n.includes("contract") || n.includes(".pdf") || n.includes("doc")) return "Documents";
  if (n.includes("video") || n.includes(".mp4") || n.includes("photo") || n.includes("image")) return "Media";
  if (n.includes("code") || n.includes("source") || n.includes("repo")) return "Engineering";
  if (n.includes("server") || n.includes("config") || n.includes("infra")) return "Infrastructure";
  if (n.includes(".sql") || n.includes("database") || n.includes(".db")) return "Databases";
  return "Archives";
}

export default function Files({ files, setFiles }: { files: VaultFile[]; setFiles: (f: VaultFile[]) => void }) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const [dragging, setDragging] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);
  const filesRef = useRef<VaultFile[]>(files);
  useEffect(() => { filesRef.current = files; }, [files]);

  const filtered = useMemo(() => files.filter((f) =>
    (cat === "All" || f.category === cat) &&
    (f.name.toLowerCase().includes(query.toLowerCase()) || f.category.toLowerCase().includes(query.toLowerCase()))
  ), [files, query, cat]);

  const addFiles = (list: FileList | File[]) => {
    const arr = Array.from(list);
    if (!arr.length) return;
    const now = new Date();
    const time = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    const newFiles: VaultFile[] = arr.map((f, i) => ({
      id: `u${Date.now()}-${i}`,
      name: f.name,
      size: f.size,
      type: (f.name.split(".").pop() ?? "FILE").toUpperCase(),
      category: guessCategory(f.name),
      status: "Uploading" as const,
      destination: "s3://cloudvault-prod/uploads",
      updated: `Today, ${time}`,
      progress: 0,
    }));
    setFiles([...newFiles, ...files]);
    toast.success(`${arr.length} file${arr.length > 1 ? "s" : ""} staged`, { description: "Encrypting and verifying before sealing into the vault." });

    newFiles.forEach((nf, idx) => {
      let p = 0;
      const iv = setInterval(() => {
        p += 9 + Math.random() * 16;
        if (p >= 100) {
          clearInterval(iv);
          setFiles(filesRef.current.map((x: VaultFile) => x.id === nf.id ? { ...x, status: "Verifying" as const, progress: 100 } : x));
          setTimeout(() => {
            setFiles(filesRef.current.map((x: VaultFile) => x.id === nf.id ? { ...x, status: "Protected" as const, progress: undefined } : x));
            toast.success(`"${nf.name}" protected`, { description: "SHA-256 verified · sealed in s3://cloudvault-prod/uploads" });
          }, 700 + idx * 250);
        } else {
          setFiles(filesRef.current.map((x: VaultFile) => x.id === nf.id ? { ...x, progress: Math.floor(p) } : x));
        }
      }, 160);
    });
  };

  const toggle = (id: string) => setSelected((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const removeSelected = () => {
    setFiles(files.filter((f) => !selected.has(f.id)));
    toast.success(`${selected.size} item(s) removed from vault view`);
    setSelected(new Set());
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionTitle eyebrow="Vault Contents" title="File Management" sub="Stage, encrypt and verify new data into the vault. Every upload is checksummed before it earns Protected status." />
        <DemoBadge className="mt-2" />
      </div>

      {/* upload zone */}
      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={0}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
        className={cn("glass relative overflow-hidden rounded-3xl p-6 md:p-8 transition-all duration-300", dragging && "scale-[1.01]")}>
        <div className={cn("upload-dash absolute inset-3 rounded-2xl pointer-events-none", !dragging && "upload-dash-idle")} />
        <div className={cn("relative flex flex-col items-center text-center transition-transform duration-300", dragging && "scale-105")}>
          <motion.div animate={dragging ? { y: -6, scale: 1.08 } : { y: 0, scale: 1 }} className="glass gold-border-grad flex h-16 w-16 items-center justify-center rounded-3xl">
            <CloudUpload className="h-7 w-7 text-[#927548]" strokeWidth={1.6} />
          </motion.div>
          <h3 className="font-serif-display mt-4 text-2xl font-medium text-[#24231F] dark:text-[#EDE8DC]">
            {dragging ? "Release to seal into the vault" : "Drag files into the vault"}
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-[#7C7668] dark:text-[#9A937F]">
            Or browse from your device. Files are encrypted (AES-256), checksummed and versioned on arrival.
          </p>
          <button onClick={() => inputRef.current?.click()} className="btn-gold mt-5 rounded-full px-6 py-3 text-sm font-semibold">Browse files</button>
          <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }} />
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[#9A937F]"><FolderOpen className="h-3.5 w-3.5" /> Destination · s3://cloudvault-prod/uploads · ap-south-1</p>
        </div>
      </motion.div>

      {/* toolbar */}
      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={1} className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="glass flex items-center gap-2 rounded-full px-4 py-2.5 flex-1 max-w-md focus-within:border-[#C5A46D]/60 transition-colors">
          <Search className="h-4 w-4 shrink-0 text-[#927548]" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search files or categories…" className="w-full bg-transparent text-sm text-[#24231F] dark:text-[#EDE8DC] placeholder:text-[#9A937F]" aria-label="Search files" />
          {query && <button onClick={() => setQuery("")} aria-label="Clear search"><X className="h-4 w-4 text-[#9A937F]" /></button>}
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCat(c)}
              className={cn("rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-95",
                cat === c ? "bg-[#24231F] text-[#F5EEDD] dark:bg-[#C5A46D] dark:text-[#24231F] shadow-md" : "glass-soft text-[#6E6759] dark:text-[#A8A28F] hover:border-[#C5A46D]/50")}>
              {c}
            </button>
          ))}
        </div>
        <AnimatePresence>
          {selected.size > 0 && (
            <motion.button initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} onClick={removeSelected}
              className="flex items-center gap-2 rounded-full bg-red-700/90 px-4 py-2 text-xs font-semibold text-white shadow-lg hover:bg-red-700 active:scale-95 transition">
              <Trash2 className="h-3.5 w-3.5" /> Remove {selected.size}
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>

      {/* file list */}
      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={2} className="glass gold-border-grad mt-4 overflow-hidden rounded-3xl">
        <div className="hidden grid-cols-[2rem_1fr_7rem_8rem_9rem] items-center gap-3 border-b border-[#C5A46D]/20 px-5 py-3 text-[10px] font-semibold tracking-[0.16em] uppercase text-[#9A937F] md:grid">
          <span /> <span>File</span> <span>Size</span> <span>Status</span> <span>Updated</span>
        </div>
        {filtered.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <File className="mx-auto h-8 w-8 text-[#B8A88A]" />
            <p className="mt-3 text-sm font-medium text-[#6E6759] dark:text-[#A8A28F]">No files match this view.</p>
            <p className="text-xs text-[#9A937F]">Try another search, or drop new files into the vault above.</p>
          </div>
        ) : (
          <ul className="divide-y divide-[#C5A46D]/12">
            <AnimatePresence initial={false}>
              {filtered.map((f) => {
                const Icon = fileIcon(f.name);
                const active = selected.has(f.id);
                return (
                  <motion.li key={f.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -16 }}
                    className={cn("group grid grid-cols-[2rem_1fr_auto] md:grid-cols-[2rem_1fr_7rem_8rem_9rem] items-center gap-3 px-5 py-3.5 transition-colors hover:bg-[#C5A46D]/8", active && "bg-[#C5A46D]/12")}>
                    <button onClick={() => toggle(f.id)} aria-label={`Select ${f.name}`}
                      className={cn("flex h-5 w-5 items-center justify-center rounded-md border transition-all active:scale-90",
                        active ? "border-[#927548] bg-[#927548] text-white" : "border-[#C5A46D]/50 bg-white/60 dark:bg-white/5 text-transparent hover:border-[#927548]")}>
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#C5A46D]/35 bg-gradient-to-br from-white/70 to-[#C5A46D]/15 dark:from-white/10">
                        <Icon className="h-4.5 w-4.5 text-[#927548]" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#24231F] dark:text-[#EDE8DC]">{f.name}</p>
                        <p className="truncate text-[11px] text-[#9A937F]">{f.category} · {f.type} · <span className="font-mono-tech">{f.destination}</span></p>
                        {(f.status === "Uploading" || f.status === "Verifying") && (
                          <div className="mt-1.5 flex items-center gap-2">
                            <div className="h-1.5 w-36 overflow-hidden rounded-full bg-[#927548]/15">
                              <div className="h-full rounded-full bg-gradient-to-r from-[#927548] to-[#E3C98F] transition-all duration-200" style={{ width: `${f.progress ?? 0}%` }} />
                            </div>
                            <span className="font-mono-tech text-[10px] text-[#927548]">{f.status === "Verifying" ? "Verifying…" : `${f.progress ?? 0}%`}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="hidden font-mono-tech text-xs text-[#6E6759] dark:text-[#A8A28F] md:block">{formatSize(f.size)}</span>
                    <span className="hidden md:block"><StatusPill status={f.status} /></span>
                    <span className="hidden text-xs text-[#7C7668] dark:text-[#9A937F] md:block">{f.updated}</span>
                    <span className="md:hidden"><StatusPill status={f.status} /></span>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
        <div className="border-t border-[#C5A46D]/20 px-5 py-3 text-[11px] text-[#9A937F]">
          Showing {filtered.length} of {files.length} objects · all destinations in ap-south-1 (Mumbai)
        </div>
      </motion.div>
    </div>
  );
}
