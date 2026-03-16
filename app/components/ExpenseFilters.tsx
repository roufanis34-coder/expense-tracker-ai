"use client";

import { ExpenseFilters, CATEGORIES, Category } from "../types/expense";
import { Search, X, Filter } from "lucide-react";

interface ExpenseFiltersProps {
  filters: ExpenseFilters;
  setFilter: <K extends keyof ExpenseFilters>(key: K, value: ExpenseFilters[K]) => void;
  resetFilters: () => void;
  hasActiveFilters: boolean;
  resultCount: number;
}

export default function ExpenseFiltersBar({
  filters,
  setFilter,
  resetFilters,
  hasActiveFilters,
  resultCount,
}: ExpenseFiltersProps) {
  const inputClass =
    "px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white hover:border-gray-300 focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20 outline-none transition-colors w-full";

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-3">
      <div className="flex items-center gap-2">
        <Filter size={16} className="text-gray-400" />
        <span className="text-sm font-medium text-gray-700">Filter Expenses</span>
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="ml-auto flex items-center gap-1 text-xs text-violet-600 hover:text-violet-700 font-medium"
          >
            <X size={12} /> Clear filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search expenses..."
            value={filters.search}
            onChange={(e) => setFilter("search", e.target.value)}
            className={`${inputClass} pl-8`}
          />
        </div>

        {/* Category */}
        <select
          value={filters.category}
          onChange={(e) => setFilter("category", e.target.value as Category | "All")}
          className={inputClass}
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        {/* Date From */}
        <input
          type="date"
          value={filters.dateFrom}
          onChange={(e) => setFilter("dateFrom", e.target.value)}
          className={inputClass}
          placeholder="From"
        />

        {/* Date To */}
        <input
          type="date"
          value={filters.dateTo}
          onChange={(e) => setFilter("dateTo", e.target.value)}
          className={inputClass}
          placeholder="To"
        />
      </div>

      {hasActiveFilters && (
        <p className="text-xs text-gray-500">
          Showing <span className="font-semibold text-gray-700">{resultCount}</span> result{resultCount !== 1 ? "s" : ""}
        </p>
      )}
    </div>
  );
}
