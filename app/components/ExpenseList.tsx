"use client";

import { useState } from "react";
import { Expense } from "../types/expense";
import { formatCurrency, formatDate } from "../lib/utils";
import Badge from "./ui/Badge";
import Modal from "./ui/Modal";
import ExpenseForm from "./ExpenseForm";
import { Pencil, Trash2, Receipt } from "lucide-react";

interface ExpenseListProps {
  expenses: Expense[];
  onUpdate: (id: string, data: Omit<Expense, "id" | "createdAt">) => void;
  onDelete: (id: string) => void;
}

export default function ExpenseList({ expenses, onUpdate, onDelete }: ExpenseListProps) {
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center py-16 text-center px-4">
        <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
          <Receipt size={28} className="text-gray-400" />
        </div>
        <p className="text-gray-600 font-medium mb-1">No expenses yet</p>
        <p className="text-gray-400 text-sm">Add your first expense to get started</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-50">
          {expenses.map((expense) => (
            <div
              key={expense.id}
              className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50/50 transition-colors group"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-medium text-gray-900 truncate text-sm">
                    {expense.description}
                  </p>
                  <Badge category={expense.category} size="sm" />
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{formatDate(expense.date)}</p>
              </div>

              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="font-semibold text-gray-900 text-sm">
                  {formatCurrency(expense.amount)}
                </span>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setEditingExpense(expense)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-violet-600 hover:bg-violet-50 transition-colors"
                    title="Edit"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => setDeletingId(expense.id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editingExpense}
        onClose={() => setEditingExpense(null)}
        title="Edit Expense"
      >
        {editingExpense && (
          <ExpenseForm
            initialData={editingExpense}
            onSubmit={(data) => {
              onUpdate(editingExpense.id, data);
              setEditingExpense(null);
            }}
            onCancel={() => setEditingExpense(null)}
          />
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        title="Delete Expense"
      >
        <p className="text-gray-600 mb-6">
          Are you sure you want to delete this expense? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setDeletingId(null)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (deletingId) onDelete(deletingId);
              setDeletingId(null);
            }}
            className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors"
          >
            Delete
          </button>
        </div>
      </Modal>
    </>
  );
}
