import React from 'react';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';
import { Sparkles, Plus, Check } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export const AuthShowcase: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Visual Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-subtle text-primary text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>PROJECTS + DYNAMIC FIELDS + RECORDS</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          Customizable for every real-world expense.
        </h2>
        <p className="text-xs sm:text-sm text-foreground-muted leading-relaxed">
          Not just another rigid accounting tool. Create your own columns for committee events,
          vacations, household budgets, or college expenses.
        </p>
      </div>

      {/* Durga Puja 2026 Featured Showcase Card */}
      <Card className="p-4 sm:p-5 border-border/80 shadow-card bg-surface/90 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🪔</span>
            <div>
              <h3 className="font-semibold text-sm sm:text-base text-foreground">
                Durga Puja 2026
              </h3>
              <p className="text-xs text-foreground-muted">10 Oct – 15 Oct • 38 records</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[11px] uppercase font-semibold text-foreground-muted tracking-wider">
              Total Budget
            </p>
            <p className="text-lg sm:text-xl font-bold font-mono tabular-nums text-foreground">
              {formatCurrency(148520)}
            </p>
          </div>
        </div>

        {/* Dynamic Fields Pill Bar */}
        <div className="space-y-1.5 pt-2 border-t border-border">
          <div className="flex items-center justify-between text-[11px] text-foreground-muted font-semibold uppercase tracking-wider">
            <span>Dynamic Project Columns</span>
            <span className="text-primary flex items-center gap-1">
              <Plus className="w-3 h-3" /> Custom Fields
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {['Expense', 'Amount', 'Date', 'Vendor', 'Bill #', 'Paid By', 'Payment Method', 'Notes'].map(
              (f, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded-md bg-surface-subtle text-foreground border border-border text-[11px] font-medium"
                >
                  {f}
                </span>
              )
            )}
            <span className="px-2 py-0.5 rounded-md bg-primary-subtle text-primary border border-primary/20 text-[11px] font-semibold flex items-center gap-1">
              <Check className="w-3 h-3" /> Transport Vehicle
            </span>
          </div>
        </div>

        {/* Realistic Record Row Mockup */}
        <div className="p-3 rounded-xl bg-surface-subtle/80 border border-border space-y-2">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-foreground">Decoration Materials</p>
              <p className="text-[11px] text-foreground-muted">Vendor: XYZ Florists • Bill #102</p>
            </div>
            <span className="text-sm font-bold font-mono tabular-nums text-foreground">
              ₹8,500
            </span>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-border/60 text-[11px] text-foreground-muted">
            <span>10 Oct 2026</span>
            <div className="flex items-center gap-1.5">
              <Badge variant="primary" size="sm">UPI</Badge>
              <span className="text-foreground-subtle">•</span>
              <span>Paid by Rahul</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Secondary Project Mini Previews */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3.5 rounded-xl border border-border bg-surface flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">✈️</span>
            <div>
              <p className="text-xs font-semibold text-foreground">Goa Road Trip</p>
              <p className="text-[11px] text-foreground-muted">17 records</p>
            </div>
          </div>
          <span className="text-sm font-bold font-mono tabular-nums text-foreground">
            ₹42,500
          </span>
        </div>

        <div className="p-3.5 rounded-xl border border-border bg-surface flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">🏠</span>
            <div>
              <p className="text-xs font-semibold text-foreground">Household Expenses</p>
              <p className="text-[11px] text-foreground-muted">24 records</p>
            </div>
          </div>
          <span className="text-sm font-bold font-mono tabular-nums text-foreground">
            ₹18,230
          </span>
        </div>
      </div>
    </div>
  );
};
