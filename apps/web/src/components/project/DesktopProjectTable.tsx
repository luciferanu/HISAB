import React from 'react';
import { ProjectField, ProjectRecord } from '@hisab/shared';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { formatCurrency } from '@/lib/utils';
import {
  Pencil,
  Trash2,
  Check,
  Minus,
  Inbox,
} from 'lucide-react';

export interface DesktopProjectTableProps {
  fields: ProjectField[];
  records: ProjectRecord[];
  currencySymbol?: string;
  totalExpense: number;
  onEditRecord: (record: ProjectRecord) => void;
  onDeleteRecord: (recordId: string) => void;
  onAddRecord: () => void;
  searchQuery?: string;
  onClearSearch?: () => void;
}

export const DesktopProjectTable: React.FC<DesktopProjectTableProps> = ({
  fields,
  records,
  currencySymbol = '₹',
  totalExpense,
  onEditRecord,
  onDeleteRecord,
  onAddRecord,
  searchQuery,
  onClearSearch,
}) => {
  // Only display visible and non-archived fields, ordered by order index
  const visibleFields = fields
    .filter((f) => !f.isArchived && f.isVisible !== false)
    .sort((a, b) => a.order - b.order);

  // Helper to format cell contents based on field type
  const renderCellContent = (field: ProjectField, rawValue: any) => {
    if (rawValue === undefined || rawValue === null || rawValue === '') {
      return <span className="text-foreground-subtle/50 select-none">—</span>;
    }

    switch (field.type) {
      case 'currency': {
        const num = parseFloat(rawValue);
        if (isNaN(num)) return <span>{String(rawValue)}</span>;
        return (
          <span className="font-mono tabular-nums font-semibold text-foreground">
            {formatCurrency(num, field.currencySymbol || currencySymbol)}
          </span>
        );
      }

      case 'date': {
        return <span className="text-foreground-muted whitespace-nowrap">{String(rawValue)}</span>;
      }

      case 'dropdown': {
        return (
          <Badge variant="neutral" size="sm" className="whitespace-nowrap font-medium">
            {String(rawValue)}
          </Badge>
        );
      }

      case 'checkbox': {
        const isChecked = rawValue === true || rawValue === 'true' || rawValue === 1;
        return isChecked ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-success bg-success-subtle px-1.5 py-0.5 rounded">
            <Check className="w-3 h-3" /> Yes
          </span>
        ) : (
          <span className="text-foreground-subtle inline-flex items-center">
            <Minus className="w-3 h-3" />
          </span>
        );
      }

      case 'number': {
        return <span className="font-mono tabular-nums text-foreground">{String(rawValue)}</span>;
      }

      case 'longtext': {
        return (
          <span
            className="text-foreground-muted truncate block max-w-xs"
            title={String(rawValue)}
          >
            {String(rawValue)}
          </span>
        );
      }

      case 'email':
      case 'phone':
      case 'text':
      default:
        return <span className="text-foreground">{String(rawValue)}</span>;
    }
  };

  if (records.length === 0) {
    return searchQuery ? (
      <EmptyState
        title="No matching records"
        description={`No expense records found matching "${searchQuery}".`}
        action={
          onClearSearch
            ? {
                label: 'Clear Search',
                onClick: onClearSearch,
                variant: 'outline',
              }
            : undefined
        }
        className="my-10 border border-border rounded-2xl bg-surface"
      />
    ) : (
      <EmptyState
        icon={<Inbox className="w-8 h-8" />}
        title="No records added yet"
        description="Start recording expenses in your customizable table."
        action={{
          label: '+ Add First Record',
          onClick: onAddRecord,
        }}
        className="my-10 border border-border rounded-2xl bg-surface"
      />
    );
  }

  return (
    <div className="w-full overflow-hidden border border-border rounded-2xl bg-surface shadow-card">
      <div className="overflow-x-auto max-h-[68vh] scrollbar-thin">
        <table className="w-full text-left border-collapse text-xs">
          {/* Sticky Table Header */}
          <thead className="sticky top-0 z-20 bg-surface-subtle/95 backdrop-blur border-b border-border text-[11px] font-semibold uppercase tracking-wider text-foreground-muted select-none">
            <tr>
              <th className="py-3 px-3.5 w-10 text-center text-foreground-subtle font-mono">
                #
              </th>
              {visibleFields.map((field) => (
                <th
                  key={field.id}
                  className={`py-3 px-4 font-semibold whitespace-nowrap ${
                    field.type === 'currency' || field.type === 'number'
                      ? 'text-right'
                      : 'text-left'
                  }`}
                >
                  <div className={`flex items-center gap-1.5 ${field.type === 'currency' || field.type === 'number' ? 'justify-end' : 'justify-start'}`}>
                    <span>{field.name}</span>
                    {field.isPrimaryAmount && (
                      <span className="w-1.5 h-1.5 rounded-full bg-primary" title="Primary amount column" />
                    )}
                  </div>
                </th>
              ))}
              <th className="py-3 px-3.5 w-24 text-right pr-4">Actions</th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-border/60">
            {records.map((record, recordIndex) => (
              <tr
                key={record.id}
                className="group hover:bg-surface-subtle/60 transition-colors duration-100"
              >
                {/* Row Number */}
                <td className="py-3.5 px-3.5 text-center font-mono text-[11px] text-foreground-subtle">
                  {recordIndex + 1}
                </td>

                {/* Dynamic Data Cells */}
                {visibleFields.map((field) => (
                  <td
                    key={field.id}
                    className={`py-3.5 px-4 max-w-sm ${
                      field.type === 'currency' || field.type === 'number'
                        ? 'text-right font-mono'
                        : 'text-left'
                    }`}
                  >
                    {renderCellContent(field, (record.data ?? record.values ?? {})[field.id])}
                  </td>
                ))}

                {/* Actions Cell */}
                <td className="py-3.5 px-3.5 text-right pr-4 whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => onEditRecord(record)}
                      className="p-1.5 rounded-lg text-foreground-muted hover:text-primary hover:bg-surface-subtle transition-colors"
                      title="Edit record"
                      aria-label="Edit record"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRecord(record.id)}
                      className="p-1.5 rounded-lg text-foreground-subtle hover:text-danger hover:bg-danger-subtle transition-colors"
                      title="Delete record"
                      aria-label="Delete record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>

          {/* Sticky / Fixed Summary Table Footer */}
          <tfoot className="sticky bottom-0 z-10 bg-surface-subtle border-t-2 border-border text-xs font-semibold text-foreground">
            <tr>
              <td className="py-3 px-3.5 text-center font-mono text-foreground-muted">
                Σ
              </td>
              <td colSpan={Math.max(1, visibleFields.length - 1)} className="py-3 px-4">
                <span className="text-foreground-muted font-medium">
                  Total for {records.length} {records.length === 1 ? 'record' : 'records'}
                </span>
              </td>
              <td className="py-3 px-4 text-right pr-4 font-mono text-sm sm:text-base font-bold text-foreground">
                {formatCurrency(totalExpense, currencySymbol)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};
