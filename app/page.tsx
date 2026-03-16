"use client";

import { useState } from "react";
import Header from "./components/Header";
import SummaryCards from "./components/SummaryCards";
import SpendingChart from "./components/SpendingChart";
import ExpenseFiltersBar from "./components/ExpenseFilters";
import ExpenseList from "./components/ExpenseList";
import Modal from "./components/ui/Modal";
import ExpenseForm from "./components/ExpenseForm";
import CloudExportPanel from "./components/CloudExportPanel";
import { useExpenses } from "./hooks/useExpenses";
import { useFilters } from "./hooks/useFilters";

export default function Home() {
  const { expenses, isLoaded, addExpense, updateExpense, deleteExpense } =
    useExpenses();
  const { filters, filtered, setFilter, resetFilters, hasActiveFilters } =
    useFilters(expenses);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showExportPanel, setShowExportPanel] = useState(false);

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        onAdd={() => setShowAddModal(true)}
        onExport={() => setShowExportPanel(true)}
        expenseCount={expenses.length}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <SummaryCards expenses={expenses} />
        <SpendingChart expenses={expenses} />

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">
              Expenses
              {hasActiveFilters && (
                <span className="ml-2 text-sm text-gray-400 font-normal">
                  ({filtered.length} of {expenses.length})
                </span>
              )}
            </h2>
          </div>
          <div className="space-y-4">
            <ExpenseFiltersBar
              filters={filters}
              setFilter={setFilter}
              resetFilters={resetFilters}
              hasActiveFilters={hasActiveFilters}
              resultCount={filtered.length}
            />
            <ExpenseList
              expenses={filtered}
              onUpdate={updateExpense}
              onDelete={deleteExpense}
            />
          </div>
        </section>
      </main>

      <CloudExportPanel
        isOpen={showExportPanel}
        onClose={() => setShowExportPanel(false)}
        expenses={expenses}
      />

      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Expense"
      >
        <ExpenseForm
          onSubmit={(data) => {
            addExpense(data);
            setShowAddModal(false);
          }}
          onCancel={() => setShowAddModal(false)}
        />
      </Modal>
    </div>
  );
}
