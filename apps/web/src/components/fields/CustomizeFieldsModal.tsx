import React, { useState } from 'react';
import { ProjectField } from '@hisab/shared';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { CustomFieldBuilderModal } from './CustomFieldBuilderModal';
import {
  Plus,
  Trash2,
  Pencil,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Shield,
  RotateCcw,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CustomizeFieldsModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectName: string;
  fields: ProjectField[];
  onUpdateFields: (fields: ProjectField[]) => void;
  currencySymbol?: string;
}

export const CustomizeFieldsModal: React.FC<CustomizeFieldsModalProps> = ({
  isOpen,
  onClose,
  projectName,
  fields,
  onUpdateFields,
  currencySymbol = '₹',
}) => {
  const [editingField, setEditingField] = useState<ProjectField | null>(null);
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [showArchived, setShowArchived] = useState(false);

  // Active (non-archived) fields
  const activeFields = fields.filter((f) => !f.isArchived);
  const archivedFields = fields.filter((f) => f.isArchived);

  // Handle reordering up
  const handleMoveUp = (index: number) => {
    if (index <= 0) return;
    const updated = [...activeFields];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;

    // Re-assign order sequence
    const reordered = updated.map((f, idx) => ({ ...f, order: idx }));
    // Merge with archived fields
    onUpdateFields([...reordered, ...archivedFields]);
  };

  // Handle reordering down
  const handleMoveDown = (index: number) => {
    if (index >= activeFields.length - 1) return;
    const updated = [...activeFields];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;

    const reordered = updated.map((f, idx) => ({ ...f, order: idx }));
    onUpdateFields([...reordered, ...archivedFields]);
  };

  // Toggle column visibility
  const handleToggleVisibility = (fieldId: string) => {
    const updated = fields.map((f) => {
      if (f.id === fieldId) {
        return { ...f, isVisible: f.isVisible === false ? true : false };
      }
      return f;
    });
    onUpdateFields(updated);
  };

  // Toggle column required
  const handleToggleRequired = (fieldId: string) => {
    const updated = fields.map((f) => {
      if (f.id === fieldId) {
        return { ...f, required: !f.required };
      }
      return f;
    });
    onUpdateFields(updated);
  };

  // Soft-delete field (preserving record data in storage)
  const handleSoftDelete = (fieldId: string) => {
    const target = fields.find((f) => f.id === fieldId);
    if (target?.isPrimaryTitle || target?.isPrimaryAmount) return;

    const updated = fields.map((f) => {
      if (f.id === fieldId) {
        return { ...f, isArchived: true, isVisible: false };
      }
      return f;
    });
    onUpdateFields(updated);
  };

  // Restore an archived field
  const handleRestoreField = (fieldId: string) => {
    const updated = fields.map((f) => {
      if (f.id === fieldId) {
        return { ...f, isArchived: false, isVisible: true, order: activeFields.length };
      }
      return f;
    });
    onUpdateFields(updated);
  };

  // Save new or edited field from builder
  const handleSaveFieldFromBuilder = (savedField: ProjectField) => {
    const exists = fields.some((f) => f.id === savedField.id);
    let updated: ProjectField[];

    if (exists) {
      updated = fields.map((f) => (f.id === savedField.id ? savedField : f));
    } else {
      updated = [...fields, { ...savedField, order: activeFields.length }];
    }

    onUpdateFields(updated);
    setIsBuilderOpen(false);
    setEditingField(null);
  };

  const handleOpenAdd = () => {
    setEditingField(null);
    setIsBuilderOpen(true);
  };

  const handleOpenEdit = (field: ProjectField) => {
    setEditingField(field);
    setIsBuilderOpen(true);
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Customize Table Fields"
        description={`Configure dynamic columns, order, and requirements for "${projectName}"`}
        maxWidth="lg"
        footer={
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2 text-xs text-foreground-muted">
              {archivedFields.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowArchived(!showArchived)}
                  className="hover:text-primary font-medium flex items-center gap-1 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>
                    {showArchived
                      ? 'Hide archived'
                      : `View ${archivedFields.length} archived ${archivedFields.length === 1 ? 'column' : 'columns'}`}
                  </span>
                </button>
              )}
            </div>

            <Button variant="primary" size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        }
      >
        <div className="space-y-4 text-left">
          {/* Top Instructions Banner */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-surface-subtle border border-border text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground">
                {activeFields.length} Active Columns
              </span>
              <span className="text-foreground-subtle">•</span>
              <span className="text-foreground-muted">
                Changes update your table and Excel columns instantly
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              onClick={handleOpenAdd}
            >
              Add Field
            </Button>
          </div>

          {/* Active Fields List */}
          <div className="space-y-2 max-h-[46vh] overflow-y-auto pr-1">
            {activeFields.map((field, idx) => {
              const isProtected = field.isPrimaryTitle || field.isPrimaryAmount;
              const isVisible = field.isVisible !== false;

              return (
                <div
                  key={field.id}
                  className={cn(
                    'flex items-center justify-between p-3 rounded-xl border transition-all select-none',
                    isVisible
                      ? 'bg-surface border-border hover:border-border-strong'
                      : 'bg-surface/50 border-border/60 opacity-60'
                  )}
                >
                  {/* Left: Reorder arrows & Column Name */}
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    {/* Up / Down Reorder Controls */}
                    <div className="flex flex-col items-center shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveUp(idx)}
                        disabled={idx === 0}
                        className="p-0.5 text-foreground-subtle hover:text-foreground disabled:opacity-20 transition-opacity"
                        title="Move Up"
                        aria-label="Move Up"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveDown(idx)}
                        disabled={idx === activeFields.length - 1}
                        className="p-0.5 text-foreground-subtle hover:text-foreground disabled:opacity-20 transition-opacity"
                        title="Move Down"
                        aria-label="Move Down"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="overflow-hidden">
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-semibold text-foreground truncate">
                          {field.name}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleToggleRequired(field.id)}
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded transition-colors ${
                            field.required
                              ? 'text-danger bg-danger-subtle/50 hover:bg-danger-subtle'
                              : 'text-foreground-subtle hover:text-foreground hover:bg-surface-subtle'
                          }`}
                          title={field.required ? 'Click to make optional' : 'Click to make required'}
                        >
                          {field.required ? '*Required' : 'Optional'}
                        </button>

                        {field.isPrimaryAmount && (
                          <Badge variant="primary" size="sm">Primary Spend</Badge>
                        )}

                        {field.isPrimaryTitle && (
                          <Badge variant="neutral" size="sm">Title Column</Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-foreground-muted mt-0.5">
                        <span className="capitalize font-mono text-[10px] bg-surface-subtle px-1.5 py-0.5 rounded border border-border/60">
                          {field.type}
                        </span>
                        {field.options && field.options.length > 0 && (
                          <span className="truncate max-w-[200px]">
                            {field.options.map((o) => o.label).join(', ')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Visibility Toggle */}
                    <button
                      type="button"
                      onClick={() => handleToggleVisibility(field.id)}
                      className="p-1.5 hover:bg-surface-subtle text-foreground-muted hover:text-foreground rounded-lg transition-colors"
                      title={isVisible ? 'Hide from table view' : 'Show in table view'}
                      aria-label="Toggle visibility"
                    >
                      {isVisible ? (
                        <Eye className="w-4 h-4 text-foreground" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-foreground-subtle" />
                      )}
                    </button>

                    {/* Edit Field */}
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(field)}
                      className="p-1.5 hover:bg-surface-subtle text-foreground-muted hover:text-primary rounded-lg transition-colors"
                      title="Edit column settings"
                      aria-label="Edit column"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>

                    {/* Delete Field */}
                    {isProtected ? (
                      <span
                        className="p-1.5 text-foreground-subtle/40 cursor-not-allowed"
                        title="Primary columns cannot be deleted"
                      >
                        <Shield className="w-4 h-4" />
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSoftDelete(field.id)}
                        className="p-1.5 hover:bg-danger-subtle text-foreground-subtle hover:text-danger rounded-lg transition-colors"
                        title="Delete column (Existing expense data is preserved)"
                        aria-label="Delete column"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Add Field Trigger */}
          <button
            type="button"
            onClick={handleOpenAdd}
            className="w-full py-3 px-4 rounded-xl border border-dashed border-border-strong hover:border-primary/60 hover:bg-surface-subtle text-xs font-semibold text-foreground-muted hover:text-primary flex items-center justify-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Custom Field (Text, Dropdown, Currency, Date, etc.)</span>
          </button>

          {/* Archived Fields Drawer (Data Preservation Section) */}
          {showArchived && archivedFields.length > 0 && (
            <div className="pt-3 border-t border-border space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                Archived Columns ({archivedFields.length})
              </p>
              <p className="text-[11px] text-foreground-muted">
                These columns were deleted from the table, but their historical values are preserved in storage. You can restore them anytime.
              </p>

              <div className="space-y-1.5 max-h-28 overflow-y-auto">
                {archivedFields.map((archived) => (
                  <div
                    key={archived.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-surface-subtle/50 border border-border text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-foreground-muted line-through">{archived.name}</span>
                      <Badge variant="neutral" size="sm">{archived.type}</Badge>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRestoreField(archived.id)}
                      leftIcon={<RotateCcw className="w-3 h-3" />}
                    >
                      Restore Column
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Field Builder Modal (Sub-dialog) */}
      <CustomFieldBuilderModal
        isOpen={isBuilderOpen}
        onClose={() => {
          setIsBuilderOpen(false);
          setEditingField(null);
        }}
        editingField={editingField}
        onSaveField={handleSaveFieldFromBuilder}
        existingFieldsCount={activeFields.length}
        defaultCurrencySymbol={currencySymbol}
      />
    </>
  );
};
