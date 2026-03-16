"use client";

import { useState, useEffect } from "react";
import {
  X,
  Download,
  Clock,
  History,
  Zap,
  Link2,
  Copy,
  Check,
  RefreshCw,
  Wifi,
  WifiOff,
  Calendar,
  Send,
  Trash2,
  ChevronRight,
} from "lucide-react";
import { Expense } from "../types/expense";
import {
  ExportTemplate,
  Destination,
  Frequency,
  Schedule,
  HistoryEntry,
  TEMPLATES,
  INTEGRATIONS,
  loadHistory,
  addHistoryEntry,
  clearHistory,
  loadConnectedIntegrations,
  saveConnectedIntegrations,
  loadSchedule,
  saveSchedule,
  calcNextRun,
  buildExportData,
  triggerDownload,
  generateShareCode,
  fmtRelativeTime,
} from "../lib/exportCloud";

type Tab = "export" | "schedule" | "history" | "integrations";

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "export", label: "Export", icon: <Download size={14} /> },
  { id: "schedule", label: "Schedule", icon: <Clock size={14} /> },
  { id: "history", label: "History", icon: <History size={14} /> },
  { id: "integrations", label: "Integrations", icon: <Zap size={14} /> },
];

const DEST_LABEL: Record<Destination, string> = {
  download: "Download",
  email: "Email",
  sheets: "Google Sheets",
  dropbox: "Dropbox",
  onedrive: "OneDrive",
  notion: "Notion",
};

// ─── Fake QR Code ──────────────────────────────────────────────────────────────

