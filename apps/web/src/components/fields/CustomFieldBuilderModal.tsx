import React, { useState, useEffect } from 'react';
import { ProjectField, FieldType, DropdownOption } from '@hisab/shared';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Badge } from '../ui/Badge';
import {
  Plus,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CustomFieldBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingField?: ProjectField | null;
  onSaveField: (field: ProjectField) => void;
  existingFieldsCount: number;
  defaultCurrencySymbol?: string;
}

const FIELD_TYPES: { value: FieldType; label: string; description: string }[] = [
  { value: 'text', label: 'Text (Single line)', description: 'Short string for names, vendors, locations' },
  { value: 'currency', label: 'Currency (Monetary amount)', description: 'Financial amounts formatted with currency symbol' },
  { value: 'date', label: 'Date', description: 'Calendar date picker (YYYY-MM-DD)' },
  { value: 'dropdown', label: 'Dropdown (Single select)', description: 'Choose from a predefined list of options' },
  { value: 'longtext', label: 'Long Text (Multiline)', description: 'Detailed notes, item specifications, remarks' },
  { value: 'number', label: 'Number / Quantity', description: 'Numeric values, counts, distances, hours' },
  { value: 'checkbox', label: 'Checkbox (Yes / No)', description: 'Boolean toggle for bill status, approval, flag' },
  { value: 'phone', label: 'Phone Number', description: 'Contact numbers for vendors, coordinators' },
  { value: 'email', label: 'Email Address', description: 'Email addresses with validation' },
];

