import React, { useState } from 'react';
import { ProjectField, ProjectRecord } from '@hisab/shared';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { formatCurrency } from '@/lib/utils';
import {
  Pencil,
  Trash2,
  Calendar,
  ChevronDown,
  ChevronUp,
  Inbox,
  User,
  CreditCard,
} from 'lucide-react';

export interface MobileRecordCardsProps {
  fields: ProjectField[];
  records: ProjectRecord[];
  currencySymbol?: string;
  onEditRecord: (record: ProjectRecord) => void;
  onDeleteRecord: (recordId: string) => void;
  onAddRecord: () => void;
  searchQuery?: string;
  onClearSearch?: () => void;
}

export const MobileRecordCards: React.FC<MobileRecordCardsProps> = ({
  fields,
  records,
  currencySymbol = '₹',
  onEditRecord,
  onDeleteRecord,
  onAddRecord,
  searchQuery,
  onClearSearch,
}) => {
  const [expandedRecordIds, setExpandedRecordIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedRecordIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Identify key fields
  const amountField = fields.find((f) => f.isPrimaryAmount && !f.isArchived) || fields.find((f) => f.type === 'currency');
  const titleField = fields.find((f) => f.isPrimaryTitle && !f.isArchived) || fields.find((f) => f.type === 'text');
  const dateField = fields.find((f) => f.type === 'date' && !f.isArchived);
  const categoryField = fields.find((f) => f.key === 'category' && !f.isArchived);
  const methodField = fields.find((f) => f.key === 'payment_method' && !f.isArchived);
  const paidByField = fields.find((f) => f.key === 'paid_by' && !f.isArchived);

  // Remaining custom fields for expandable view
  const excludedFieldIds = new Set([
    amountField?.id,
    titleField?.id,
    dateField?.id,
    categoryField?.id,
  ].filter(Boolean));

  const extraFields = fields.filter((f) => !f.isArchived && f.isVisible !== false && !excludedFieldIds.has(f.id));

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
        className="my-6 border border-border rounded-xl bg-surface p-6"
      />
    ) : (
      <EmptyState
        icon={<Inbox className="w-8 h-8" />}
        title="No expenses recorded"
        description="Add your first record using the button below."
        action={{
          label: '+ Add Record',
          onClick: onAddRecord,
        }}
        className="my-6 border border-border rounded-xl bg-surface p-6"
      />
    );
  }

  return (
    <div className="space-y-3 pb-8">
      {records.map((record) => {
        const recData = record.data ?? record.values ?? {};
        const title = titleField ? recData[titleField.id] : 'Expense Item';
        const rawAmount = amountField ? recData[amountField.id] : 0;
        const amountNum = parseFloat(rawAmount || 0);
        const dateVal = dateField ? recData[dateField.id] : undefined;
        const categoryVal = categoryField ? recData[categoryField.id] : undefined;
        const methodVal = methodField ? recData[methodField.id] : undefined;
        const paidByVal = paidByField ? recData[paidByField.id] : undefined;
        const isExpanded = !!expandedRecordIds[record.id];

        return (
          <Card
            key={record.id}
            className="p-4 border-border/80 bg-surface shadow-subtle flex flex-col justify-between gap-3 text-left"
          >
            {/* Top Row: Title & Amount */}
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1 overflow-hidden">
                <h3 className="text-sm font-bold text-foreground truncate">
                  {title || 'Untitled Expense'}
                </h3>
                {categoryVal && (
                  <Badge variant="neutral" size="sm" className="font-medium text-[10px]">
                    {categoryVal}
                  </Badge>
                )}
              </div>

              <div className="text-right shrink-0">
                <p className="font-mono tabular-nums text-lg font-bold text-foreground">
                  {formatCurrency(amountNum, amountField?.currencySymbol || currencySymbol)}
                </p>
              </div>
            </div>

            {/* Quick Metadata Row */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-foreground-muted pt-1 border-t border-border/60">
              {dateVal && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-foreground-subtle" />
                  <span>{dateVal}</span>
                </span>
              )}

              {methodVal && (
                <span className="flex items-center gap-1 font-medium text-foreground">
                  <CreditCard className="w-3.5 h-3.5 text-foreground-subtle" />
                  <span>{methodVal}</span>
                </span>
              )}

              {paidByVal && (
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-foreground-subtle" />
                  <span>Paid by {paidByVal}</span>
                </span>
              )}
            </div>

            {/* Expandable Custom Fields Section */}
            {extraFields.length > 0 && (
              <div>
                {isExpanded && (
                  <div className="p-3 my-2 rounded-xl bg-surface-subtle border border-border/80 space-y-2 text-xs animate-in fade-in">
                    {extraFields.map((field) => {
                      const val = recData[field.id];
                      if (val === undefined || val === null || val === '') return null;
                      return (
                        <div key={field.id} className="flex justify-between items-start gap-2">
                          <span className="text-foreground-muted font-medium text-[11px]">
                            {field.name}:
                          </span>
                          <span className="text-foreground text-right font-medium text-[11px] max-w-[200px] break-words">
                            {field.type === 'currency'
                              ? formatCurrency(parseFloat(val) || 0, field.currencySymbol || currencySymbol)
                              : String(val)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => toggleExpand(record.id)}
                  className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-1 transition-all pt-1"
                >
                  <span>{isExpanded ? 'Hide details' : `View all ${extraFields.length} details`}</span>
                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
            )}

            {/* Bottom Actions Row */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/60">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Pencil className="w-3 h-3" />}
                onClick={() => onEditRecord(record)}
                className="h-8 text-xs px-2.5"
              >
                Edit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Trash2 className="w-3 h-3" />}
                onClick={() => onDeleteRecord(record.id)}
                className="h-8 text-xs px-2.5 text-danger hover:bg-danger-subtle"
              >
                Delete
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
};
