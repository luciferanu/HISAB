import React, { useState, useEffect } from 'react';
import { Project, ProjectField, FieldType, ProjectTemplate, UserTemplate, BUILT_IN_TEMPLATES } from '@hisab/shared';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Badge } from '../ui/Badge';
import { useUserTemplates } from '@/hooks/useUserTemplates';
import {
  Plus,
  Trash2,
  Calendar,
  ArrowRight,
  ArrowLeft,
  Check,
  GripVertical,
  BookmarkPlus,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ProjectCreationWizardProps {
  isOpen: boolean;
  onClose: () => void;
  initialTemplate?: ProjectTemplate | null;
  onProjectCreated: (project: Project) => void;
}

const AVAILABLE_CURRENCIES = [
  { value: '₹', label: '₹ INR (Indian Rupee)' },
  { value: '$', label: '$ USD (US Dollar)' },
  { value: '€', label: '€ EUR (Euro)' },
  { value: '£', label: '£ GBP (British Pound)' },
  { value: 'AED ', label: 'AED (UAE Dirham)' },
  { value: '¥', label: '¥ JPY (Japanese Yen)' },
];

const AVAILABLE_ICONS = ['🪔', '✈️', '🏠', '🚗', '🎓', '💼', '🎉', '📷', '🛒', '🛠️', '💊', '📁', '🎨', '🏖️', '🍽️', '🏋️'];

const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: 'text', label: 'Text (Single line)' },
  { value: 'currency', label: 'Currency (Amount)' },
  { value: 'date', label: 'Date' },
  { value: 'dropdown', label: 'Dropdown (Options list)' },
  { value: 'longtext', label: 'Long Text (Notes)' },
  { value: 'number', label: 'Number / Quantity' },
  { value: 'checkbox', label: 'Checkbox (Yes / No)' },
  { value: 'phone', label: 'Phone Number' },
  { value: 'email', label: 'Email Address' },
];

