export type SectionId =
  | "overview" | "files" | "backups" | "recovery" | "automation"
  | "analytics" | "security" | "monitoring" | "settings";

export interface VaultFile {
  id: string; name: string; size: number; type: string; category: string;
  status: "Protected" | "Uploading" | "Queued" | "Verifying";
  destination: string; updated: string; progress?: number;
}

export interface BackupOp {
  id: string; name: string; time: string; date: string; duration: string;
  files: number; size: string; destination: string; status: "Completed" | "Failed" | "Running" | "Scheduled";
  trigger: string; integrity: string;
}

export interface RecoveryPoint {
  id: string; label: string; timestamp: string; files: number; size: string;
  status: "Verified" | "Latest" | "Archived"; retention: string;
}

export interface AutomationJob {
  id: string; name: string; frequency: string; next: string; last: string;
  status: "Active" | "Paused"; target: string; retention: string; icon: string;
}

export const initialFiles: VaultFile[] = [
  { id: "f1", name: "Production-Database-Full-Export.sql", size: 4_820_000_000, type: "SQL", category: "Databases", status: "Protected", destination: "s3://cloudvault-prod/db", updated: "Today, 02:14" },
  { id: "f2", name: "Q4-Financial-Statements-2026.xlsx", size: 84_200_000, type: "XLSX", category: "Finance", status: "Protected", destination: "s3://cloudvault-prod/finance", updated: "Today, 01:48" },
  { id: "f3", name: "Customer-Records-EU-Archive.zip", size: 1_240_000_000, type: "ZIP", category: "Archives", status: "Protected", destination: "s3://cloudvault-prod/archive", updated: "Yesterday, 23:05" },
  { id: "f4", name: "Brand-Assets-Master-Folder.psd", size: 612_000_000, type: "PSD", category: "Design", status: "Protected", destination: "s3://cloudvault-prod/design", updated: "Yesterday, 18:22" },
  { id: "f5", name: "Legal-Contracts-Signed-2026.pdf", size: 46_800_000, type: "PDF", category: "Documents", status: "Protected", destination: "s3://cloudvault-prod/legal", updated: "Dec 21, 14:10" },
  { id: "f6", name: "Application-Source-Code-v4.2.tar.gz", size: 320_000_000, type: "TAR", category: "Engineering", status: "Protected", destination: "s3://cloudvault-prod/code", updated: "Dec 21, 09:37" },
  { id: "f7", name: "Marketing-Campaign-Videos.mp4", size: 2_910_000_000, type: "MP4", category: "Media", status: "Protected", destination: "s3://cloudvault-prod/media", updated: "Dec 20, 16:44" },
  { id: "f8", name: "HR-Employee-Records-Encrypted.csv", size: 18_400_000, type: "CSV", category: "HR", status: "Protected", destination: "s3://cloudvault-prod/hr", updated: "Dec 20, 11:02" },
  { id: "f9", name: "Server-Configuration-Backup.json", size: 2_400_000, type: "JSON", category: "Infrastructure", status: "Protected", destination: "s3://cloudvault-prod/infra", updated: "Dec 19, 22:18" },
];

export const backupOps: BackupOp[] = [
  { id: "b1", name: "Nightly Full Backup", time: "02:14 AM", date: "Today", duration: "18m 42s", files: 148203, size: "42.6 GB", destination: "ap-south-1 · S3 Standard", status: "Completed", trigger: "Automation Engine", integrity: "SHA-256 verified" },
  { id: "b2", name: "Database Incremental", time: "01:48 AM", date: "Today", duration: "6m 10s", files: 24180, size: "8.4 GB", destination: "ap-south-1 · S3 Standard", status: "Completed", trigger: "Automation Engine", integrity: "SHA-256 verified" },
  { id: "b3", name: "Manual — Finance Vault", time: "04:22 PM", date: "Yesterday", duration: "3m 55s", files: 1842, size: "1.1 GB", destination: "ap-south-1 · S3 Glacier", status: "Completed", trigger: "Manual by A. Sharma", integrity: "SHA-256 verified" },
  { id: "b4", name: "Weekly Archive Snapshot", time: "11:30 PM", date: "Dec 21", duration: "—", files: 0, size: "—", destination: "ap-south-1 · S3 Glacier", status: "Failed", trigger: "Automation Engine", integrity: "Check failed — retried" },
  { id: "b5", name: "Engineering Codebase Sync", time: "09:37 AM", date: "Dec 21", duration: "11m 08s", files: 58210, size: "19.8 GB", destination: "ap-south-1 · S3 Standard", status: "Completed", trigger: "Automation Engine", integrity: "SHA-256 verified" },
  { id: "b6", name: "HR Records Secure Backup", time: "11:02 AM", date: "Dec 20", duration: "2m 31s", files: 964, size: "0.4 GB", destination: "ap-south-1 · S3 Standard", status: "Completed", trigger: "Manual by R. Verma", integrity: "SHA-256 verified" },
];

