import { Expense, Category } from "../types/expense";

export type ExportFormat = "csv" | "json" | "pdf";

export interface ExportFilters {
  dateFrom: string;
  dateTo: string;
  categories: Category[];
}

export function applyExportFilters(
  expenses: Expense[],
  filters: ExportFilters
): Expense[] {
  return expenses
    .filter((e) => {
      if (filters.dateFrom && e.date < filters.dateFrom) return false;
      if (filters.dateTo && e.date > filters.dateTo) return false;
      if (filters.categories.length > 0 && !filters.categories.includes(e.category))
        return false;
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function exportAsCSV(expenses: Expense[], filename: string): void {
  const header = "Date,Category,Amount,Description\n";
  const rows = expenses
    .map(
      (e) =>
        `${e.date},${e.category},${e.amount.toFixed(2)},"${e.description.replace(/"/g, '""')}"`
    )
    .join("\n");
  triggerDownload(
    new Blob([header + rows], { type: "text/csv" }),
    `${filename}.csv`
  );
}

export function exportAsJSON(expenses: Expense[], filename: string): void {
  const data = expenses.map(({ date, category, amount, description }) => ({
    date,
    category,
    amount,
    description,
  }));
  triggerDownload(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    `${filename}.json`
  );
}

export function exportAsPDF(expenses: Expense[], filename: string): void {
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const rows = expenses
    .map(
      (e) => `
    <tr>
      <td>${e.date}</td>
      <td>${e.category}</td>
      <td class="num">$${e.amount.toFixed(2)}</td>
      <td>${escapeHtml(e.description)}</td>
    </tr>`
    )
    .join("");

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/>
<title>${escapeHtml(filename)}</title>
<style>
  body{font-family:system-ui,sans-serif;padding:32px;color:#111;font-size:13px}
  h1{font-size:20px;font-weight:700;margin:0 0 4px}
  .meta{color:#666;margin:0 0 24px}
  table{width:100%;border-collapse:collapse}
  th{background:#f4f4f8;text-align:left;padding:8px 12px;border-bottom:2px solid #ddd;font-size:11px;text-transform:uppercase;letter-spacing:.05em}
  td{padding:8px 12px;border-bottom:1px solid #eee}
  .num{text-align:right}
  tfoot td{font-weight:700;border-top:2px solid #333;background:#fafafa}
  @media print{body{padding:0}}
</style></head><body>
<h1>Expense Report</h1>
<p class="meta">Generated ${new Date().toLocaleDateString()} &nbsp;·&nbsp; ${expenses.length} records</p>
<table>
  <thead><tr><th>Date</th><th>Category</th><th class="num">Amount</th><th>Description</th></tr></thead>
  <tbody>${rows}</tbody>
  <tfoot><tr><td colspan="2">Total</td><td class="num">$${total.toFixed(2)}</td><td></td></tr></tfoot>
</table></body></html>`;

  const iframe = document.createElement("iframe");
  Object.assign(iframe.style, {
    position: "fixed",
    right: "0",
    bottom: "0",
    width: "0",
    height: "0",
    border: "0",
  });
  document.body.appendChild(iframe);
  const win = iframe.contentWindow!;
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => {
    win.print();
    document.body.removeChild(iframe);
  }, 400);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
