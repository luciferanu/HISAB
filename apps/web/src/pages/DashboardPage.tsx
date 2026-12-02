import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useProjects } from '@/hooks/useProjects';
import { GreetingHeader } from '../components/dashboard/GreetingHeader';
import { TemplateCatalog } from '../components/dashboard/TemplateCatalog';
import { RecentProjectsSection } from '../components/dashboard/RecentProjectsSection';
import { MobileBottomNav } from '../components/dashboard/MobileBottomNav';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { Drawer } from '../components/ui/Drawer';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';
import { ProjectCreationWizard } from '../components/wizard/ProjectCreationWizard';
import { CustomizeFieldsModal } from '../components/fields/CustomizeFieldsModal';
import { Project, ProjectTemplate, ProjectField } from '@hisab/shared';
import {
  LogOut,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export interface DashboardPageProps {
  onBackToLanding?: () => void;
  onOpenProjectWorkspace?: (project: Project) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onBackToLanding, onOpenProjectWorkspace }) => {
  const { user, logout } = useAuth();
  const toast = useToast();
  const {
    projects,
    filteredProjects,
    categories,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    sortBy,
    setSortBy,
    totalPortfolioSpend,
    addProject,
    updateProjectFields,
  } = useProjects();

  const [mobileTab, setMobileTab] = useState<'home' | 'projects' | 'settings'>('home');
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [wizardTemplate, setWizardTemplate] = useState<ProjectTemplate | null>(null);
  const [selectedProjectForView, setSelectedProjectForView] = useState<Project | null>(null);
  const [isCustomizeFieldsOpen, setIsCustomizeFieldsOpen] = useState(false);
  const [customizingProject, setCustomizingProject] = useState<Project | null>(null);

  const handleSelectTemplate = (template: ProjectTemplate) => {
    setWizardTemplate(template);
    setIsWizardOpen(true);
  };

  const handleCreateNewProject = () => {
    setWizardTemplate(null);
    setIsWizardOpen(true);
  };

  const handleProjectCreated = (newProject: Project) => {
    addProject(newProject);
    toast.success(
      'Project Created',
      `"${newProject.name}" is set up with ${newProject.fields.length} dynamic columns!`
    );
  };

  const handleOpenCustomizeFields = (project: Project) => {
    setCustomizingProject(project);
    setIsCustomizeFieldsOpen(true);
  };

  const handleUpdateProjectFields = (updatedFields: ProjectField[]) => {
    if (!customizingProject) return;
    updateProjectFields(customizingProject.id, updatedFields);
    const updatedProject = { ...customizingProject, fields: updatedFields };
    setCustomizingProject(updatedProject);
    if (selectedProjectForView?.id === customizingProject.id) {
      setSelectedProjectForView(updatedProject);
    }
    toast.success(
      'Columns Updated',
      `"${customizingProject.name}" table now has ${updatedFields.filter((f) => !f.isArchived).length} columns`
    );
  };

  const handleOpenProject = (project: Project) => {
    if (onOpenProjectWorkspace) {
      onOpenProjectWorkspace(project);
    } else {
      setSelectedProjectForView(project);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200 flex flex-col justify-between pb-20 md:pb-8">
      {/* Top Persistent Navigation Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-surface/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo & Navigation links */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <img
                src="./logo.jpg"
                alt="HISAB Logo"
                className="w-9 h-9 rounded-xl object-cover border border-border shadow-subtle"
              />
              <div>
                <span className="font-bold tracking-tight text-base sm:text-lg">HISAB</span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-foreground-muted ml-2 hidden sm:inline">
                  Every expense. One simple place.
                </span>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1 pl-4 border-l border-border">
              <button
                onClick={() => setMobileTab('home')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  mobileTab === 'home'
                    ? 'bg-surface-subtle text-foreground'
                    : 'text-foreground-muted hover:text-foreground'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setMobileTab('projects')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  mobileTab === 'projects'
                    ? 'bg-surface-subtle text-foreground'
                    : 'text-foreground-muted hover:text-foreground'
                }`}
              >
                Projects ({projects.length})
              </button>
              <button
                onClick={() => setIsMobileSheetOpen(true)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-foreground-muted hover:text-foreground transition-colors"
              >
                Templates
              </button>
            </nav>
          </div>

          {/* Right Controls: Theme Toggle & Profile Avatar */}
          <div className="flex items-center gap-3">
            <ThemeToggle />

            {/* User Profile Pill */}
            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-border">
                {user.picture ? (
                  <img
                    src={user.picture}
                    alt={user.name}
                    className="w-8 h-8 rounded-full border border-border object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary-subtle text-primary text-xs font-bold flex items-center justify-center">
                    {user.name.charAt(0)}
                  </div>
                )}
                <span className="text-xs font-semibold text-foreground hidden sm:inline max-w-[120px] truncate">
                  {user.name.split(' ')[0]}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={logout}
                  title="Sign Out"
                  aria-label="Sign Out"
                  className="w-8 h-8 text-foreground-muted hover:text-danger"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : onBackToLanding ? (
              <Button variant="outline" size="sm" onClick={onBackToLanding}>
                Landing
              </Button>
            ) : null}
          </div>
        </div>
      </header>

      {/* Main Dashboard Body */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1 w-full space-y-8">
        {/* 1. Contextual Greeting & Portfolio Summary Header */}
        <GreetingHeader
          userName={user?.name}
          totalSpend={totalPortfolioSpend}
          projectCount={projects.length}
          onCreateProject={handleCreateNewProject}
        />

        {/* 2. Category Templates Carousel / Grid */}
        <section className="bg-surface/50 border border-border/80 rounded-2xl p-4 sm:p-5 shadow-subtle space-y-3">
          <TemplateCatalog
            onSelectTemplate={handleSelectTemplate}
            selectedTemplateId={wizardTemplate?.id}
          />
        </section>

        {/* 3. Recent Projects Gallery (Search, Filter, Sort, Cards, Empty States) */}
        <section className="space-y-4">
          <RecentProjectsSection
            projects={filteredProjects}
            allProjectsCount={projects.length}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            categories={categories}
            onCategoryChange={setSelectedCategory}
            sortBy={sortBy}
            onSortChange={setSortBy}
            onSelectProject={handleOpenProject}
            onCreateProject={handleCreateNewProject}
          />
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6 bg-surface/30 mt-12 hidden md:block">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between text-xs text-foreground-muted">
          <p>HISAB — Every expense. One simple place.</p>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-success" /> Google Drive Connected
            </span>
            <span>•</span>
            <span>Phase 3: Dashboard & Templates Active</span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav
        activeTab={mobileTab}
        onTabChange={(tab) => {
          setMobileTab(tab);
          if (tab === 'projects') {
            setSelectedCategory('all');
          }
        }}
        onOpenCreate={() => setIsMobileSheetOpen(true)}
      />

      {/* Mobile Creation Bottom Sheet (Primary '+' action) */}
      <Drawer
        isOpen={isMobileSheetOpen}
        onClose={() => setIsMobileSheetOpen(false)}
        title="What are you tracking today?"
        description="Choose a category template or continue where you left off"
      >
        <div className="space-y-5 pb-2">
          {/* Section: Continue where you left off */}
          {projects.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
                Continue where you left off
              </p>
              <div className="space-y-2">
                {projects.slice(0, 3).map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      setIsMobileSheetOpen(false);
                      handleOpenProject(p);
                    }}
                    className="flex items-center justify-between p-3 rounded-xl bg-surface-subtle border border-border hover:border-primary/50 cursor-pointer transition-all active:scale-[0.99]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl p-1 rounded-lg bg-surface border border-border/60">
                        {p.icon || '📁'}
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-foreground truncate max-w-[180px]">
                          {p.name}
                        </p>
                        <p className="text-[10px] text-foreground-muted">
                          {p.recordCount} records
                        </p>
                      </div>
                    </div>
                    <span className="font-mono tabular-nums text-xs font-bold text-foreground">
                      {formatCurrency(p.totalExpense, p.currencySymbol)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section: Category Templates */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
              Choose a Category Template
            </p>
            <TemplateCatalog
              onSelectTemplate={(tpl) => {
                setIsMobileSheetOpen(false);
                handleSelectTemplate(tpl);
              }}
            />
          </div>
        </div>
      </Drawer>

      {/* Project Creation Wizard (Phase 4) */}
      <ProjectCreationWizard
        isOpen={isWizardOpen}
        onClose={() => {
          setIsWizardOpen(false);
          setWizardTemplate(null);
        }}
        initialTemplate={wizardTemplate}
        onProjectCreated={handleProjectCreated}
      />

      {/* Project Quick View Modal */}
      <Modal
        isOpen={!!selectedProjectForView}
        onClose={() => setSelectedProjectForView(null)}
        title={selectedProjectForView?.name || 'Project Details'}
        description={`${selectedProjectForView?.category} • ${selectedProjectForView?.recordCount} records`}
        maxWidth="md"
        footer={
          <div className="flex items-center justify-between w-full">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<SlidersHorizontal className="w-3.5 h-3.5" />}
              onClick={() => {
                if (selectedProjectForView) {
                  const p = selectedProjectForView;
                  setSelectedProjectForView(null);
                  handleOpenCustomizeFields(p);
                }
              }}
            >
              Customize Columns ({selectedProjectForView?.fields?.filter((f) => !f.isArchived).length || 0})
            </Button>
            <Button variant="primary" size="sm" onClick={() => setSelectedProjectForView(null)}>
              Close
            </Button>
          </div>
        }
      >
        {selectedProjectForView && (
          <div className="space-y-4 text-left">
            <div className="p-4 rounded-xl bg-surface-subtle border border-border flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase font-semibold text-foreground-muted tracking-wider">
                  Total Spent
                </p>
                <p className="text-2xl font-bold font-mono tabular-nums text-foreground">
                  {formatCurrency(selectedProjectForView.totalExpense, selectedProjectForView.currencySymbol)}
                </p>
              </div>
              <Badge variant="primary" size="md">
                {selectedProjectForView.category}
              </Badge>
            </div>

            {selectedProjectForView.description && (
              <p className="text-xs text-foreground-muted leading-relaxed">
                {selectedProjectForView.description}
              </p>
            )}

            {/* Dynamic Table Columns Overview */}
            <div className="p-3.5 rounded-xl bg-surface border border-border space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground">
                  Active Table Columns
                </span>
                <span className="text-[11px] text-foreground-muted">
                  {selectedProjectForView.fields.filter((f) => !f.isArchived).length} columns
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {selectedProjectForView.fields
                  .filter((f) => !f.isArchived)
                  .map((f) => (
                    <span
                      key={f.id}
                      className="px-2 py-1 rounded-lg bg-surface-subtle text-foreground border border-border text-[11px] font-medium flex items-center gap-1.5"
                    >
                      <span>{f.name}</span>
                      <span className="text-[9px] uppercase px-1 rounded bg-surface border border-border text-foreground-muted">
                        {f.type}
                      </span>
                    </span>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Customize Dynamic Fields Modal (Phase 5) */}
      <CustomizeFieldsModal
        isOpen={isCustomizeFieldsOpen}
        onClose={() => {
          setIsCustomizeFieldsOpen(false);
          setCustomizingProject(null);
        }}
        projectName={customizingProject?.name || ''}
        fields={customizingProject?.fields || []}
        onUpdateFields={handleUpdateProjectFields}
        currencySymbol={customizingProject?.currencySymbol}
      />
    </div>
  );
};
