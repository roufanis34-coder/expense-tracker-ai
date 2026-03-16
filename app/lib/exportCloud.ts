import { Expense } from "../types/expense";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ExportTemplate = "full" | "tax" | "monthly" | "category";
export type Destination = "download" | "email" | "sheets" | "dropbox" | "onedrive" | "notion";
export type Frequency = "daily" | "weekly" | "monthly";

export interface TemplateConfig {
  id: ExportTemplate;
  name: string;
  description: string;
  emoji: string;
  badge: string;
  badgeColor: string;
}

export interface IntegrationConfig {
  id: Destination;
  name: string;
  emoji: string;
  alwaysConnected?: boolean;
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  template: ExportTemplate;
  destination: Destination;
  recordCount: number;
  status: "delivered" | "pending" | "failed";
  recipient?: string;
}

export interface Schedule {
  enabled: boolean;
  frequency: Frequency;
  template: ExportTemplate;
  destination: Destination;
  recipient: string;
  nextRun: string;
}

// ─── Static config ─────────────────────────────────────────────────────────────

export const TEMPLATES: TemplateConfig[] = [
  {
    id: "full",
    name: "Full Export",
    description: "Every expense, all fields, no filters",
    emoji: "📦",
    badge: "CSV",
    badgeColor: "bg-emerald-100 text-emerald-700",
  },
  {
    id: "tax",
    name: "Tax Report",
    description: "Grouped by category with annual totals",
    emoji: "🧾",
    badge: "PDF-ready",
    badgeColor: "bg-rose-100 text-rose-700",
  },
  {
    id: "monthly",
    name: "Monthly Summary",
    description: "Month-by-month spend with totals",
    emoji: "📅",
    badge: "CSV",
    badgeColor: "bg-blue-100 text-blue-700",
  },
  {
    id: "category",
    name: "Category Analysis",
    description: "Breakdown by category with percentages",
    emoji: "📊",
    badge: "CSV",
    badgeColor: "bg-amber-100 text-amber-700",
  },
];

export const INTEGRATIONS: IntegrationConfig[] = [
  { id: "email", name: "Email", emoji: "✉️", alwaysConnected: true },
  { id: "sheets", name: "Google Sheets", emoji: "📗" },
  { id: "dropbox", name: "Dropbox", emoji: "📦" },
  { id: "onedrive", name: "OneDrive", emoji: "☁️" },
  { id: "notion", name: "Notion", emoji: "◻️" },
];

// ─── localStorage helpers ──────────────────────────────────────────────────────

const HISTORY_KEY = "expense-export-history-v3";
const INTEGRATIONS_KEY = "expense-integrations-v3";
const SCHEDULE_KEY = "expense-schedule-v3";

export function loadHistory(): HistoryEntry[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
  } catch {
    return [];
  }
}

export function addHistoryEntry(entry: Omit<HistoryEntry, "id">): HistoryEntry {
  const full: HistoryEntry = { ...entry, id: Date.now().toString(36) };
  const updated = [full, ...loadHistory()].slice(0, 25);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return full;
}

export function clearHistory(): void {
  localStorage.removeItem(HISTORY_KEY);
}

export function loadConnectedIntegrations(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(INTEGRATIONS_KEY) || "{}");
  } catch {
    return {};
  }
}

export function saveConnectedIntegrations(state: Record<string, boolean>): void {
  localStorage.setItem(INTEGRATIONS_KEY, JSON.stringify(state));
}

export function loadSchedule(): Schedule {
  try {
    const raw = localStorage.getItem(SCHEDULE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    enabled: false,
    frequency: "monthly",
    template: "monthly",
    destination: "email",
    recipient: "",
    nextRun: calcNextRun("monthly"),
  };
}

export function saveSchedule(s: Schedule): void {
  localStorage.setItem(SCHEDULE_KEY, JSON.stringify(s));
}

export function calcNextRun(freq: Frequency): string {
  const d = new Date();
  if (freq === "daily") d.setDate(d.getDate() + 1);
  else if (freq === "weekly") d.setDate(d.getDate() + 7);
  else d.setMonth(d.getMonth() + 1);
  return d.toISOString();
}

// ─── Data builders ──────────────────────────────────────────────────────────────

export function buildExportData(template: ExportTemplate, expenses: Expense[]): string {
  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));

  if (template === "full" || template === "tax") {
    const header = "Date,Category,Amount,Description\n";
    const rows = sorted
      .map(
        (e) =>
          `${e.date},${e.category},${e.amount.toFixed(2)},"${e.description.replace(/"/g, '""')}"`
      )
      .join("\n");
    return header + rows;
  }

  if (template === "monthly") {
    const byMonth: Record<string, { count: number; total: number }> = {};
    sorted.forEach((e) => {
      const m = e.date.slice(0, 7);
      if (!byMonth[m]) byMonth[m] = { count: 0, total: 0 };
      byMonth[m].count++;
      byMonth[m].total += e.amount;
    });
    const header = "Month,Expenses,Total\n";
    const rows = Object.entries(byMonth)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([m, v]) => `${m},${v.count},${v.total.toFixed(2)}`)
      .join("\n");
    return header + rows;
  }

  // category
  const byCat: Record<string, { count: number; total: number }> = {};
  sorted.forEach((e) => {
    if (!byCat[e.category]) byCat[e.category] = { count: 0, total: 0 };
    byCat[e.category].count++;
    byCat[e.category].total += e.amount;
  });
  const grandTotal = sorted.reduce((s, e) => s + e.amount, 0);
  const header = "Category,Expenses,Total,Percentage\n";
  const rows = Object.entries(byCat)
    .sort(([, a], [, b]) => b.total - a.total)
    .map(
      ([cat, v]) =>
        `${cat},${v.count},${v.total.toFixed(2)},${grandTotal > 0 ? ((v.total / grandTotal) * 100).toFixed(1) : "0"}%`
    )
    .join("\n");
  return header + rows;
}

export function triggerDownload(content: string, filename: string): void {
  const blob = new Blob([content], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function generateShareCode(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from({ length: 8 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join("");
}

export function fmtRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