function QRCode({ seed }: { seed: string }) {
  const size = 9;
  // Corner marker positions
  const corners = new Set<number>();
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      corners.add(r * size + c);
      corners.add(r * size + (size - 1 - c));
      corners.add((size - 1 - r) * size + c);
    }
  }
  const cells = Array.from({ length: size * size }, (_, i) => {
    if (corners.has(i)) return true;
    return (seed.charCodeAt(i % seed.length) >> (i % 7)) % 2 === 0;
  });
  return (
    <div
      className="inline-grid gap-px bg-gray-200 p-1.5 rounded-lg"
      style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
    >
      {cells.map((dark, i) => (
        <div
          key={i}
          className={`w-3 h-3 rounded-[1px] ${dark ? "bg-gray-900" : "bg-white"}`}
        />
      ))}
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

interface CloudExportPanelProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

export default function CloudExportPanel({
  isOpen,
  onClose,
  expenses,
}: CloudExportPanelProps) {
  const [tab, setTab] = useState<Tab>("export");

  // Export tab
  const [template, setTemplate] = useState<ExportTemplate>("full");
  const [destination, setDestination] = useState<Destination>("download");
  const [emailInput, setEmailInput] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const [exportDone, setExportDone] = useState(false);

  // Share
  const [shareCode, setShareCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Schedule tab
  const [schedule, setSchedule] = useState<Schedule>(loadSchedule());
  const [scheduleSaved, setScheduleSaved] = useState(false);

  // History tab
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Integrations tab
  const [connected, setConnected] = useState<Record<string, boolean>>({});
  const [connecting, setConnecting] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setHistory(loadHistory());
      setConnected(loadConnectedIntegrations());
    }
  }, [isOpen]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  async function handleExport() {
    if (isExporting) return;
    setIsExporting(true);
    await new Promise((r) => setTimeout(r, 900));

    const data = buildExportData(template, expenses);
    const dateStr = new Date().toISOString().slice(0, 10);
    if (destination === "download") {
      triggerDownload(data, `${template}-${dateStr}.csv`);
    }
    // All other destinations are simulated - record in history

    const entry = addHistoryEntry({
      timestamp: new Date().toISOString(),
      template,
      destination,
      recordCount: expenses.length,
      status: destination === "download" ? "delivered" : "pending",
      recipient: destination === "email" ? emailInput || undefined : undefined,
    });
    setHistory((prev) => [entry, ...prev]);
    setIsExporting(false);
    setExportDone(true);
    setTimeout(() => setExportDone(false), 2000);
  }

  function handleGenerateLink() {
    setShareCode(generateShareCode());
  }

  function handleCopy(text: string) {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleSaveSchedule() {
    const updated = { ...schedule, nextRun: calcNextRun(schedule.frequency) };
    setSchedule(updated);
    saveSchedule(updated);
    setScheduleSaved(true);
    setTimeout(() => setScheduleSaved(false), 2000);
  }

  async function handleConnect(id: string) {
    setConnecting(id);
    await new Promise((r) => setTimeout(r, 1200));
    const updated = { ...connected, [id]: true };
    setConnected(updated);
    saveConnectedIntegrations(updated);
    setConnecting(null);
  }

  function handleDisconnect(id: string) {
    const updated = { ...connected, [id]: false };
    setConnected(updated);
    saveConnectedIntegrations(updated);
  }

  function handleClearHistory() {
    clearHistory();
    setHistory([]);
  }

  // ── Render helpers ───────────────────────────────────────────────────────────

  const shareUrl = shareCode ? `https://expensetracker.app/shared/${shareCode}` : null;

  const isConnected = (id: Destination) => {
    const cfg = INTEGRATIONS.find((i) => i.id === id);
    return cfg?.alwaysConnected || !!connected[id];
  };

  const canExport =
    destination === "download" ||
    (destination === "email" && emailInput.includes("@")) ||
    isConnected(destination);

  // ── Tabs content ─────────────────────────────────────────────────────────────

  function renderExportTab() {
    return (
      <div className="space-y-6">
        {/* Templates */}
        <section>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Template
          </p>
          <div className="grid grid-cols-2 gap-2">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                onClick={() => setTemplate(t.id)}
                className={`text-left p-3 rounded-xl border-2 transition-all ${
                  template === t.id
                    ? "border-violet-500 bg-violet-50"
                    : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                }`}
              >
                <div className="flex items-start justify-between mb-1.5">
                  <span className="text-xl">{t.emoji}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${t.badgeColor}`}
                  >
                    {t.badge}
                  </span>
                </div>
                <p className="text-sm font-semibold text-gray-800">{t.name}</p>
                <p className="text-xs text-gray-400 mt-0.5 leading-snug">
                  {t.description}
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* Destination */}
        <section>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Destination
          </p>
          <div className="flex flex-wrap gap-2">
            {INTEGRATIONS.map((intg) => {
              const active = destination === intg.id;
              const ok = isConnected(intg.id);
              return (
                <button
                  key={intg.id}
                  onClick={() => setDestination(intg.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all border ${
                    active
                      ? "border-violet-500 bg-violet-600 text-white"
                      : "border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <span>{intg.emoji}</span>
                  <span>{intg.name}</span>
                  {!ok && (
                    <WifiOff
                      size={11}
                      className={active ? "text-violet-200" : "text-gray-300"}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Email input */}
          {destination === "email" && (
            <div className="mt-3">
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="recipient@example.com"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent"
              />
            </div>
          )}

          {/* Not connected warning */}
          {destination !== "download" &&
            destination !== "email" &&
            !isConnected(destination) && (
              <div className="mt-3 flex items-center gap-2 px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700">
                <WifiOff size={14} />
                <span>
                  {DEST_LABEL[destination]} is not connected.{" "}
                  <button
                    onClick={() => setTab("integrations")}
                    className="font-semibold underline underline-offset-2 hover:text-amber-900"
                  >
                    Connect it →
                  </button>
                </span>
              </div>
            )}
        </section>

        {/* Share section */}
        <section>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Share
          </p>
          {!shareUrl ? (
            <button
              onClick={handleGenerateLink}
              className="flex items-center gap-2 px-4 py-2.5 w-full rounded-xl border-2 border-dashed border-gray-200 text-sm text-gray-500 hover:border-violet-300 hover:text-violet-600 hover:bg-violet-50 transition-all"
            >
              <Link2 size={15} />
              Generate shareable link + QR code
            </button>
          ) : (
            <div className="flex gap-4 items-start p-4 bg-gray-50 rounded-xl border border-gray-100">
              <QRCode seed={shareCode!} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-500 mb-1.5">
                  Shareable link
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs text-gray-700 bg-white border border-gray-200 rounded-lg px-2 py-1.5 truncate font-mono">
                    {shareUrl}
                  </code>
                  <button
                    onClick={() => handleCopy(shareUrl)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      copied
                        ? "bg-green-100 text-green-600"
                        : "hover:bg-gray-200 text-gray-500"
                    }`}
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                </div>
                <p className="text-[11px] text-gray-400 mt-2">
                  Link expires in 7 days · Read-only access
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    );
  }

  function renderScheduleTab() {
    return (
      <div className="space-y-6">
        {/* Enable toggle */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
          <div>
            <p className="text-sm font-semibold text-gray-800">
              Automatic exports
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              Runs automatically in the background
            </p>
          </div>
          <button
            onClick={() =>
              setSchedule((s) => ({ ...s, enabled: !s.enabled }))
            }
            className={`relative w-11 h-6 rounded-full transition-colors ${
              schedule.enabled ? "bg-violet-600" : "bg-gray-200"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                schedule.enabled ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Frequency */}
        <section>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Frequency
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(["daily", "weekly", "monthly"] as Frequency[]).map((f) => (
              <button
                key={f}
                onClick={() => setSchedule((s) => ({ ...s, frequency: f }))}
                className={`py-2.5 rounded-xl text-sm font-medium capitalize transition-all border-2 ${
                  schedule.frequency === f
                    ? "border-violet-500 bg-violet-50 text-violet-700"
                    : "border-gray-100 text-gray-500 hover:border-gray-200"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </section>

        {/* Template */}
        <section>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Template
          </p>
          <div className="space-y-1.5">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                onClick={() =>
                  setSchedule((s) => ({ ...s, template: t.id }))
                }
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all border ${
                  schedule.template === t.id
                    ? "border-violet-300 bg-violet-50"
                    : "border-gray-100 hover:bg-gray-50"
                }`}
              >
                <span className="text-lg">{t.emoji}</span>
                <div>
                  <p className="text-sm font-medium text-gray-800">{t.name}</p>
                  <p className="text-xs text-gray-400">{t.description}</p>
                </div>
                {schedule.template === t.id && (
                  <Check size={15} className="ml-auto text-violet-600 shrink-0" />
                )}
              </button>
            ))}
          </div>
        </section>

        {/* Destination */}
        <section>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Send to
          </p>
          <div className="space-y-2">
            {INTEGRATIONS.map((intg) => {
              const ok = isConnected(intg.id);
              const active = schedule.destination === intg.id;
              return (
                <button
                  key={intg.id}
                  onClick={() =>
                    ok && setSchedule((s) => ({ ...s, destination: intg.id }))
                  }
                  disabled={!ok}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all border ${
                    active
                      ? "border-violet-300 bg-violet-50"
                      : ok
                      ? "border-gray-100 hover:bg-gray-50"
                      : "border-gray-100 opacity-40 cursor-not-allowed"
                  }`}
                >
                  <span>{intg.emoji}</span>
                  <span className="text-sm font-medium text-gray-700 flex-1">
                    {intg.name}
                  </span>
                  {ok ? (
                    <span className="flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                      <Wifi size={11} /> Connected
                    </span>
                  ) : (
                    <span className="text-[11px] text-gray-400">
                      Not connected
                    </span>
                  )}
                  {active && <Check size={15} className="text-violet-600" />}
                </button>
              );
            })}
          </div>

          {schedule.destination === "email" && (
            <input
              type="email"
              value={schedule.recipient}
              onChange={(e) =>
                setSchedule((s) => ({ ...s, recipient: e.target.value }))
              }
              placeholder="recipient@example.com"
              className="mt-2 w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent"
            />
          )}
        </section>

        {/* Next run */}
        {schedule.enabled && (
          <div className="flex items-center gap-3 px-4 py-3 bg-violet-50 border border-violet-100 rounded-xl">
            <Calendar size={16} className="text-violet-500 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-violet-700">Next run</p>
              <p className="text-xs text-violet-500 mt-0.5">
                {new Date(calcNextRun(schedule.frequency)).toLocaleDateString(
                  undefined,
                  { weekday: "long", month: "long", day: "numeric" }
                )}
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  function renderHistoryTab() {
    if (history.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center mb-3">
            <History size={20} className="text-gray-400" />
          </div>
          <p className="text-sm font-medium text-gray-600">No exports yet</p>
          <p className="text-xs text-gray-400 mt-1">
            Your export history will appear here
          </p>
        </div>
      );
    }

    const statusCfg = {
      delivered: {
        dot: "bg-emerald-500",
        label: "Delivered",
        text: "text-emerald-700",
        bg: "bg-emerald-50",
      },
      pending: {
        dot: "bg-amber-400",
        label: "Pending",
        text: "text-amber-700",
        bg: "bg-amber-50",
      },
      failed: {
        dot: "bg-red-500",
        label: "Failed",
        text: "text-red-700",
        bg: "bg-red-50",
      },
    };

    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs text-gray-400">{history.length} export{history.length !== 1 ? "s" : ""}</p>
          <button
            onClick={handleClearHistory}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 transition-colors"
          >
            <Trash2 size={12} /> Clear
          </button>
        </div>
        <div className="space-y-2">
          {history.map((entry) => {
            const tmpl = TEMPLATES.find((t) => t.id === entry.template)!;
            const s = statusCfg[entry.status];
            return (
              <div
                key={entry.id}
                className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors"
              >
                <div className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center shrink-0 text-lg">
                  {tmpl.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {tmpl.name}
                    </p>
                    <span
                      className={`shrink-0 flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${s.bg} ${s.text}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                      {s.label}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5 truncate">
                    {DEST_LABEL[entry.destination]}
                    {entry.recipient && ` · ${entry.recipient}`}
                    {" · "}
                    {entry.recordCount} records
                  </p>
                </div>
                <p className="text-[11px] text-gray-400 shrink-0 tabular-nums">
                  {fmtRelativeTime(entry.timestamp)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  function renderIntegrationsTab() {
    return (
      <div className="space-y-3">
        <p className="text-xs text-gray-400">
          Connect services to send exports directly without downloading.
        </p>
        {INTEGRATIONS.map((intg) => {
          const ok = isConnected(intg.id);
          const isConnecting = connecting === intg.id;
          return (
            <div
              key={intg.id}
              className="flex items-center gap-3 p-4 rounded-xl border border-gray-100"
            >
              <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-xl shrink-0">
                {intg.emoji}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">
                  {intg.name}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${ok ? "bg-emerald-500" : "bg-gray-300"}`}
                  />
                  <span className="text-xs text-gray-400">
                    {ok ? "Connected" : "Not connected"}
                  </span>
                </div>
              </div>
              {intg.alwaysConnected ? (
                <span className="text-xs text-gray-400 italic">Built-in</span>
              ) : ok ? (
                <button
                  onClick={() => handleDisconnect(intg.id)}
                  className="text-xs text-red-400 hover:text-red-600 font-medium transition-colors px-3 py-1.5 rounded-lg hover:bg-red-50"
                >
                  Disconnect
                </button>
              ) : (
                <button
                  onClick={() => handleConnect(intg.id)}
                  disabled={isConnecting}
                  className="flex items-center gap-1.5 text-xs font-medium text-violet-600 hover:text-violet-800 bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-60"
                >
                  {isConnecting ? (
                    <>
                      <RefreshCw size={12} className="animate-spin" />
                      Connecting…
                    </>
                  ) : (
                    <>
                      <ChevronRight size={12} /> Connect
                    </>
                  )}
                </button>
              )}
            </div>
          );
        })}

        <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-100 text-center">
          <p className="text-xs text-gray-400">
            More integrations coming soon — Slack, Airtable, QuickBooks
          </p>
        </div>
      </div>
    );
  }

  // ── Layout ────────────────────────────────────────────────────────────────────

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 z-50 h-full w-full max-w-md flex flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Dark header */}
        <div className="bg-gray-900 px-5 py-5 shrink-0">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-white">Export & Share</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                {expenses.length} expense{expenses.length !== 1 ? "s" : ""} ·{" "}
                <span className="text-gray-300">
                  $
                  {expenses
                    .reduce((s, e) => s + e.amount, 0)
                    .toFixed(2)}
                </span>
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-gray-200 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-gray-800 rounded-xl p-1">
            {TABS.map(({ id, label, icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  tab === id
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-400 hover:text-gray-200"
                }`}
              >
                {icon}
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === "export" && renderExportTab()}
          {tab === "schedule" && renderScheduleTab()}
          {tab === "history" && renderHistoryTab()}
          {tab === "integrations" && renderIntegrationsTab()}
        </div>

        {/* Footer — only on export + schedule tabs */}
        {(tab === "export" || tab === "schedule") && (
          <div className="shrink-0 px-5 py-4 border-t border-gray-100 bg-white">
            {tab === "export" ? (
              <button
                onClick={handleExport}
                disabled={!canExport || isExporting || exportDone}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
                  exportDone
                    ? "bg-emerald-500 text-white"
                    : "bg-violet-600 hover:bg-violet-700 text-white shadow-sm shadow-violet-200 disabled:opacity-50 disabled:cursor-not-allowed"
                }`}
              >
                {isExporting ? (
                  <>
                    <RefreshCw size={15} className="animate-spin" />
                    Sending…
                  </>
                ) : exportDone ? (
                  <>
                    <Check size={15} />
                    Sent!
                  </>
                ) : (
                  <>
                    <Send size={15} />
                    Export via {DEST_LABEL[destination]}
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleSaveSchedule}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
                  scheduleSaved
                    ? "bg-emerald-500 text-white"
                    : "bg-violet-600 hover:bg-violet-700 text-white shadow-sm shadow-violet-200"
                }`}
              >
                {scheduleSaved ? (
                  <>
                    <Check size={15} /> Saved!
                  </>
                ) : (
                  <>
                    <Clock size={15} />{" "}
                    {schedule.enabled ? "Save Schedule" : "Save (disabled)"}
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
