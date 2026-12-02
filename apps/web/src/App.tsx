import React, { useState, useEffect } from 'react';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProjectWorkspacePage } from './pages/ProjectWorkspacePage';
import { Project } from '@hisab/shared';
import { useAuth } from './hooks/useAuth';
import { useToast } from './components/ui/Toast';
import {
  Button,
  Input,
  Select,
  Badge,
  Card,
  CardTitle,
  CardDescription,
  Skeleton,
  Modal,
  Drawer,
  EmptyState,
  ThemeToggle,
} from './components/ui';
import {
  Plus,
  Search,
  Sparkles,
  SlidersHorizontal,
  FolderPlus,
  Layers,
  CheckCircle,
  ArrowLeft,
  LayoutDashboard,
} from 'lucide-react';
import { formatCurrency } from './lib/utils';

export const App: React.FC = () => {
  const toast = useToast();
  const { user, isAuthenticated } = useAuth();
  const [currentView, setCurrentView] = useState<'dashboard' | 'landing' | 'components'>(() => {
    return isAuthenticated ? 'dashboard' : 'landing';
  });
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  // Automatically transition to dashboard when user signs in
  useEffect(() => {
    if (isAuthenticated) {
      setCurrentView('dashboard');
    }
  }, [isAuthenticated]);

  // States for Component Library interactive demos
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [currencyValue, setCurrencyValue] = useState('8500');
  const [selectedCategory, setSelectedCategory] = useState('events');

  const handleEnterApp = () => {
    setActiveProject(null);
    setCurrentView('dashboard');
    toast.success(
      `Welcome, ${user?.name || 'Friend'}!`,
      'Opened your HISAB dashboard'
    );
  };

  return (
    <div className="relative">
      {/* Floating View Switcher pill for easy reviewer navigation */}
      <div className="fixed bottom-3 left-3 z-50 hidden sm:flex items-center gap-1 p-1 bg-surface/90 border border-border shadow-modal rounded-xl backdrop-blur-md text-xs font-semibold">
        <button
          onClick={() => {
            setActiveProject(null);
            setCurrentView('dashboard');
          }}
          className={`px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 ${
            currentView === 'dashboard' && !activeProject
              ? 'bg-primary text-primary-foreground shadow-subtle'
              : 'text-foreground-muted hover:text-foreground'
          }`}
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          <span>Dashboard</span>
        </button>

        <button
          onClick={() => {
            setActiveProject(null);
            setCurrentView('landing');
          }}
          className={`px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 ${
            currentView === 'landing'
              ? 'bg-primary text-primary-foreground shadow-subtle'
              : 'text-foreground-muted hover:text-foreground'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Landing / Login</span>
        </button>

        <button
          onClick={() => {
            setActiveProject(null);
            setCurrentView('components');
          }}
          className={`px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 ${
            currentView === 'components'
              ? 'bg-primary text-primary-foreground shadow-subtle'
              : 'text-foreground-muted hover:text-foreground'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>UI Primitives</span>
        </button>
      </div>

      {/* Main View Router */}
      {activeProject ? (
        <ProjectWorkspacePage
          project={activeProject}
          onBack={() => setActiveProject(null)}
          onUpdateProjectFields={(fields) => {
            setActiveProject({ ...activeProject, fields });
          }}
        />
      ) : currentView === 'dashboard' ? (
        <DashboardPage
          onBackToLanding={() => setCurrentView('landing')}
          onOpenProjectWorkspace={(p) => setActiveProject(p)}
        />
      ) : currentView === 'landing' ? (
        <LandingPage onEnterApp={handleEnterApp} />
      ) : (
        /* Component Library Inspection View */
        <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
          <header className="sticky top-0 z-40 w-full border-b border-border bg-surface/80 backdrop-blur-md">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<ArrowLeft className="w-4 h-4" />}
                  onClick={() => setCurrentView('dashboard')}
                >
                  Back to Dashboard
                </Button>
                <span className="font-bold text-sm sm:text-base">HISAB Component Gallery</span>
              </div>
              <ThemeToggle />
            </div>
          </header>

          <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
            {/* Quick Actions Row */}
            <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              <Card
                interactive
                onClick={() => setIsModalOpen(true)}
                className="p-4 flex flex-col justify-between"
              >
                <div className="w-9 h-9 rounded-lg bg-primary-subtle text-primary flex items-center justify-center mb-2">
                  <FolderPlus className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">Modal Dialog</p>
                  <p className="text-[11px] text-foreground-muted">Project setup wizard</p>
                </div>
              </Card>

              <Card
                interactive
                onClick={() => setIsDrawerOpen(true)}
                className="p-4 flex flex-col justify-between"
              >
                <div className="w-9 h-9 rounded-lg bg-info-subtle text-info flex items-center justify-center mb-2">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">Mobile Sheet</p>
                  <p className="text-[11px] text-foreground-muted">Slide-up bottom drawer</p>
                </div>
              </Card>

              <Card
                interactive
                onClick={() =>
                  toast.success('Toast Triggered', 'Design system notification alert working cleanly')
                }
                className="p-4 flex flex-col justify-between"
              >
                <div className="w-9 h-9 rounded-lg bg-success-subtle text-success flex items-center justify-center mb-2">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">Trigger Toast</p>
                  <p className="text-[11px] text-foreground-muted">Success notification</p>
                </div>
              </Card>

              <Card
                interactive
                onClick={() => setCurrentView('dashboard')}
                className="p-4 flex flex-col justify-between"
              >
                <div className="w-9 h-9 rounded-lg bg-warning-subtle text-warning flex items-center justify-center mb-2">
                  <LayoutDashboard className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">Dashboard View</p>
                  <p className="text-[11px] text-foreground-muted">Return to main dashboard</p>
                </div>
              </Card>
            </section>

            {/* Buttons Showcase */}
            <section className="space-y-4">
              <div>
                <h3 className="text-base font-semibold text-foreground">Button Variants & States</h3>
                <p className="text-xs text-foreground-muted">
                  Tactile press animation, loading spinners, and accessible focus states.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary">Primary Button</Button>
                <Button variant="secondary">Secondary Button</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="subtle">Subtle Indigo</Button>
                <Button variant="danger">Danger</Button>
                <Button variant="primary" isLoading>Loading State</Button>
                <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />}>
                  With Icon
                </Button>
              </div>
            </section>

            {/* Inputs Showcase */}
            <section className="space-y-4">
              <div>
                <h3 className="text-base font-semibold text-foreground">Form Controls</h3>
                <p className="text-xs text-foreground-muted">
                  Prefixes, suffixes, error states, and minimum 44px mobile touch targets.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="Expense Amount"
                  required
                  prefixText="₹"
                  value={currencyValue}
                  onChange={(e) => setCurrencyValue(e.target.value)}
                  placeholder="0.00"
                  helperText="Formatted with Indian numbering"
                />

                <Input
                  label="Search Expenses"
                  prefixIcon={<Search className="w-4 h-4" />}
                  placeholder="Search vendor, item..."
                  helperText="Fuzzy search across all fields"
                />

                <Select
                  label="Category Template"
                  required
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  options={[
                    { value: 'travel', label: '✈️ Travel & Trips' },
                    { value: 'household', label: '🏠 Household Expenses' },
                    { value: 'events', label: '🪔 Events & Festivals' },
                    { value: 'vehicle', label: '🚗 Vehicle & Bike' },
                    { value: 'custom', label: '➕ Custom Field Project' },
                  ]}
                  helperText="Defines the default column schema"
                />
              </div>
            </section>

            {/* Cards Showcase */}
            <section className="space-y-4">
              <div>
                <h3 className="text-base font-semibold text-foreground">Cards & Financial Figures</h3>
                <p className="text-xs text-foreground-muted">
                  Prominent amounts with tabular numbers font.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card className="p-5 space-y-2">
                  <CardTitle>Durga Puja 2026</CardTitle>
                  <CardDescription>Committee celebrations</CardDescription>
                  <p className="text-2xl font-bold font-mono tabular-nums text-foreground pt-2">
                    {formatCurrency(148520)}
                  </p>
                  <Badge variant="primary" size="sm">38 records</Badge>
                </Card>

                <Card className="p-5 space-y-2">
                  <CardTitle>Goa Road Trip</CardTitle>
                  <CardDescription>Friends vacation</CardDescription>
                  <p className="text-2xl font-bold font-mono tabular-nums text-foreground pt-2">
                    {formatCurrency(42500)}
                  </p>
                  <Badge variant="success" size="sm">17 records</Badge>
                </Card>
              </div>
            </section>

            {/* Skeleton & Empty State */}
            <section className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card className="p-5 space-y-3">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-8 w-1/3 mt-2" />
                </Card>

                <EmptyState
                  title="No records found"
                  description="Try adjusting your dynamic search filters."
                  action={{
                    label: 'Clear Filters',
                    onClick: () => toast.info('Filters cleared'),
                  }}
                />
              </div>
            </section>
          </main>

          {/* Interactive Modal */}
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title="Create New Project"
            description="Configure your expense project and dynamic schema."
            footer={
              <Button variant="primary" onClick={() => setIsModalOpen(false)}>
                Close
              </Button>
            }
          >
            <p className="text-sm text-foreground-muted">
              Dynamic project wizard modal ready for Phase 4.
            </p>
          </Modal>

          {/* Interactive Drawer */}
          <Drawer
            isOpen={isDrawerOpen}
            onClose={() => setIsDrawerOpen(false)}
            title="Mobile Bottom Sheet"
            description="Slide-up drawer with mobile grab handle."
            footer={
              <Button variant="secondary" className="w-full" onClick={() => setIsDrawerOpen(false)}>
                Close Sheet
              </Button>
            }
          >
            <p className="text-sm text-foreground-muted">
              Mobile action sheet ready for Phase 4.
            </p>
          </Drawer>
        </div>
      )}
    </div>
  );
};

export default App;