export const CustomFieldBuilderModal: React.FC<CustomFieldBuilderModalProps> = ({
  isOpen,
  onClose,
  editingField,
  onSaveField,
  existingFieldsCount,
  defaultCurrencySymbol = '₹',
}) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<FieldType>('text');
  const [required, setRequired] = useState(false);
  const [description, setDescription] = useState('');
  const [currencySymbol, setCurrencySymbol] = useState(defaultCurrencySymbol);
  const [options, setOptions] = useState<DropdownOption[]>([
    { id: 'opt_1', label: 'UPI' },
    { id: 'opt_2', label: 'Cash' },
    { id: 'opt_3', label: 'Card' },
    { id: 'opt_4', label: 'Bank Transfer' },
  ]);
  const [newOptionLabel, setNewOptionLabel] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);

  useEffect(() => {
    if (editingField) {
      setName(editingField.name);
      setType(editingField.type);
      setRequired(editingField.required);
      setDescription(editingField.description || '');
      setCurrencySymbol(editingField.currencySymbol || defaultCurrencySymbol);
      if (editingField.options && editingField.options.length > 0) {
        setOptions(editingField.options);
      }
    } else {
      setName('');
      setType('text');
      setRequired(false);
      setDescription('');
      setCurrencySymbol(defaultCurrencySymbol);
      setOptions([
        { id: `opt_${Date.now()}_1`, label: 'UPI' },
        { id: `opt_${Date.now()}_2`, label: 'Cash' },
        { id: `opt_${Date.now()}_3`, label: 'Card' },
      ]);
    }
    setNameError(null);
  }, [editingField, isOpen, defaultCurrencySymbol]);

  const handleAddOption = () => {
    if (!newOptionLabel.trim()) return;
    const newOpt: DropdownOption = {
      id: `opt_${Date.now()}`,
      label: newOptionLabel.trim(),
    };
    setOptions([...options, newOpt]);
    setNewOptionLabel('');
  };

  const handleRemoveOption = (id: string) => {
    if (options.length <= 1) return;
    setOptions(options.filter((o) => o.id !== id));
  };

  const handleUpdateOptionLabel = (id: string, newLabel: string) => {
    setOptions(options.map((o) => (o.id === id ? { ...o, label: newLabel } : o)));
  };

  const handleSave = () => {
    if (!name.trim()) {
      setNameError('Field name is required');
      return;
    }

    const normalizedKey = name.trim().toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');

    const savedField: ProjectField = {
      id: editingField?.id || `fld_${Date.now()}`,
      name: name.trim(),
      key: editingField?.key || normalizedKey || `fld_${Date.now()}`,
      type,
      required,
      order: editingField ? editingField.order : existingFieldsCount,
      isVisible: editingField ? editingField.isVisible ?? true : true,
      description: description.trim() || undefined,
      currencySymbol: type === 'currency' ? currencySymbol : undefined,
      options: type === 'dropdown' ? options.filter((o) => o.label.trim()) : undefined,
      isPrimaryAmount: editingField?.isPrimaryAmount,
      isPrimaryTitle: editingField?.isPrimaryTitle,
    };

    onSaveField(savedField);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingField ? `Edit "${editingField.name}"` : 'Add Custom Field'}
      description="Create a dynamic column for your project table"
      maxWidth="md"
      footer={
        <div className="flex items-center justify-between w-full">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSave}>
            {editingField ? 'Save Changes' : 'Add Field'}
          </Button>
        </div>
      }
    >
      <div className="space-y-4 text-left">
        {/* Field Name */}
        <div>
          <Input
            label="Field Name"
            placeholder="e.g. Mechanic Name, Transport Vehicle, Vendor"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (e.target.value.trim()) setNameError(null);
            }}
            error={nameError || undefined}
            required
            autoFocus
          />
        </div>

        {/* Field Type */}
        <div>
          <Select
            label="Field Type"
            value={type}
            onChange={(e) => setType(e.target.value as FieldType)}
            options={FIELD_TYPES.map((ft) => ({ value: ft.value, label: ft.label }))}
            helperText={FIELD_TYPES.find((ft) => ft.value === type)?.description}
          />
        </div>

        {/* Currency Symbol (if currency) */}
        {type === 'currency' && (
          <div>
            <Input
              label="Currency Symbol"
              value={currencySymbol}
              onChange={(e) => setCurrencySymbol(e.target.value)}
              placeholder="₹, $, €..."
              helperText="Prefix symbol used in table and totals"
            />
          </div>
        )}

        {/* Dropdown Options Editor (if dropdown) */}
        {type === 'dropdown' && (
          <div className="space-y-2 p-3.5 rounded-xl bg-surface-subtle border border-border">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                Dropdown Options ({options.length})
              </label>
              <Badge variant="neutral" size="sm">Single Select</Badge>
            </div>

            <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
              {options.map((opt, idx) => (
                <div key={opt.id} className="flex items-center gap-2">
                  <span className="text-[10px] text-foreground-subtle w-4 text-right font-mono">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    value={opt.label}
                    onChange={(e) => handleUpdateOptionLabel(opt.id, e.target.value)}
                    className="flex-1 px-2.5 py-1.5 text-xs bg-surface text-foreground border border-border rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    placeholder="Option name"
                  />
                  {options.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(opt.id)}
                      className="p-1 hover:text-danger text-foreground-subtle rounded transition-colors"
                      title="Remove option"
                      aria-label="Remove option"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Add Option Input */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={newOptionLabel}
                onChange={(e) => setNewOptionLabel(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddOption();
                  }
                }}
                placeholder="+ Type new option (e.g. Bank Transfer)..."
                className="flex-1 px-2.5 py-1.5 text-xs bg-surface text-foreground border border-dashed border-border-strong rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={<Plus className="w-3 h-3" />}
                onClick={handleAddOption}
              >
                Add Option
              </Button>
            </div>
          </div>
        )}

        {/* Required Field Radio / Toggle */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-foreground-muted mb-2">
            Field Requirement
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRequired(false)}
              className={cn(
                'p-2.5 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between',
                !required
                  ? 'border-primary bg-primary-subtle text-primary font-semibold ring-1 ring-primary'
                  : 'border-border bg-surface text-foreground-muted hover:bg-surface-subtle'
              )}
            >
              <span>○ Optional</span>
              {!required && <span className="text-[10px] uppercase font-bold">Active</span>}
            </button>

            <button
              type="button"
              onClick={() => setRequired(true)}
              className={cn(
                'p-2.5 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between',
                required
                  ? 'border-primary bg-primary-subtle text-primary font-semibold ring-1 ring-primary'
                  : 'border-border bg-surface text-foreground-muted hover:bg-surface-subtle'
              )}
            >
              <span>● Required</span>
              {required && <span className="text-[10px] uppercase font-bold">Active</span>}
            </button>
          </div>
          <p className="text-[11px] text-foreground-muted mt-1.5">
            {required
              ? 'Users must fill out this field when recording an expense.'
              : 'Users can leave this field blank if not applicable.'}
          </p>
        </div>

        {/* Optional Description / Help text */}
        <div>
          <Input
            label="Help Tooltip (Optional)"
            placeholder="e.g. Enter vehicle registration or make/model"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            helperText="Provides a subtle hint to users when recording expenses"
          />
        </div>
      </div>
    </Modal>
  );
};
