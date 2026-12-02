import React, { useState, useEffect } from 'react';
import { ProjectField, RecordFilter, FilterOperator } from '@hisab/shared';
import { Button } from '../ui/Button';
import { Select } from '../ui/Select';
import { Input } from '../ui/Input';
import { formatCurrency } from '@/lib/utils';
import { Filter, Plus, X } from 'lucide-react';

export interface RecordFilterBarProps {
  fields: ProjectField[];
  filters: RecordFilter[];
  onAddFilter: (filter: RecordFilter) => void;
  onRemoveFilter: (index: number) => void;
  onClearFilters: () => void;
  totalCount: number;
  filteredCount: number;
  filteredTotal: number;
  currencySymbol?: string;
  hasSearchQuery: boolean;
}

function getOperatorsForField(field?: ProjectField): { value: FilterOperator; label: string }[] {
  if (!field) return [{ value: 'contains', label: 'Contains' }];
  switch (field.type) {
    case 'dropdown':
      return [
        { value: 'equals', label: 'Is' },
        { value: 'not_equals', label: 'Is not' },
      ];
    case 'currency':
    case 'number':
      return [
        { value: 'greater_than', label: 'At least (≥)' },
        { value: 'less_than', label: 'At most (≤)' },
        { value: 'between', label: 'Between' },
        { value: 'equals', label: 'Equals' },
      ];
    case 'date':
      return [
        { value: 'between', label: 'Date range' },
        { value: 'equals', label: 'Exact date' },
      ];
    case 'checkbox':
      return [{ value: 'equals', label: 'Is' }];
    default:
      return [
        { value: 'contains', label: 'Contains' },
        { value: 'equals', label: 'Equals' },
        { value: 'is_not_empty', label: 'Is not empty' },
        { value: 'is_empty', label: 'Is empty' },
      ];
  }
}

function formatOperatorLabel(op: FilterOperator): string {
  switch (op) {
    case 'equals':
      return '=';
    case 'not_equals':
      return '≠';
    case 'contains':
      return 'contains';
    case 'greater_than':
      return '≥';
    case 'less_than':
      return '≤';
    case 'between':
      return 'between';
    case 'is_empty':
      return 'is empty';
    case 'is_not_empty':
      return 'is filled';
    default:
      return op;
  }
}

