import React, { useState, useEffect } from 'react';
import { ProjectField, ProjectRecord } from '@hisab/shared';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Plus, Check } from 'lucide-react';

export interface RecordFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  fields: ProjectField[];
  currencySymbol?: string;
  editingRecord?: ProjectRecord | null;
  onSaveRecord: (data: Record<string, any>, keepOpen?: boolean) => void;
}

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const RecordFormModal: React.FC<RecordFormModalProps> = ({
  isOpen,
  onClose,
  fields,
  currencySymbol = '₹',
  editingRecord,
  onSaveRecord,
}) => {
  const activeFields = fields
    .filter((f) => !f.isArchived)
    .sort((a, b) => a.order - b.order);

  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const buildInitialValues = (): Record<string, any> => {
    if (editingRecord) {
      return { ...(editingRecord.data ?? editingRecord.values ?? {}) };
    }
    const defaults: Record<string, any> = {};
    for (const field of activeFields) {
      if (field.defaultValue !== undefined) {
        defaults[field.id] = field.defaultValue;
      } else if (field.type === 'date') {
        defaults[field.id] = getTodayDateString();
      } else if (field.type === 'checkbox') {
        defaults[field.id] = false;
      } else {
        defaults[field.id] = '';
      }
    }
    return defaults;
  };

  useEffect(() => {
    if (isOpen) {
      setFormData(buildInitialValues());
      setErrors({});
    }
  }, [isOpen, editingRecord]);

  const handleFieldChange = (fieldId: string, value: any) => {
    setFormData((prev) => ({ ...prev, [fieldId]: value }));
    if (errors[fieldId]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[fieldId];
        return next;
      });
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    for (const field of activeFields) {
      const val = formData[field.id];
      const isEmpty =
        val === undefined ||
        val === null ||
        (typeof val === 'string' && val.trim() === '');

      if (field.required) {
        if (field.type === 'checkbox') {
          if (!val) {
            newErrors[field.id] = `${field.name} must be checked`;
          }
        } else if (isEmpty) {
          newErrors[field.id] = `${field.name} is required`;
          continue;
        }
      }

      if (!isEmpty) {
        if (field.type === 'currency' || field.type === 'number') {
          const num = Number(val);
          if (isNaN(num)) {
            newErrors[field.id] = `${field.name} must be a valid number`;
          }
        } else if (field.type === 'email') {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(String(val).trim())) {
            newErrors[field.id] = 'Enter a valid email address';
          }
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const prepareSanitizedData = (): Record<string, any> => {
    const cleaned: Record<string, any> = { ...formData };
    for (const field of activeFields) {
      const val = cleaned[field.id];
      if ((field.type === 'currency' || field.type === 'number') && val !== '' && val !== undefined && val !== null) {
        const parsed = parseFloat(val);
        if (!isNaN(parsed)) {
          cleaned[field.id] = parsed;
        }
      }
    }
    return cleaned;
  };

  const handleSubmit = (keepOpen = false) => {
    if (!validate()) return;
    const cleaned = prepareSanitizedData();
    onSaveRecord(cleaned, keepOpen);
    if (keepOpen) {
      setFormData(buildInitialValues());
      setErrors({});
    } else {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingRecord ? 'Edit Expense Record' : 'Add Expense Record'}
      description={
        editingRecord
          ? 'Update the details for this record'
          : 'Fill in the fields below to record a new entry'
      }
      maxWidth="lg"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <div className="flex items-center gap-2">
            {!editingRecord && (
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                onClick={() => handleSubmit(true)}
              >
                Save & Add Another
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Check className="w-3.5 h-3.5" />}
              onClick={() => handleSubmit(false)}
            >
              {editingRecord ? 'Update Record' : 'Save Record'}
            </Button>
          </div>
        </div>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit(false);
        }}
        className="space-y-4 text-left max-h-[60vh] overflow-y-auto pr-1"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {activeFields.map((field) => {
            const val = formData[field.id] ?? '';
            const error = errors[field.id];
            const isFullWidth = field.type === 'longtext' || field.isPrimaryTitle;

            return (
              <div
                key={field.id}
                className={isFullWidth ? 'sm:col-span-2' : 'col-span-1'}
              >
                {field.type === 'longtext' ? (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-foreground-muted mb-1.5">
                      {field.name}
                      {field.required && <span className="text-danger ml-1">*</span>}
                    </label>
                    <textarea
                      rows={3}
                      value={val}
                      onChange={(e) => handleFieldChange(field.id, e.target.value)}
                      placeholder={field.description || `Enter ${field.name.toLowerCase()}...`}
                      className="w-full px-3.5 py-2.5 text-sm bg-surface text-foreground border border-border rounded-xl focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-foreground-subtle resize-none"
                    />
                    {error && <p className="text-xs text-danger mt-1">{error}</p>}
                    {!error && field.description && (
                      <p className="text-[11px] text-foreground-muted mt-1">{field.description}</p>
                    )}
                  </div>
                ) : field.type === 'dropdown' ? (
                  <Select
                    label={field.name}
                    required={field.required}
                    value={val}
                    onChange={(e) => handleFieldChange(field.id, e.target.value)}
                    error={error}
                    helperText={field.description}
                    options={[
                      { value: '', label: `Select ${field.name}...` },
                      ...(field.options || []).map((opt) => ({
                        value: opt.label,
                        label: opt.label,
                      })),
                    ]}
                  />
                ) : field.type === 'checkbox' ? (
                  <div className="pt-2">
                    <label className="flex items-center gap-2.5 p-3 rounded-xl border border-border bg-surface-subtle/40 cursor-pointer hover:bg-surface-subtle transition-colors">
                      <input
                        type="checkbox"
                        checked={Boolean(val)}
                        onChange={(e) => handleFieldChange(field.id, e.target.checked)}
                        className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                      />
                      <span className="text-sm font-medium text-foreground">
                        {field.name}
                        {field.required && <span className="text-danger ml-1">*</span>}
                      </span>
                    </label>
                    {error && <p className="text-xs text-danger mt-1">{error}</p>}
                  </div>
                ) : field.type === 'currency' ? (
                  <Input
                    label={field.name}
                    type="number"
                    step="0.01"
                    min="0"
                    required={field.required}
                    prefixText={field.currencySymbol || currencySymbol}
                    value={val}
                    onChange={(e) => handleFieldChange(field.id, e.target.value)}
                    placeholder="0.00"
                    error={error}
                    helperText={field.description}
                  />
                ) : field.type === 'number' ? (
                  <Input
                    label={field.name}
                    type="number"
                    step="any"
                    required={field.required}
                    value={val}
                    onChange={(e) => handleFieldChange(field.id, e.target.value)}
                    placeholder="0"
                    error={error}
                    helperText={field.description}
                  />
                ) : field.type === 'date' ? (
                  <Input
                    label={field.name}
                    type="date"
                    required={field.required}
                    value={val}
                    onChange={(e) => handleFieldChange(field.id, e.target.value)}
                    error={error}
                    helperText={field.description}
                  />
                ) : (
                  <Input
                    label={field.name}
                    type={field.type === 'email' ? 'email' : field.type === 'phone' ? 'tel' : 'text'}
                    required={field.required}
                    value={val}
                    onChange={(e) => handleFieldChange(field.id, e.target.value)}
                    placeholder={field.description || `Enter ${field.name.toLowerCase()}...`}
                    error={error}
                    helperText={field.description}
                  />
                )}
              </div>
            );
          })}
        </div>
      </form>
    </Modal>
  );
};
