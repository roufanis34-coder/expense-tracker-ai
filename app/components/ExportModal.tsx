"use client";

import { useState, useMemo } from "react";
import {
  X,
  Download,
  FileText,
  FileCode,
  Printer,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { Expense, Category, CATEGORIES } from "../types/expense";
import {
  ExportFormat,
  ExportFilters,
  applyExportFilters,
  exportAsCSV,
  exportAsJSON,
  exportAsPDF,
} from "../lib/exportUtils";

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

const FORMAT_META: Record<
  ExportFormat,
  { label: string; desc: string; icon: React.ReactNode }
> = {
  csv: {
    label: "CSV",
    desc: "Spreadsheet-compatible",
    icon: <FileText size={20} />,
  },
  json: {
    label: "JSON",
    desc: "Developer-friendly",
    icon: <FileCode size={20} />,
  },
  pdf: {
    label: "PDF",
    desc: "Print-ready report",
    icon: <Printer size={20} />,
  },
};

export default function ExportModal({
  isOpen,
  onClose,
  expenses,
}: ExportModalProps) {
  const today = new Date().toISOString().slice(0, 10);

  const [format, setFormat] = useState<ExportFormat>("csv");
  const [filename, setFilename] = useState(`expenses-${today}`);
  const [filters, setFilters] = useState<ExportFilters>({
    dateFrom: "",
    dateTo: "",
    categories: [],
  });
  const [showPreview, setShowPreview] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exported, setExported] = useState(false);

  const filtered = useMemo(
    () => applyExportFilters(expenses, filters),
    [expenses, filters]
  );
  const total = useMemo(
    () => filtered.reduce((s, e) => s + e.amount, 0),
    [filtered]
  );

  function setFilter<K extends keyof ExportFilters>(
    key: K,
    value: ExportFilters[K]
  ) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function toggleCategory(cat: Category) {
    setFilters((prev) => ({
      ...prev,
      categories: prev.categories.includes(cat)
        ? prev.categories.filter((c) => c !== cat)
        : [...prev.categories, cat],
    }));
  }

  function clearFilters() {
    setFilters({ dateFrom: "", dateTo: "", categories: [] });
  }

  const hasFilters =
    filters.dateFrom || filters.dateTo || filters.categories.length > 0;

  async function handleExport() {
    if (filtered.length === 0 || isExporting) return;
    setIsExporting(true);
    await new Promise((r) => setTimeout(r, 700));
    if (format === "csv") exportAsCSV(filtered, filename);
    else if (format === "json") exportAsJSON(filtered, filename);
    else exportAsPDF(filtered, filename);
    setIsExporting(false);
    setExported(true);
    setTimeout(() => {
      setExported(false);
      onClose();
    }, 1200);
  }

  function handleClose() {
    if (isExporting) return;
    onClose();
  }

  if (!isOpen) return null;

  const previewRows = filtered.slice(0, 6);
  const extraCount = filtered.length - previewRows.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Dialog */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Export Data</h2>
            <p className="text-sm text-gray-400 mt-0.5">
              {expenses.length} expense{expenses.length !== 1 ? "s" : ""}{" "}
              available
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors mt-0.5"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Format */}
          <section>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Export Format
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(Object.entries(FORMAT_META) as [ExportFormat, (typeof FORMAT_META)[ExportFormat]][]).map(
                ([f, meta]) => (
                  <button
                    key={f}
                    onClick={() => setFormat(f)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                      format === f
                        ? "border-violet-500 bg-violet-50 text-violet-700"
                        : "border-gray-100 text-gray-500 hover:border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    {meta.icon}
                    <span className="text-xs font-bold uppercase tracking-wider">
                      {meta.label}
                    </span>
                    <span className="text-[11px] text-center text-gray-400 leading-tight">
                      {meta.desc}
                    </span>
                  </button>
                )
              )}
            </div>
          </section>

          {/* Date range */}
          <section>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Date Range
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-gray-400 mb-1">From</p>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => setFilter("dateFrom", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent"
                />
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-1">To</p>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => setFilter("dateTo", e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent"
                />
              </div>
            </div>
          </section>

          {/* Categories */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-gray-700">
                Categories
                {filters.categories.length > 0 && (
                  <span className="ml-2 text-violet-600 font-normal">
                    {filters.categories.length} selected
                  </span>
                )}
              </label>
              {filters.categories.length > 0 && (
                <button
                  onClick={() => setFilter("categories", [])}
                  className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
                >
                  Select all
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = filters.categories.includes(cat);
                return (
                  <button
                    key={cat}
                    onClick={() => toggleCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      active
                        ? "bg-violet-600 text-white shadow-sm shadow-violet-200"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Filename */}
          <section>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filename
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                placeholder="filename"
                className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent"
              />
              <span className="text-sm text-gray-400 font-mono shrink-0">
                .{format}
              </span>
            </div>
          </section>

          {/* Preview */}
          <section>
            <button
              onClick={() => setShowPreview((p) => !p)}
              className="flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-violet-600 transition-colors mb-3 w-full"
            >
              {showPreview ? (
                <ChevronDown size={15} />
              ) : (
                <ChevronRight size={15} />
              )}
              Data Preview
              <span className="ml-auto text-gray-400 font-normal text-xs">
                {filtered.length} record{filtered.length !== 1 ? "s" : ""} ·
                ${total.toFixed(2)} total
              </span>
            </button>

            {showPreview && (
              <div>
                {filtered.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-sm text-gray-400 bg-gray-50 rounded-xl">
                    <span className="text-2xl mb-2">🔍</span>
                    No records match the selected filters
                    {hasFilters && (
                      <button
                        onClick={clearFilters}
                        className="mt-2 text-violet-500 hover:text-violet-700 text-xs transition-colors"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl border border-gray-100 overflow-hidden">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50 text-gray-400 text-xs uppercase tracking-wide">
                          <th className="text-left px-3 py-2.5 font-medium">
                            Date
                          </th>
                          <th className="text-left px-3 py-2.5 font-medium">
                            Category
                          </th>
                          <th className="text-right px-3 py-2.5 font-medium">
                            Amount
                          </th>
                          <th className="text-left px-3 py-2.5 font-medium">
                            Description
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {previewRows.map((e) => (
                          <tr key={e.id} className="hover:bg-gray-50/80">
                            <td className="px-3 py-2.5 text-gray-500 tabular-nums">
                              {e.date}
                            </td>
                            <td className="px-3 py-2.5">
                              <span className="px-2 py-0.5 bg-violet-50 text-violet-700 rounded-full text-xs font-medium">
                                {e.category}
                              </span>
                            </td>
                            <td className="px-3 py-2.5 text-right font-medium tabular-nums">
                              ${e.amount.toFixed(2)}
                            </td>
                            <td className="px-3 py-2.5 text-gray-500 truncate max-w-[180px]">
                              {e.description}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {extraCount > 0 && (
                      <div className="text-center py-2.5 text-xs text-gray-400 bg-gray-50 border-t border-gray-100">
                        +{extraCount} more record{extraCount !== 1 ? "s" : ""}{" "}
                        not shown
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/60 flex items-center justify-between gap-4">
          {/* Summary */}
          <div className="text-sm text-gray-500">
            Exporting{" "}
            <span className="font-semibold text-gray-800">
              {filtered.length}
            </span>{" "}
            record{filtered.length !== 1 ? "s" : ""}
            {total > 0 && (
              <>
                {" "}
                ·{" "}
                <span className="font-semibold text-gray-800">
                  ${total.toFixed(2)}
                </span>
              </>
            )}
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="ml-3 text-violet-500 hover:text-violet-700 transition-colors"
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleClose}
              disabled={isExporting}
              className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-200 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleExport}
              disabled={filtered.length === 0 || isExporting || exported}
              className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-medium transition-all shadow-sm ${
                exported
                  ? "bg-green-500 text-white shadow-green-200"
                  : "bg-violet-600 text-white hover:bg-violet-700 shadow-violet-200 disabled:opacity-50 disabled:cursor-not-allowed"
              }`}
            >
              {isExporting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Exporting…
                </>
              ) : exported ? (
                <>
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  Done!
                </>
              ) : (
                <>
                  <Download size={15} />
                  Export {filtered.length > 0 ? `${filtered.length} records` : ""}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