export const recoveryPoints: RecoveryPoint[] = [
  { id: "r1", label: "Nightly Full Backup — v48", timestamp: "Today · 02:14 AM", files: 148203, size: "42.6 GB", status: "Latest", retention: "30 days" },
  { id: "r2", label: "Database Incremental — v47", timestamp: "Today · 01:48 AM", files: 24180, size: "8.4 GB", status: "Verified", retention: "30 days" },
  { id: "r3", label: "Nightly Full Backup — v46", timestamp: "Yesterday · 02:11 AM", files: 147540, size: "42.1 GB", status: "Verified", retention: "29 days" },
  { id: "r4", label: "Weekly Archive Snapshot — v45", timestamp: "Dec 21 · 11:30 PM", files: 146902, size: "41.7 GB", status: "Verified", retention: "90 days" },
  { id: "r5", label: "Monthly Compliance Snapshot — v44", timestamp: "Dec 01 · 03:00 AM", files: 138410, size: "38.9 GB", status: "Archived", retention: "1 year" },
  { id: "r6", label: "Pre-Upgrade Safety Snapshot — v43", timestamp: "Nov 24 · 10:15 PM", files: 134220, size: "37.2 GB", status: "Archived", retention: "1 year" },
];

export const initialJobs: AutomationJob[] = [
  { id: "j1", name: "Nightly Full Backup", frequency: "Daily · 2:00 AM IST", next: "Tomorrow, 02:00 AM", last: "Today, 02:14 AM", status: "Active", target: "All production vaults", retention: "30 days", icon: "moon" },
  { id: "j2", name: "Database Incremental", frequency: "Every 6 hours", next: "Today, 06:00 AM", last: "Today, 01:48 AM", status: "Active", target: "Production database", retention: "14 days", icon: "db" },
  { id: "j3", name: "Weekly Archive to Glacier", frequency: "Weekly · Sun 11:30 PM", next: "Sunday, 11:30 PM", last: "Dec 21 (failed, retried)", status: "Active", target: "Archive vault", retention: "1 year", icon: "archive" },
  { id: "j4", name: "HR Records Secure Backup", frequency: "Weekly · Mon 11:00 AM", next: "Monday, 11:00 AM", last: "Dec 20, 11:02 AM", status: "Active", target: "HR vault (encrypted)", retention: "90 days", icon: "shield" },
  { id: "j5", name: "Monthly Compliance Snapshot", frequency: "Monthly · 1st, 3:00 AM", next: "Jan 1, 03:00 AM", last: "Dec 1, 03:00 AM", status: "Paused", target: "All vaults", retention: "1 year", icon: "calendar" },
];

export const storageTrend = [
  { day: "Mon", used: 612, backups: 1240 }, { day: "Tue", used: 628, backups: 1310 },
  { day: "Wed", used: 645, backups: 1180 }, { day: "Thu", used: 671, backups: 1425 },
  { day: "Fri", used: 689, backups: 1380 }, { day: "Sat", used: 704, backups: 1120 },
  { day: "Sun", used: 728, backups: 1490 }, { day: "Today", used: 748, backups: 1612 },
];

export const successData = [
  { name: "Mon", success: 118, failed: 2 }, { name: "Tue", success: 124, failed: 1 },
  { name: "Wed", success: 109, failed: 4 }, { name: "Thu", success: 136, failed: 0 },
  { name: "Fri", success: 131, failed: 2 }, { name: "Sat", success: 104, failed: 1 },
  { name: "Sun", success: 142, failed: 1 }, { name: "Today", success: 148, failed: 0 },
];

export const distributionData = [
  { name: "Databases", value: 34, color: "#927548" },
  { name: "Archives", value: 22, color: "#C5A46D" },
  { name: "Media", value: 16, color: "#7A8B6F" },
  { name: "Documents", value: 12, color: "#B8A88A" },
  { name: "Code & Infra", value: 10, color: "#D8C49A" },
  { name: "Other", value: 6, color: "#E4DCC8" },
];

export const logs = [
  { time: "02:14:08", level: "INFO", msg: "Nightly Full Backup completed — 148,203 objects, 42.6 GB", svc: "Lambda · backup-runner" },
  { time: "02:13:51", level: "INFO", msg: "Integrity verification passed (SHA-256) for all objects", svc: "Lambda · verifier" },
  { time: "01:48:22", level: "INFO", msg: "Database Incremental finished in 6m 10s", svc: "Lambda · backup-runner" },
  { time: "23:30:04", level: "WARN", msg: "Weekly Archive Snapshot checksum mismatch — automatic retry scheduled", svc: "EventBridge · scheduler" },
  { time: "18:22:41", level: "INFO", msg: "Manual backup initiated by A. Sharma (Finance Vault)", svc: "API · console" },
  { time: "09:37:12", level: "INFO", msg: "Engineering Codebase Sync completed — 58,210 objects", svc: "Lambda · backup-runner" },
  { time: "03:00:00", level: "INFO", msg: "Monthly Compliance Snapshot archived to S3 Glacier", svc: "Lambda · archiver" },
];

export function formatSize(bytes: number): string {
  if (bytes >= 1e9) return (bytes / 1e9).toFixed(2) + " GB";
  if (bytes >= 1e6) return (bytes / 1e6).toFixed(1) + " MB";
  if (bytes >= 1e3) return (bytes / 1e3).toFixed(0) + " KB";
  return bytes + " B";
}
