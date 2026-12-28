/**
 * [INPUT]: none — pure string builder for the /calculator/sales CSV export
 * [OUTPUT]: export type SalesCsvRow, export function buildSalesProductivityCsv(title, rows): string
 * [POS]: src/lib 纯函数子层，为 SalesProductivityCalculator 提供 CSV 导出并让组件保持 <= 800 行预算
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

export type SalesCsvRow = [string, string | number];

export function buildSalesProductivityCsv(title: string, rows: SalesCsvRow[]): string {
  const escape = (value: string | number) => {
    const text = String(value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const all: SalesCsvRow[] = [["Report", title], ["Metric", "Value"], ...rows];
  return all.map((row) => row.map(escape).join(",")).join("\r\n");
}
