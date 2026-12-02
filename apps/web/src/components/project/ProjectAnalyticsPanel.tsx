import React, { useMemo, useState } from 'react';
import { ProjectField, ProjectRecord } from '@hisab/shared';
import { Card } from '../ui/Card';
import { Select } from '../ui/Select';
import { formatCurrency } from '@/lib/utils';
import { BarChart3, TrendingUp, Receipt, Calculator } from 'lucide-react';

export interface ProjectAnalyticsPanelProps {
  fields: ProjectField[];
  records: ProjectRecord[];
  currencySymbol?: string;
}

export const ProjectAnalyticsPanel: React.FC<ProjectAnalyticsPanelProps> = ({
  fields,
  records,
  currencySymbol = '₹',
}) => {
  const activeFields = useMemo(
    () => fields.filter((f) => !f.isArchived),
    [fields]
  );

  const amountField = useMemo(
    () =>
      activeFields.find((f) => f.isPrimaryAmount) ||
      activeFields.find((f) => f.type === 'currency'),
    [activeFields]
  );

  const titleField = useMemo(
    () =>
      activeFields.find((f) => f.isPrimaryTitle) ||
      activeFields.find((f) => f.type === 'text'),
    [activeFields]
  );

  const groupableFields = useMemo(
    () => activeFields.filter((f) => f.type === 'dropdown'),
    [activeFields]
  );

  const [groupByFieldId, setGroupByFieldId] = useState<string>(
    groupableFields[0]?.id || ''
  );

  const effectiveGroupField =
    groupableFields.find((f) => f.id === groupByFieldId) || groupableFields[0];

  const stats = useMemo(() => {
    let total = 0;
    let maxAmount = 0;
    let maxTitle = '—';

    for (const rec of records) {
      const data = rec.data ?? rec.values ?? {};
      const amt = amountField ? parseFloat(data[amountField.id] || 0) : 0;
      const validAmt = isNaN(amt) ? 0 : amt;
      total += validAmt;
      if (validAmt > maxAmount) {
        maxAmount = validAmt;
        maxTitle = titleField ? String(data[titleField.id] || 'Untitled') : 'Expense';
      }
    }

    const average = records.length > 0 ? total / records.length : 0;
    return { total, average, maxAmount, maxTitle };
  }, [records, amountField, titleField]);

  const breakdown = useMemo(() => {
    if (!effectiveGroupField || !amountField) return [];
    const map = new Map<string, { total: number; count: number }>();

    for (const rec of records) {
      const data = rec.data ?? rec.values ?? {};
      const key = String(data[effectiveGroupField.id] || 'Uncategorized');
      const amt = parseFloat(data[amountField.id] || 0);
      const validAmt = isNaN(amt) ? 0 : amt;
      const existing = map.get(key) || { total: 0, count: 0 };
      map.set(key, {
        total: existing.total + validAmt,
        count: existing.count + 1,
      });
    }

    return Array.from(map.entries())
      .map(([label, item]) => ({
        label,
        total: item.total,
        count: item.count,
        percent: stats.total > 0 ? Math.round((item.total / stats.total) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total);
  }, [records, effectiveGroupField, amountField, stats.total]);

  const sym = amountField?.currencySymbol || currencySymbol;

  return (
    <div className="space-y-4 animate-in fade-in">
      {/* 4 Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-4 border-border/80 bg-surface shadow-subtle">
          <div className="flex items-center justify-between text-foreground-muted mb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Total Spend</span>
            <BarChart3 className="w-4 h-4 text-primary" />
          </div>
          <p className="text-lg sm:text-xl font-bold font-mono tabular-nums text-foreground">
            {formatCurrency(stats.total, sym)}
          </p>
        </Card>

        <Card className="p-4 border-border/80 bg-surface shadow-subtle">
          <div className="flex items-center justify-between text-foreground-muted mb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Records</span>
            <Receipt className="w-4 h-4 text-info" />
          </div>
          <p className="text-lg sm:text-xl font-bold font-mono tabular-nums text-foreground">
            {records.length}
          </p>
        </Card>

        <Card className="p-4 border-border/80 bg-surface shadow-subtle">
          <div className="flex items-center justify-between text-foreground-muted mb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Average</span>
            <Calculator className="w-4 h-4 text-success" />
          </div>
          <p className="text-lg sm:text-xl font-bold font-mono tabular-nums text-foreground">
            {formatCurrency(Math.round(stats.average), sym)}
          </p>
        </Card>

        <Card className="p-4 border-border/80 bg-surface shadow-subtle">
          <div className="flex items-center justify-between text-foreground-muted mb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Highest</span>
            <TrendingUp className="w-4 h-4 text-warning" />
          </div>
          <p className="text-lg sm:text-xl font-bold font-mono tabular-nums text-foreground">
            {formatCurrency(stats.maxAmount, sym)}
          </p>
          <p className="text-[11px] text-foreground-muted truncate mt-0.5">{stats.maxTitle}</p>
        </Card>
      </div>

      {/* Category / Dropdown Breakdown */}
      {effectiveGroupField && breakdown.length > 0 && (
        <Card className="p-4 sm:p-5 border-border/80 bg-surface shadow-subtle space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-foreground">
                Spending Breakdown by {effectiveGroupField.name}
              </h3>
              <p className="text-xs text-foreground-muted">
                Aggregated across {records.length} matching records
              </p>
            </div>

            {groupableFields.length > 1 && (
              <div className="w-48">
                <Select
                  value={effectiveGroupField.id}
                  onChange={(e) => setGroupByFieldId(e.target.value)}
                  options={groupableFields.map((f) => ({
                    value: f.id,
                    label: `Group by: ${f.name}`,
                  }))}
                  className="min-h-[34px] text-xs py-1"
                />
              </div>
            )}
          </div>

          <div className="space-y-3">
            {breakdown.map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">{item.label}</span>
                    <span className="text-[11px] text-foreground-muted">
                      ({item.count} {item.count === 1 ? 'item' : 'items'})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono tabular-nums font-bold text-foreground">
                      {formatCurrency(item.total, sym)}
                    </span>
                    <span className="text-[11px] font-mono text-foreground-muted w-9 text-right">
                      {item.percent}%
                    </span>
                  </div>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-subtle overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${Math.max(item.percent, 2)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};
