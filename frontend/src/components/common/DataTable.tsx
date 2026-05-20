import type { ReactNode } from "react";
import {
  card,
  mutedText,
  table,
  tableCell,
  tableHead,
  tableHeadCell,
  tableRow,
  tableWrap,
} from "../../theme/classes";

export interface Column<T> {
  key: keyof T | string;
  header: string;
  render?: (row: T) => ReactNode;
  /** Hide this column in mobile card layout (e.g. redundant with title). */
  hideOnMobile?: boolean;
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  rows,
  emptyMessage = "No rows",
  responsive = true,
}: {
  columns: Column<T>[];
  rows: T[];
  emptyMessage?: string;
  responsive?: boolean;
}) {
  if (rows.length === 0) {
    return <p className={mutedText}>{emptyMessage}</p>;
  }

  const mobileColumns = columns.filter((c) => !c.hideOnMobile);

  return (
    <>
      {responsive ? (
        <ul className="space-y-3 md:hidden" aria-label={emptyMessage}>
          {rows.map((row, idx) => (
            <li key={idx} className={`${card} p-4`}>
              <dl className="space-y-2 text-sm">
                {mobileColumns.map((c) => (
                  <div key={String(c.key)} className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <dt className="font-medium text-text-muted">{c.header}</dt>
                    <dd className="text-end text-text-main">
                      {c.render ? c.render(row) : String(row[c.key as keyof T] ?? "")}
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      ) : null}

      <div className={responsive ? "hidden md:block" : ""}>
        <div className={tableWrap}>
          <table className={table}>
            <thead className={tableHead}>
              <tr>
                {columns.map((c) => (
                  <th key={String(c.key)} className={tableHeadCell}>
                    {c.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row, idx) => (
                <tr key={idx} className={tableRow}>
                  {columns.map((c) => (
                    <td key={String(c.key)} className={tableCell}>
                      {c.render ? c.render(row) : String(row[c.key as keyof T] ?? "")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