export const ProjectCreationWizard: React.FC<ProjectCreationWizardProps> = ({
  isOpen,
  onClose,
  initialTemplate,
  onProjectCreated,
}) => {
  const { userTemplates, saveUserTemplate } = useUserTemplates();

  const [step, setStep] = useState<1 | 2>(1);
  const [templateSource, setTemplateSource] = useState<'builtin' | 'custom'>('builtin');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('tpl_events');

  // Step 1 Form States
  const [projectName, setProjectName] = useState('Durga Puja 2026');
  const [description, setDescription] = useState('Annual committee festival expenses, pandal setup and catering');
  const [category, setCategory] = useState('Events');
  const [currencySymbol, setCurrencySymbol] = useState('₹');
  const [selectedIcon, setSelectedIcon] = useState('🪔');
  const [startDate, setStartDate] = useState('2026-10-10');
  const [endDate, setEndDate] = useState('2026-10-15');
  const [nameError, setNameError] = useState<string | null>(null);

  // Step 2 Fields State
  const [fields, setFields] = useState<Omit<ProjectField, 'id'>[]>([]);
  const [saveAsTemplate, setSaveAsTemplate] = useState(false);
  const [templateName, setTemplateName] = useState('');

  // Inline New Field Builder State
  const [isAddingField, setIsAddingField] = useState(false);
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState<FieldType>('text');
  const [newFieldRequired, setNewFieldRequired] = useState(false);
  const [newFieldOptionsText, setNewFieldOptionsText] = useState('UPI, Cash, Card');

  // Load template defaults whenever initialTemplate or selected template changes
  useEffect(() => {
    if (initialTemplate) {
      setSelectedTemplateId(initialTemplate.id);
      setCategory(initialTemplate.category);
      setProjectName(initialTemplate.title === 'Custom' ? '' : `${initialTemplate.title} Expenses`);
      setDescription(initialTemplate.subtitle);
      setFields(initialTemplate.defaultFields);
      // Pick matching icon
      const iconMap: Record<string, string> = {
        Plane: '✈️',
        Home: '🏠',
        Sparkles: '🪔',
        Car: '🚗',
        GraduationCap: '🎓',
        Briefcase: '💼',
        PartyPopper: '🎉',
        Plus: '📁',
      };
      setSelectedIcon(iconMap[initialTemplate.icon] || '📁');
    } else {
      // Default to Events template
      const defaultTpl = BUILT_IN_TEMPLATES.find((t) => t.id === 'tpl_events') || BUILT_IN_TEMPLATES[0];
      setFields(defaultTpl.defaultFields);
    }
  }, [initialTemplate, isOpen]);

  const handleSelectBuiltinTemplate = (tpl: ProjectTemplate) => {
    setSelectedTemplateId(tpl.id);
    setCategory(tpl.category);
    if (tpl.id === 'tpl_custom') {
      setProjectName('');
      setDescription('');
      setSelectedIcon('📁');
    } else {
      setProjectName(tpl.title === 'Events' ? 'Durga Puja 2026' : `${tpl.title} 2026`);
      setDescription(tpl.subtitle);
      const iconMap: Record<string, string> = {
        Plane: '✈️', Home: '🏠', Sparkles: '🪔', Car: '🚗',
        GraduationCap: '🎓', Briefcase: '💼', PartyPopper: '🎉', Plus: '📁',
      };
      setSelectedIcon(iconMap[tpl.icon] || '📁');
    }
    setFields(tpl.defaultFields);
  };

  const handleSelectUserTemplate = (tpl: UserTemplate) => {
    setSelectedTemplateId(tpl.id);
    setCategory(tpl.category);
    setProjectName(tpl.name);
    setDescription(tpl.description || '');
    setSelectedIcon(tpl.icon || '💼');
    setFields(tpl.fields);
  };

  const handleProceedToStep2 = () => {
    if (!projectName.trim()) {
      setNameError('Please provide a project name');
      return;
    }
    setNameError(null);
    setStep(2);
  };

  const handleAddField = () => {
    if (!newFieldName.trim()) return;

    const normalizedKey = newFieldName.trim().toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');

    const newFieldObj: Omit<ProjectField, 'id'> = {
      name: newFieldName.trim(),
      key: normalizedKey || `fld_${Date.now()}`,
      type: newFieldType,
      required: newFieldRequired,
      order: fields.length,
      isVisible: true,
      currencySymbol: newFieldType === 'currency' ? currencySymbol : undefined,
    };

    if (newFieldType === 'dropdown') {
      const optionsArray = newFieldOptionsText
        .split(',')
        .map((opt) => opt.trim())
        .filter(Boolean)
        .map((label, idx) => ({
          id: `opt_${Date.now()}_${idx}`,
          label,
        }));
      newFieldObj.options = optionsArray.length > 0 ? optionsArray : [{ id: 'opt_1', label: 'Default' }];
    }

    setFields([...fields, newFieldObj]);
    setNewFieldName('');
    setNewFieldType('text');
    setNewFieldRequired(false);
    setIsAddingField(false);
  };

  const handleRemoveField = (indexToRemove: number) => {
    setFields(fields.filter((_, idx) => idx !== indexToRemove));
  };

  const handleCreateProject = () => {
    if (!projectName.trim()) {
      setStep(1);
      setNameError('Project name is required');
      return;
    }

    // Convert fields to fully formed ProjectField with immutable IDs
    const finalFields: ProjectField[] = fields.map((f, idx) => ({
      ...f,
      id: `fld_${Date.now()}_${idx}`,
      order: idx,
      isVisible: f.isVisible ?? true,
    }));

    const newProject: Project = {
      id: `prj_${Date.now()}`,
      name: projectName.trim(),
      description: description.trim() || undefined,
      category,
      icon: selectedIcon,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      currencySymbol,
      recordCount: 0,
      totalExpense: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      fields: finalFields,
    };

    // Save as reusable template if user opted in
    if (saveAsTemplate) {
      const tplTitle = templateName.trim() || `${projectName} Schema`;
      saveUserTemplate(tplTitle, description, category, selectedIcon, fields);
    }

    onProjectCreated(newProject);
    onClose();
  };

  const resetAndClose = () => {
    setStep(1);
    setIsAddingField(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={resetAndClose}
      title={step === 1 ? 'Create Project' : 'Configure Dynamic Columns'}
      description={
        step === 1
          ? 'Step 1 of 2: Set up your project name, category and timeline'
          : `Step 2 of 2: Customize columns for "${projectName}"`
      }
      maxWidth="lg"
      footer={
        <div className="flex items-center justify-between w-full">
          <div>
            {step === 2 ? (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<ArrowLeft className="w-4 h-4" />}
                onClick={() => setStep(1)}
              >
                Back to Details
              </Button>
            ) : (
              <Button variant="ghost" size="sm" onClick={resetAndClose}>
                Cancel
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {step === 1 ? (
              <Button
                variant="primary"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={handleProceedToStep2}
              >
                Next: Configure Columns
              </Button>
            ) : (
              <Button
                variant="primary"
                leftIcon={<Check className="w-4 h-4" />}
                onClick={handleCreateProject}
              >
                Create Project ({fields.length} Columns)
              </Button>
            )}
          </div>
        </div>
      }
    >
      {step === 1 ? (
        /* STEP 1: PROJECT DETAILS */
        <div className="space-y-5 text-left">
          {/* Template Source Tabs */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-foreground-muted">
              Choose Template Baseline
            </label>
            <div className="flex items-center gap-2 border-b border-border pb-2">
              <button
                type="button"
                onClick={() => setTemplateSource('builtin')}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                  templateSource === 'builtin'
                    ? 'bg-primary text-primary-foreground shadow-subtle'
                    : 'bg-surface-subtle text-foreground-muted hover:text-foreground'
                )}
              >
                Built-in Templates ({BUILT_IN_TEMPLATES.length})
              </button>
              <button
                type="button"
                onClick={() => setTemplateSource('custom')}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5',
                  templateSource === 'custom'
                    ? 'bg-primary text-primary-foreground shadow-subtle'
                    : 'bg-surface-subtle text-foreground-muted hover:text-foreground'
                )}
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>My Saved Templates ({userTemplates.length})</span>
              </button>
            </div>

            {/* Template Selector Grid */}
            {templateSource === 'builtin' ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 max-h-40 overflow-y-auto pr-1">
                {BUILT_IN_TEMPLATES.map((tpl) => {
                  const isSelected = selectedTemplateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleSelectBuiltinTemplate(tpl)}
                      className={cn(
                        'p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all select-none',
                        isSelected
                          ? 'border-primary bg-primary-subtle/40 ring-1 ring-primary'
                          : 'border-border bg-surface hover:bg-surface-subtle'
                      )}
                    >
                      <span className="text-base">{tpl.icon === 'Plane' ? '✈️' : tpl.icon === 'Home' ? '🏠' : tpl.icon === 'Sparkles' ? '🪔' : tpl.icon === 'Car' ? '🚗' : tpl.icon === 'GraduationCap' ? '🎓' : tpl.icon === 'Briefcase' ? '💼' : tpl.icon === 'PartyPopper' ? '🎉' : '📁'}</span>
                      <div className="truncate">
                        <p className="text-xs font-semibold text-foreground truncate">{tpl.title}</p>
                        <p className="text-[10px] text-foreground-muted truncate">{tpl.defaultFields.length} columns</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2 pt-1">
                {userTemplates.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {userTemplates.map((tpl) => {
                      const isSelected = selectedTemplateId === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => handleSelectUserTemplate(tpl)}
                          className={cn(
                            'p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all select-none',
                            isSelected
                              ? 'border-primary bg-primary-subtle/40 ring-1 ring-primary'
                              : 'border-border bg-surface hover:bg-surface-subtle'
                          )}
                        >
                          <span className="text-xl p-1 bg-surface-subtle rounded-lg">{tpl.icon}</span>
                          <div className="truncate">
                            <p className="text-xs font-semibold text-foreground truncate">{tpl.name}</p>
                            <p className="text-[10px] text-foreground-muted truncate">{tpl.fields.length} dynamic columns</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-dashed border-border text-center text-xs text-foreground-muted">
                    No custom templates saved yet. Create a project and check "Save as reusable template"!
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Project Name & Category Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <Input
                label="Project Name"
                required
                value={projectName}
                onChange={(e) => {
                  setProjectName(e.target.value);
                  if (e.target.value.trim()) setNameError(null);
                }}
                placeholder="e.g. Durga Puja 2026, Goa Road Trip"
                error={nameError || undefined}
              />
            </div>
            <div>
              <Input
                label="Category / Tag"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Events, Travel..."
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-foreground-muted mb-1.5">
              Description (Optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What are you keeping track of in this project?"
              className="w-full px-3.5 py-2 text-xs bg-surface text-foreground border border-border rounded-xl focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-foreground-subtle resize-none"
            />
          </div>

          {/* Icon & Currency Picker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-foreground-muted mb-1.5">
                Project Icon
              </label>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {AVAILABLE_ICONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setSelectedIcon(icon)}
                    className={cn(
                      'w-8 h-8 rounded-lg flex items-center justify-center text-base border shrink-0 transition-transform active:scale-95',
                      selectedIcon === icon
                        ? 'border-primary bg-primary-subtle scale-110'
                        : 'border-border bg-surface hover:bg-surface-subtle'
                    )}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Select
                label="Currency"
                value={currencySymbol}
                onChange={(e) => setCurrencySymbol(e.target.value)}
                options={AVAILABLE_CURRENCIES}
              />
            </div>
          </div>

          {/* Date Range Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-border">
            <Input
              label="Start Date (Optional)"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              prefixIcon={<Calendar className="w-4 h-4" />}
            />
            <Input
              label="End Date (Optional)"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              prefixIcon={<Calendar className="w-4 h-4" />}
            />
          </div>
        </div>
      ) : (
        /* STEP 2: DYNAMIC COLUMNS BUILDER */
        <div className="space-y-5 text-left">
          <div className="flex items-center justify-between pb-1 border-b border-border">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-foreground-muted">
                Table Columns ({fields.length})
              </h4>
              <p className="text-[11px] text-foreground-muted">
                These dynamic fields determine the columns of your project table and Excel export.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => setIsAddingField(true)}
            >
              Add Field
            </Button>
          </div>

          {/* Fields List */}
          <div className="space-y-2 max-h-[38vh] overflow-y-auto pr-1">
            {fields.map((field, idx) => {
              const isProtected = field.isPrimaryTitle || field.isPrimaryAmount;
              return (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-xl border border-border bg-surface hover:border-border-strong transition-all"
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <GripVertical className="w-4 h-4 text-foreground-subtle shrink-0 cursor-grab" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-foreground truncate">
                          {field.name}
                        </span>
                        {field.required && (
                          <span className="text-[10px] font-bold text-danger">*Required</span>
                        )}
                        {field.isPrimaryAmount && (
                          <Badge variant="primary" size="sm">Primary Spend</Badge>
                        )}
                        {field.isPrimaryTitle && (
                          <Badge variant="neutral" size="sm">Title Column</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-foreground-muted">
                        <span className="capitalize">{field.type}</span>
                        {field.options && field.options.length > 0 && (
                          <span>• {field.options.map((o) => o.label).join(', ')}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <label className="flex items-center gap-1 text-[11px] text-foreground-muted cursor-pointer pr-2">
                      <input
                        type="checkbox"
                        checked={field.required}
                        onChange={(e) => {
                          const updated = [...fields];
                          updated[idx] = { ...updated[idx], required: e.target.checked };
                          setFields(updated);
                        }}
                        className="rounded border-border text-primary focus:ring-primary w-3.5 h-3.5"
                      />
                      <span>Required</span>
                    </label>

                    {!isProtected && (
                      <button
                        type="button"
                        onClick={() => handleRemoveField(idx)}
                        className="p-1 hover:text-danger text-foreground-subtle rounded transition-colors"
                        title="Remove column"
                        aria-label="Remove column"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Inline Add Custom Field Drawer / Box */}
          {isAddingField ? (
            <div className="p-4 rounded-xl border border-primary/40 bg-primary-subtle/20 space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5 text-primary" /> Add Custom Column
                </span>
                <button
                  type="button"
                  onClick={() => setIsAddingField(false)}
                  className="text-foreground-muted hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Field Name"
                  placeholder="e.g. Transport Vehicle, Volunteer Name"
                  value={newFieldName}
                  onChange={(e) => setNewFieldName(e.target.value)}
                  required
                />
                <Select
                  label="Field Type"
                  value={newFieldType}
                  onChange={(e) => setNewFieldType(e.target.value as FieldType)}
                  options={FIELD_TYPES}
                />
              </div>

              {newFieldType === 'dropdown' && (
                <Input
                  label="Dropdown Options (Comma separated)"
                  placeholder="e.g. UPI, Cash, Card, Bank"
                  value={newFieldOptionsText}
                  onChange={(e) => setNewFieldOptionsText(e.target.value)}
                  helperText="Users will select from these options"
                />
              )}

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newFieldRequired}
                    onChange={(e) => setNewFieldRequired(e.target.checked)}
                    className="rounded border-border text-primary focus:ring-primary w-4 h-4"
                  />
                  <span>Mark as required column</span>
                </label>

                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setIsAddingField(false)}>
                    Cancel
                  </Button>
                  <Button variant="primary" size="sm" onClick={handleAddField}>
                    Insert Column
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsAddingField(true)}
              className="w-full py-2.5 px-3 rounded-xl border border-dashed border-border-strong hover:border-primary/60 hover:bg-surface-subtle text-xs font-semibold text-foreground-muted hover:text-primary flex items-center justify-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Custom Column (e.g. Transport Vehicle, Room No, Volunteer)</span>
            </button>
          )}

          {/* Option: Save as Reusable Template */}
          <div className="pt-3 border-t border-border space-y-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={saveAsTemplate}
                onChange={(e) => setSaveAsTemplate(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary w-4 h-4"
              />
              <span className="flex items-center gap-1.5">
                <BookmarkPlus className="w-3.5 h-3.5 text-primary" />
                <span>Save this schema as a reusable template for future projects</span>
              </span>
            </label>

            {saveAsTemplate && (
              <Input
                label="Custom Template Name"
                placeholder="e.g. Puja Logistics Template"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                helperText="Will appear under 'My Saved Templates' in the creation wizard"
              />
            )}
          </div>
        </div>
      )}
    </Modal>
  );
};
