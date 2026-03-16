"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Legend,
} from "recharts";
import { Expense } from "../types/expense";
import { getMonthlyTrend, getSpendingByCategory, formatCurrency } from "../lib/utils";
import { useState } from "react";

interface SpendingChartProps {
  expenses: Expense[];
}

function CustomTooltip({ active, payload, label }: any) {
  if (active && payload?.length) {
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-3 text-sm">
        <p className="font-semibold text-gray-700">{label}</p>
        <p className="text-violet-600 font-bold">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
}

export default function SpendingChart({ expenses }: SpendingChartProps) {
  const [view, setView] = useState<"trend" | "category">("trend");
  const trend = getMonthlyTrend(expenses);
  const byCategory = getSpendingByCategory(expenses);

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center justify-center h-64 text-gray-400 text-sm">
        Add expenses to see spending charts
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-semibold text-gray-900">Spending Overview</h3>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {(["trend", "category"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                view === v
                  ? "bg-white shadow-sm text-gray-900"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {v === "trend" ? "Monthly" : "By Category"}
            </button>
          ))}
        </div>
      </div>

      {view === "trend" ? (
        trend.length === 0 ? (
          <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
            No data available
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={trend} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f3f0ff" }} />
              <Bar dataKey="amount" radius={[6, 6, 0, 0]} fill="#7c3aed" />
            </BarChart>
          </ResponsiveContainer>
        )
      ) : (
        <div className="space-y-3">
          {byCategory.map(({ category, amount, color, percentage }) => (
            <div key={category} className="flex items-center gap-3">
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: color }}
              />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700 font-medium truncate">{category}</span>
                  <span className="text-gray-500 ml-2 flex-shrink-0">{formatCurrency(amount)}</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%`, backgroundColor: color }}
                  />
                </div>
              </div>
              <span className="text-xs text-gray-400 w-10 text-right flex-shrink-0">
                {percentage.toFixed(0)}%
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
