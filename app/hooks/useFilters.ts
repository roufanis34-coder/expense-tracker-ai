"use client";

import { useState, useMemo } from "react";
import { Expense, ExpenseFilters, Category } from "../types/expense";

const defaultFilters: ExpenseFilters = {
  search: "",
  category: "All",
  dateFrom: "",
  dateTo: "",
};

export function useFilters(expenses: Expense[]) {
  const [filters, setFilters] = useState<ExpenseFilters>(defaultFilters);

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      if (
        filters.search &&
        !e.description.toLowerCase().includes(filters.search.toLowerCase()) &&
        !e.category.toLowerCase().includes(filters.search.toLowerCase())
      ) {
        return false;
      }
      if (filters.category !== "All" && e.category !== filters.category) {
        return false;
      }
      if (filters.dateFrom && e.date < filters.dateFrom) return false;
      if (filters.dateTo && e.date > filters.dateTo) return false;
      return true;
    });
  }, [expenses, filters]);

  const setFilter = <K extends keyof ExpenseFilters>(
    key: K,
    value: ExpenseFilters[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => setFilters(defaultFilters);

  const hasActiveFilters =
    filters.search !== "" ||
    filters.category !== "All" ||
    filters.dateFrom !== "" ||
    filters.dateTo !== "";

  return { filters, filtered, setFilter, resetFilters, hasActiveFilters };
}
