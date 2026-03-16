"use client";

import { Plus, Download, Wallet } from "lucide-react";

interface HeaderProps {
  onAdd: () => void;
  onExport: () => void;
  expenseCount: number;
}

export default function Header({ onAdd, onExport, expenseCount }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-40 backdrop-blur-sm bg-white/95">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-violet-600 rounded-xl flex items-center justify-center">
            <Wallet size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 leading-none">ExpenseTracker</h1>
            <p className="text-xs text-gray-400 mt-0.5">
              {expenseCount} expense{expenseCount !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onExport}
            disabled={expenseCount === 0}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Download size={15} />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button
            onClick={onAdd}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 active:scale-[0.97] transition-all shadow-sm shadow-violet-200"
          >
            <Plus size={16} />
            <span>Add Expense</span>
          </button>
        </div>
      </div>
    </header>
  );
}
