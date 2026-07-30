import { type ReactElement, type ReactNode, useState } from "react";
import { Chevron } from "./chevron";
import { cx } from "./cx";
import {
  defaultComparisonColumns,
  defaultComparisonRows,
} from "./default-data";
import type { ComparisonCell, PricingComparisonTableProps } from "./types";

function renderCell(cell: ComparisonCell): ReactNode {
  if (typeof cell === "string") {
    return cell;
  }
  return (
    <>
      <span className={cell.muted ? "khp-cell-muted" : undefined}>
        {cell.value}
      </span>
      {cell.gain ? <span className="khp-gain">{cell.gain}</span> : null}
    </>
  );
}

export function PricingComparisonTable({
  columns = defaultComparisonColumns,
  rows = defaultComparisonRows,
  currentColumnKey,
  collapsible = true,
  defaultOpen = true,
  open,
  onToggle,
  className,
}: PricingComparisonTableProps): ReactElement {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = open !== undefined;
  const isOpen = collapsible ? (open ?? internalOpen) : true;

  function toggle(): void {
    const next = !isOpen;
    if (!isControlled) {
      setInternalOpen(next);
    }
    onToggle?.(next);
  }

  const table = (
    <div className="khp-table-wrap">
      <table className="khp-table">
        <thead>
          <tr>
            <th className="khp-th khp-th--feature">Feature</th>
            {columns.map((col) => {
              const isCurrent = col.key === currentColumnKey;
              return (
                <th
                  className={cx(
                    "khp-th",
                    (col.highlight || isCurrent) && "khp-th--highlight"
                  )}
                  key={col.key}
                >
                  {col.label}
                  {isCurrent ? (
                    <span className="khp-current-tag">Current plan</span>
                  ) : null}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <td className="khp-td khp-td--label">
                {row.label}
                {row.hint ? (
                  <span className="khp-hint" title={row.hint}>
                    &#9432;
                  </span>
                ) : null}
              </td>
              {columns.map((col) => (
                <td
                  className={cx(
                    "khp-td",
                    (col.highlight || col.key === currentColumnKey) &&
                      "khp-td--highlight"
                  )}
                  key={col.key}
                >
                  {renderCell(row.cells[col.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  if (!collapsible) {
    return <div className={cx("khp", "khp-compare", className)}>{table}</div>;
  }

  return (
    <div className={cx("khp", "khp-compare", className)}>
      <button
        aria-expanded={isOpen}
        className="khp-compare-toggle"
        onClick={toggle}
        type="button"
      >
        <span>{isOpen ? "Hide comparison" : "Compare all features"}</span>
        <Chevron open={isOpen} />
      </button>
      {isOpen ? table : null}
    </div>
  );
}