export const RecordFilterBar: React.FC<RecordFilterBarProps> = ({
  fields,
  filters,
  onAddFilter,
  onRemoveFilter,
  onClearFilters,
  totalCount,
  filteredCount,
  filteredTotal,
  currencySymbol = '₹',
  hasSearchQuery,
}) => {
  const activeFields = fields
    .filter((f) => !f.isArchived)
    .sort((a, b) => a.order - b.order);

  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [selectedFieldId, setSelectedFieldId] = useState<string>(activeFields[0]?.id || '');
  const selectedField = activeFields.find((f) => f.id === selectedFieldId) || activeFields[0];

  const [operator, setOperator] = useState<FilterOperator>('contains');
  const [value, setValue] = useState<string>('');
  const [secondaryValue, setSecondaryValue] = useState<string>('');

  useEffect(() => {
    if (selectedField) {
      const ops = getOperatorsForField(selectedField);
      setOperator(ops[0].value);
      if (selectedField.type === 'dropdown' && selectedField.options?.length) {
        setValue(selectedField.options[0].label);
      } else if (selectedField.type === 'checkbox') {
        setValue('true');
      } else {
        setValue('');
      }
      setSecondaryValue('');
    }
  }, [selectedFieldId]);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedField) return;
    if (operator !== 'is_empty' && operator !== 'is_not_empty') {
      if (operator === 'between') {
        if (!value && !secondaryValue) return;
      } else if (!value) {
        return;
      }
    }

    onAddFilter({
      fieldId: selectedField.id,
      operator,
      value: selectedField.type === 'checkbox' ? value === 'true' : value,
      secondaryValue: operator === 'between' ? secondaryValue : undefined,
    });
    setIsBuilderOpen(false);
    setValue('');
    setSecondaryValue('');
  };

  const needsValueInput = operator !== 'is_empty' && operator !== 'is_not_empty';

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Left: Active filter chips + Add Filter button */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={isBuilderOpen ? 'subtle' : 'outline'}
            size="sm"
            leftIcon={<Filter className="w-3.5 h-3.5" />}
            onClick={() => setIsBuilderOpen(!isBuilderOpen)}
            className="h-8 text-xs"
          >
            Add Filter
          </Button>

          {filters.map((filter, idx) => {
            const field = fields.find((f) => f.id === filter.fieldId);
            const fieldName = field?.name || 'Field';
            let valDisplay = String(filter.value ?? '');
            if (field?.type === 'checkbox') {
              valDisplay = filter.value ? 'Yes' : 'No';
            } else if (filter.operator === 'between') {
              valDisplay = `${filter.value || '…'} – ${filter.secondaryValue || '…'}`;
            } else if (filter.operator === 'is_empty' || filter.operator === 'is_not_empty') {
              valDisplay = '';
            }

            return (
              <span
                key={`${filter.fieldId}-${idx}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary-subtle/60 text-primary border border-primary/20 text-xs font-medium"
              >
                <span className="font-semibold">{fieldName}</span>
                <span className="text-primary/80">{formatOperatorLabel(filter.operator)}</span>
                {valDisplay && <span className="font-semibold">{valDisplay}</span>}
                <button
                  type="button"
                  onClick={() => onRemoveFilter(idx)}
                  className="ml-0.5 p-0.5 rounded hover:bg-primary/20 transition-colors"
                  aria-label="Remove filter"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}

          {filters.length > 0 && (
            <button
              type="button"
              onClick={onClearFilters}
              className="text-xs font-medium text-foreground-muted hover:text-danger transition-colors px-1.5"
            >
              Clear all
            </button>
          )}
        </div>

        {/* Right: Filtered result count & sum */}
        {(filters.length > 0 || hasSearchQuery) && (
          <div className="text-xs text-foreground-muted flex items-center gap-2">
            <span>
              Showing <strong className="text-foreground">{filteredCount}</strong> of {totalCount} records
            </span>
            <span>•</span>
            <span>
              Filtered total:{' '}
              <strong className="font-mono tabular-nums text-foreground">
                {formatCurrency(filteredTotal, currencySymbol)}
              </strong>
            </span>
          </div>
        )}
      </div>

      {/* Inline Filter Builder */}
      {isBuilderOpen && selectedField && (
        <form
          onSubmit={handleApply}
          className="p-3.5 rounded-2xl bg-surface border border-primary/30 shadow-subtle flex flex-wrap items-end gap-3 animate-in fade-in"
        >
          <div className="w-full sm:w-44">
            <Select
              label="Column"
              value={selectedField.id}
              onChange={(e) => setSelectedFieldId(e.target.value)}
              options={activeFields.map((f) => ({ value: f.id, label: f.name }))}
              className="min-h-[36px] text-xs py-1"
            />
          </div>

          <div className="w-full sm:w-40">
            <Select
              label="Condition"
              value={operator}
              onChange={(e) => setOperator(e.target.value as FilterOperator)}
              options={getOperatorsForField(selectedField)}
              className="min-h-[36px] text-xs py-1"
            />
          </div>

          {needsValueInput && (
            <>
              {selectedField.type === 'dropdown' ? (
                <div className="w-full sm:w-48">
                  <Select
                    label="Value"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    options={(selectedField.options || []).map((opt) => ({
                      value: opt.label,
                      label: opt.label,
                    }))}
                    className="min-h-[36px] text-xs py-1"
                  />
                </div>
              ) : selectedField.type === 'checkbox' ? (
                <div className="w-full sm:w-36">
                  <Select
                    label="Value"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    options={[
                      { value: 'true', label: 'Yes (Checked)' },
                      { value: 'false', label: 'No (Unchecked)' },
                    ]}
                    className="min-h-[36px] text-xs py-1"
                  />
                </div>
              ) : operator === 'between' ? (
                <div className="flex items-end gap-2 w-full sm:w-auto">
                  <div className="w-36">
                    <Input
                      label={selectedField.type === 'date' ? 'From Date' : 'Min'}
                      type={selectedField.type === 'date' ? 'date' : 'number'}
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                      className="min-h-[36px] text-xs py-1"
                    />
                  </div>
                  <div className="w-36">
                    <Input
                      label={selectedField.type === 'date' ? 'To Date' : 'Max'}
                      type={selectedField.type === 'date' ? 'date' : 'number'}
                      value={secondaryValue}
                      onChange={(e) => setSecondaryValue(e.target.value)}
                      className="min-h-[36px] text-xs py-1"
                    />
                  </div>
                </div>
              ) : (
                <div className="w-full sm:w-48">
                  <Input
                    label="Value"
                    type={
                      selectedField.type === 'date'
                        ? 'date'
                        : selectedField.type === 'currency' || selectedField.type === 'number'
                        ? 'number'
                        : 'text'
                    }
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder={`Filter ${selectedField.name.toLowerCase()}...`}
                    className="min-h-[36px] text-xs py-1"
                  />
                </div>
              )}
            </>
          )}

          <div className="flex items-center gap-2 ml-auto">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsBuilderOpen(false)}
              className="h-9 text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              className="h-9 text-xs"
            >
              Apply
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};
