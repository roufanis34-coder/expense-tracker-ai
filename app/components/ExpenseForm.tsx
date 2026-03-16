"use client";

import { useState, useEffect } from "react";
import { Expense, Category, CATEGORIES, CATEGORY_ICONS } from "../types/expense";

interface FormData {
  date: string;
  amount: string;
  category: Category;
  description: string;
}

interface ExpenseFormProps {
  initialData?: Expense;
  onSubmit: (data: Omit<Expense, "id" | "createdAt">) => void;
  onCancel: () => void;
}

const today = () => new Date().toISOString().slice(0, 10);

export default function ExpenseForm({ initialData, onSubmit, onCancel }: ExpenseFormProps) {
  const [form, setForm] = useState<FormData>({
    date: initialData?.date ?? today(),
    amount: initialData ? String(initialData.amount) : "",
    category: initialData?.category ?? "Food",
    description: initialData?.description ?? "",
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [submitting, setSubmitting] = useState(false);

  function validate(): boolean {
    const newErrors: Partial<FormData> = {};
    if (!form.date) newErrors.date = "Date is required";
    const amt = parseFloat(form.amount);
    if (!form.amount || isNaN(amt) || amt <= 0)
      newErrors.amount = "Enter a valid amount greater than 0";
    if (amt > 1_000_000)
      newErrors.amount = "Amount is too large";
    if (!form.description.trim())
      newErrors.description = "Description is required";
    if (form.description.trim().length > 200)
      newErrors.description = "Description must be under 200 characters";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    onSubmit({
      date: form.date,
      amount: parseFloat(parseFloat(form.amount).toFixed(2)),
      category: form.category,
      description: form.description.trim(),
    });
  }

  const inputClass = (field: keyof FormData) =>
    `w-full px-4 py-2.5 rounded-xl border text-sm transition-colors outline-none focus:ring-2 focus:ring-violet-500/30 ${
      errors[field]
        ? "border-red-400 bg-red-50"
        : "border-gray-200 bg-white hover:border-gray-300 focus:border-violet-400"
    }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Date */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Date</label>
        <input
          type="date"
          value={form.date}
          max={today()}
          onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
          className={inputClass("date")}
        />
        {errors.date && <p className="mt-1 text-xs text-red-500">{errors.date}</p>}
      </div>

      {/* Amount */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount (USD)</label>
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-sm">$</span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={form.amount}
            onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
            className={`${inputClass("amount")} pl-8`}
          />
        </div>
        {errors.amount && <p className="mt-1 text-xs text-red-500">{errors.amount}</p>}
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
        <div className="grid grid-cols-3 gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setForm((p) => ({ ...p, category: cat }))}
              className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 text-xs font-medium transition-all ${
                form.category === cat
                  ? "border-violet-500 bg-violet-50 text-violet-700"
                  : "border-gray-200 hover:border-gray-300 text-gray-600"
              }`}
            >
              <span className="text-xl">{CATEGORY_ICONS[cat]}</span>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
        <input
          type="text"
          placeholder="What was this expense for?"
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          className={inputClass("description")}
          maxLength={200}
        />
        <div className="flex justify-between mt-1">
          {errors.description
            ? <p className="text-xs text-red-500">{errors.description}</p>
            : <span />
          }
          <span className="text-xs text-gray-400">{form.description.length}/200</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 px-4 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 active:scale-[0.98] transition-all disabled:opacity-60"
        >
          {initialData ? "Save Changes" : "Add Expense"}
        </button>
      </div>
    </form>
  );
}
