"use client";

import { Expense, CATEGORY_ICONS } from "../types/expense";
import {
  formatCurrency,
  getTotalSpending,
  getMonthlySpending,
  getTopCategory,
  getSpendingByCategory,
} from "../lib/utils";
import { TrendingUp, Calendar, Tag, Receipt } from "lucide-react";

interface SummaryCardsProps {
  expenses: Expense[];
}

export default function SummaryCards({ expenses }: SummaryCardsProps) {
  const total = getTotalSpending(expenses);
  const monthly = getMonthlySpending(expenses);
  const topCat = getTopCategory(expenses);
  const count = expenses.length;

  const cards = [
    {
      label: "Total Spending",
      value: formatCurrency(total),
      icon: <TrendingUp size={20} />,
      color: "from-violet-500 to-purple-600",
      textColor: "text-violet-600",
      bgColor: "bg-violet-50",
    },
    {
      label: "This Month",
      value: formatCurrency(monthly),
      icon: <Calendar size={20} />,
      color: "from-blue-500 to-indigo-600",
      textColor: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      label: "Top Category",
      value: topCat ? `${CATEGORY_ICONS[topCat]} ${topCat}` : "—",
      icon: <Tag size={20} />,
      color: "from-orange-400 to-rose-500",
      textColor: "text-orange-600",
      bgColor: "bg-orange-50",
    },
    {
      label: "Total Expenses",
      value: count.toString(),
      icon: <Receipt size={20} />,
      color: "from-emerald-400 to-teal-500",
      textColor: "text-emerald-600",
      bgColor: "bg-emerald-50",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div key={card.label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              {card.label}
            </span>
            <div className={`p-2 rounded-xl ${card.bgColor} ${card.textColor}`}>
              {card.icon}
            </div>
          </div>
          <p className={`text-2xl font-bold ${card.textColor}`}>{card.value}</p>
        </div>
      ))}
    </div>
  );
}
