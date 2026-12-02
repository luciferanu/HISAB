import React, { useState } from 'react';
import { Project, ProjectRecord, ProjectField } from '@hisab/shared';
import { useRecords, RecordSortField } from '@/hooks/useRecords';
import { DesktopProjectTable } from '../components/project/DesktopProjectTable';
import { MobileRecordCards } from '../components/project/MobileRecordCards';
import { RecordFilterBar } from '../components/project/RecordFilterBar';
import { ProjectAnalyticsPanel } from '../components/project/ProjectAnalyticsPanel';
import { CustomizeFieldsModal } from '../components/fields/CustomizeFieldsModal';
import { RecordFormModal } from '../components/records/RecordFormModal';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { useToast } from '../components/ui/Toast';
import { formatCurrency } from '@/lib/utils';
import { exportProjectToExcel } from '../services/exportExcel';
import {
  ArrowLeft,
  Plus,
  SlidersHorizontal,
  Search,
  LayoutGrid,
  Table as TableIcon,
  X,
  FileSpreadsheet,
  BarChart3,

} from 'lucide-react';

export interface ProjectWorkspacePageProps {
  project: Project;
  onBack: () => void;
  onUpdateProjectFields: (fields: ProjectField[]) => void;
}

export const ProjectWorkspacePage: React.FC<ProjectWorkspacePageProps> = ({
  project,
  onBack,
  onUpdateProjectFields,
}) => {
  const toast = useToast();
  const {
    records,
    filteredRecords,
    searchQuery,
    setSearchQuery,
    filters,
    addFilter,
    removeFilter,
    clearFilters,
    sortField,
    setSortField,
    sortOrder,
    setSortOrder,
    totalExpense,
    filteredTotalExpense,
    primaryTitleField,
    primaryAmountField,
    addRecord,
    updateRecord,
    deleteRecord,
  } = useRecords(project.id, project.fields);

  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [viewMode, setViewMode] = useState<'auto' | 'table' | 'cards'>('auto');
  const [isRecordFormOpen, setIsRecordFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ProjectRecord | null>(null);
  const [recordToDelete, setRecordToDelete] = useState<ProjectRecord | null>(null);



  const handleEditRecord = (record: ProjectRecord) => {
    setEditingRecord(record);
    setIsRecordFormOpen(true);
  };

  const handleDeleteRecord = (recordId: string) => {
    const target = records.find((r) => r.id === recordId) || null;
    setRecordToDelete(target);
  };

  const confirmDeleteRecord = () => {
    if (!recordToDelete) return;
    deleteRecord(recordToDelete.id);
    setRecordToDelete(null);
    toast.success('Record Deleted', 'The expense record has been removed.');

  };

  const handleAddRecord = () => {
    setEditingRecord(null);
    setIsRecordFormOpen(true);
  };

  const handleSaveRecord = (data: Record<string, any>) => {
    if (editingRecord) {
      updateRecord(editingRecord.id, data);
      toast.success('Record Updated', 'Expense details have been saved.');
    } else {
      addRecord(data);
      toast.success('Expense Added', 'New record added to your project table.');
    }

  };

  const handleExportExcel = () => {
    try {
      exportProjectToExcel({
        project,
        records: filteredRecords,
      });
      toast.success(
        'Export Complete',
        `Exported ${filteredRecords.length} record(s) to Excel (.xlsx).`
      );
    } catch (err) {
      toast.error(
        'Export Failed',
        err instanceof Error ? err.message : 'Could not generate Excel file.'
      );
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200 flex flex-col justify-between pb-16">
      {/* Top Workspace Header */}
      <header className="sticky top-0 z-30 w-full border-b border-border bg-surface/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            {/* Left: Back button & Project Title */}
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<ArrowLeft className="w-4 h-4" />}
                onClick={onBack}
                className="shrink-0 text-foreground-muted hover:text-foreground"
              >
                Back
              </Button>

              <div className="h-5 w-px bg-border hidden sm:block" />

              <div className="flex items-center gap-2.5 overflow-hidden">
                <span className="text-2xl p-1 rounded-xl bg-surface-subtle border border-border/60 shrink-0">
                  {project.icon || '📁'}
                </span>
                <div className="overflow-hidden">
                  <div className="flex items-center gap-2">
                    <h1 className="text-base sm:text-lg font-bold tracking-tight text-foreground truncate">
                      {project.name}
                    </h1>
                    <Badge variant="neutral" size="sm" className="hidden sm:inline-flex">
                      {project.category}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-foreground-muted">
                    <span>{records.length} records</span>
                    {(project.startDate || project.endDate) && (
                      <>
                        <span>•</span>
                        <span>
                          {project.startDate} {project.endDate ? `– ${project.endDate}` : ''}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Total Spend & Primary Actions */}
            <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-1 sm:pt-0 border-t sm:border-t-0 border-border/60">
              {/* Financial Total Pill */}
              <div className="flex flex-col sm:items-end text-left sm:text-right px-2 sm:px-0">
                <span className="text-[10px] uppercase font-semibold text-foreground-muted tracking-wider">
                  Total Spend
                </span>
                <span className="text-lg sm:text-xl font-bold font-mono tabular-nums text-foreground">
                  {formatCurrency(totalExpense, project.currencySymbol)}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  variant={showAnalytics ? 'subtle' : 'outline'}
                  size="sm"
                  leftIcon={<BarChart3 className="w-3.5 h-3.5" />}
                  onClick={() => setShowAnalytics(!showAnalytics)}
                  className="text-xs h-9"
                  title="Toggle spending analytics"
                >
                  <span className="hidden sm:inline">Analytics</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<SlidersHorizontal className="w-3.5 h-3.5" />}
                  onClick={() => setIsCustomizeOpen(true)}
                  className="hidden md:inline-flex text-xs h-9"
                  title="Customize table columns"
                >
                  Columns
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}
                  onClick={handleExportExcel}
                  className="hidden lg:inline-flex text-xs h-9"
                  title="Export to Excel XLSX"
                >
                  Export
                </Button>

                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Plus className="w-4 h-4" />}
                  onClick={handleAddRecord}
                  className="h-9 text-xs shadow-card"
                >
                  Add Expense
                </Button>

                <div className="pl-1">
                  <ThemeToggle />
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex-1 w-full space-y-4">
        {/* Controls Toolbar: Search, Sort, View Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-surface border border-border shadow-subtle">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search expenses, vendors, notes..."
              prefixIcon={<Search className="w-4 h-4 text-foreground-muted" />}
              suffixIcon={
                searchQuery ? (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="p-1 hover:text-foreground text-foreground-muted rounded"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : undefined
              }
              className="min-h-[36px] text-xs py-1"
            />
          </div>

          {/* Sort & View Mode Controls */}
          <div className="flex items-center gap-2">
            {/* Sort Field */}
            <div className="w-36">
              <Select
                value={sortField}
                onChange={(e) => setSortField(e.target.value as RecordSortField)}
                options={[
                  { value: 'date', label: 'Sort: Date' },
                  { value: 'amount', label: 'Sort: Amount' },
                  { value: 'title', label: 'Sort: Name' },
                ]}
                className="min-h-[36px] text-xs py-1"
              />
            </div>

            {/* Sort Order Toggle */}
            <button
              type="button"
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
              className="px-2.5 py-1.5 h-9 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-xs font-semibold text-foreground transition-colors"
              title="Toggle sort direction"
            >
              {sortOrder === 'desc' ? '↓ Desc' : '↑ Asc'}
            </button>

            {/* View Mode Switcher */}
            <div className="flex items-center rounded-xl border border-border bg-surface-subtle p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('auto')}
                className={`px-2 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  viewMode === 'auto'
                    ? 'bg-surface text-foreground shadow-subtle'
                    : 'text-foreground-muted hover:text-foreground'
                }`}
                title="Responsive View (Table on Desktop, Cards on Mobile)"
              >
                Auto
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  viewMode === 'table'
                    ? 'bg-surface text-foreground shadow-subtle'
                    : 'text-foreground-muted hover:text-foreground'
                }`}
                title="Force Table View"
              >
                <TableIcon className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`p-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  viewMode === 'cards'
                    ? 'bg-surface text-foreground shadow-subtle'
                    : 'text-foreground-muted hover:text-foreground'
                }`}
                title="Force Cards View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Mobile-only columns button */}
            <Button
              variant="outline"
              size="sm"
              leftIcon={<SlidersHorizontal className="w-3.5 h-3.5" />}
              onClick={() => setIsCustomizeOpen(true)}
              className="md:hidden h-9 text-xs px-2.5"
            >
              Columns
            </Button>
          </div>
        </div>

        {/* Dynamic Field Filters Bar */}
        <RecordFilterBar
          fields={project.fields}
          filters={filters}
          onAddFilter={addFilter}
          onRemoveFilter={removeFilter}
          onClearFilters={clearFilters}
          totalCount={records.length}
          filteredCount={filteredRecords.length}
          filteredTotal={filteredTotalExpense}
          currencySymbol={project.currencySymbol}
          hasSearchQuery={searchQuery.trim().length > 0}
        />

        {/* Collapsible Basic Analytics Panel */}
        {showAnalytics && (
          <ProjectAnalyticsPanel
            fields={project.fields}
            records={filteredRecords}
            currencySymbol={project.currencySymbol}
          />
        )}

        {/* Responsive Content Display */}
        {viewMode === 'auto' ? (
          <>
            {/* Desktop / Tablet: DesktopProjectTable */}
            <div className="hidden md:block">
              <DesktopProjectTable
                fields={project.fields}
                records={filteredRecords}
                currencySymbol={project.currencySymbol}
                totalExpense={filteredTotalExpense}
                onEditRecord={handleEditRecord}
                onDeleteRecord={handleDeleteRecord}
                onAddRecord={handleAddRecord}
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
              />
            </div>

            {/* Mobile: MobileRecordCards */}
            <div className="block md:hidden">
              <MobileRecordCards
                fields={project.fields}
                records={filteredRecords}
                currencySymbol={project.currencySymbol}
                onEditRecord={handleEditRecord}
                onDeleteRecord={handleDeleteRecord}
                onAddRecord={handleAddRecord}
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
              />
            </div>
          </>
        ) : viewMode === 'table' ? (
          <DesktopProjectTable
            fields={project.fields}
            records={filteredRecords}
            currencySymbol={project.currencySymbol}
            totalExpense={totalExpense}
            onEditRecord={handleEditRecord}
            onDeleteRecord={handleDeleteRecord}
            onAddRecord={handleAddRecord}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery('')}
          />
        ) : (
          <MobileRecordCards
            fields={project.fields}
            records={filteredRecords}
            currencySymbol={project.currencySymbol}
            onEditRecord={handleEditRecord}
            onDeleteRecord={handleDeleteRecord}
            onAddRecord={handleAddRecord}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery('')}
          />
        )}
      </main>

      {/* Customize Table Fields Modal */}
      <CustomizeFieldsModal
        isOpen={isCustomizeOpen}
        onClose={() => setIsCustomizeOpen(false)}
        projectName={project.name}
        fields={project.fields}
        onUpdateFields={onUpdateProjectFields}
        currencySymbol={project.currencySymbol}
      />

      {/* Dynamic Add / Edit Expense Record Modal (Phase 7) */}
      <RecordFormModal
        isOpen={isRecordFormOpen}
        onClose={() => {
          setIsRecordFormOpen(false);
          setEditingRecord(null);
        }}
        fields={project.fields}
        currencySymbol={project.currencySymbol}
        editingRecord={editingRecord}
        onSaveRecord={handleSaveRecord}
      />

      {/* Delete Record Confirmation Modal */}
      <Modal
        isOpen={!!recordToDelete}
        onClose={() => setRecordToDelete(null)}
        title="Delete Expense Record?"
        description="This action cannot be undone."
        maxWidth="sm"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button variant="ghost" size="sm" onClick={() => setRecordToDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={confirmDeleteRecord}>
              Delete Record
            </Button>
          </div>
        }
      >
        {recordToDelete && (
          <div className="p-3.5 rounded-xl bg-surface-subtle border border-border text-left space-y-1">
            <p className="text-sm font-semibold text-foreground">
              {primaryTitleField
                ? (recordToDelete.data ?? recordToDelete.values ?? {})[primaryTitleField.id] || 'Untitled Expense'
                : 'Expense Record'}
            </p>
            {primaryAmountField && (
              <p className="text-base font-bold font-mono tabular-nums text-danger">
                {formatCurrency(
                  parseFloat((recordToDelete.data ?? recordToDelete.values ?? {})[primaryAmountField.id] || 0) || 0,
                  primaryAmountField.currencySymbol || project.currencySymbol
                )}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
