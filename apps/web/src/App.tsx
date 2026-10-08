import React, { useState } from 'react';
import {
  Button,
  Input,
  Select,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Skeleton,
  Modal,
  Drawer,
  EmptyState,
  ThemeToggle,
  useToast,
} from './components/ui';
import {
  Plus,
  Search,
  Sparkles,
  Calendar,
  CreditCard,
  Building,
  ArrowRight,
  SlidersHorizontal,
  FolderPlus,
  Layers,
  CheckCircle,
} from 'lucide-react';
import { formatCurrency } from './lib/utils';

export const App: React.FC = () => {
  const toast = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [currencyValue, setCurrencyValue] = useState('8500');
  const [selectedCategory, setSelectedCategory] = useState('events');
  const [activeTab, setActiveTab] = useState<'overview' | 'components'>('overview');

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-surface/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo & Tagline */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg shadow-subtle tracking-tight">
              H
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-tight text-base sm:text-lg">HISAB</span>
                <Badge variant="primary" size="sm">Phase 1</Badge>
              </div>
              <p className="text-[11px] text-foreground-muted hidden sm:block">
                Every expense. One simple place.
              </p>
            </div>
          </div>

          {/* Actions & Theme */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => setIsModalOpen(true)}
              className="hidden sm:inline-flex"
            >
              New Project
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-12">
        {/* Hero Section */}
        <section className="space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-subtle text-primary text-xs font-semibold tracking-wide">
            <Sparkles className="w-3.5 h-3.5" />
            <span>DESIGN SYSTEM & UI FOUNDATION</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-foreground">
            Polished, Accessible & Mobile-First
          </h1>
          <p className="text-sm sm:text-base text-foreground-muted max-w-2xl leading-relaxed">
            The foundation for HISAB. Built with an Indigo/Slate visual language, strict 8px spacing,
            high-contrast Inter typography, and dedicated dark mode.
          </p>

          {/* Interactive Mode Pills */}
          <div className="flex items-center gap-2 pt-2">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'overview'
                  ? 'bg-primary text-primary-foreground shadow-subtle'
                  : 'bg-surface-subtle text-foreground-muted hover:text-foreground'
              }`}
            >
              Fintech Cards Preview
            </button>
            <button
              onClick={() => setActiveTab('components')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'components'
                  ? 'bg-primary text-primary-foreground shadow-subtle'
                  : 'bg-surface-subtle text-foreground-muted hover:text-foreground'
              }`}
            >
              Component Library Showcase
            </button>
          </div>
        </section>

        {activeTab === 'overview' ? (
          <>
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
                  toast.success(
                    'Expense Recorded',
                    '₹8,500 for Decoration added to Durga Puja 2026'
                  )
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
                onClick={() => setActiveTab('components')}
                className="p-4 flex flex-col justify-between"
              >
                <div className="w-9 h-9 rounded-lg bg-warning-subtle text-warning flex items-center justify-center mb-2">
                  <SlidersHorizontal className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">UI Primitives</p>
                  <p className="text-[11px] text-foreground-muted">Inspect full design system</p>
                </div>
              </Card>
            </section>

            {/* Financial Project Cards Preview */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">
                    Active Projects (Card Architecture)
                  </h2>
                  <p className="text-xs text-foreground-muted">
                    Realistic fintech cards displaying dynamic figures and status badges.
                  </p>
                </div>
                <Badge variant="neutral" size="sm">3 Projects</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Project 1 */}
                <Card interactive className="group flex flex-col justify-between">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">🪔</span>
                      <Badge variant="primary" dot size="sm">Active</Badge>
                    </div>
                    <CardTitle className="mt-3 group-hover:text-primary transition-colors">
                      Durga Puja 2026
                    </CardTitle>
                    <CardDescription>
                      Annual committee celebrations and pandal logistics
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider font-semibold text-foreground-muted">
                        Total Spent
                      </p>
                      <p className="text-2xl font-bold font-mono tabular-nums text-foreground">
                        {formatCurrency(148520)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-xs text-foreground-muted border-t border-border pt-2.5">
                      <span>38 records</span>
                      <span className="font-medium">10 Oct – 15 Oct</span>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <span className="text-xs text-foreground-muted">8 custom fields</span>
                    <ArrowRight className="w-4 h-4 text-primary group-hover:translate-x-1 transition-transform" />
                  </CardFooter>
                </Card>

                {/* Project 2 */}
                <Card interactive className="group flex flex-col justify-between">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">✈️</span>
                      <Badge variant="success" dot size="sm">Planned</Badge>
                    </div>
                    <CardTitle className="mt-3 group-hover:text-primary transition-colors">
                      Goa Trip 2026
                    </CardTitle>
                    <CardDescription>
                      Friends vacation, villa booking, vehicle rentals & fuel
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider font-semibold text-foreground-muted">
                        Total Spent
                      </p>
                      <p className="text-2xl font-bold font-mono tabular-nums text-foreground">
                        {formatCurrency(42500)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-xs text-foreground-muted border-t border-border pt-2.5">
                      <span>17 records</span>
                      <span className="font-medium">22 Nov – 27 Nov</span>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <span className="text-xs text-foreground-muted">5 custom fields</span>
                    <ArrowRight className="w-4 h-4 text-primary group-hover:translate-x-1 transition-transform" />
                  </CardFooter>
                </Card>

                {/* Project 3 */}
                <Card interactive className="group flex flex-col justify-between">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">🏠</span>
                      <Badge variant="neutral" dot size="sm">Monthly</Badge>
                    </div>
                    <CardTitle className="mt-3 group-hover:text-primary transition-colors">
                      Household Expenses
                    </CardTitle>
                    <CardDescription>
                      Groceries, utilities, domestic maintenance & supplies
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider font-semibold text-foreground-muted">
                        Total Spent
                      </p>
                      <p className="text-2xl font-bold font-mono tabular-nums text-foreground">
                        {formatCurrency(18230)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-xs text-foreground-muted border-t border-border pt-2.5">
                      <span>24 records</span>
                      <span className="font-medium">October 2026</span>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <span className="text-xs text-foreground-muted">6 custom fields</span>
                    <ArrowRight className="w-4 h-4 text-primary group-hover:translate-x-1 transition-transform" />
                  </CardFooter>
                </Card>
              </div>
            </section>

            {/* Mobile Record Card Preview Showcase */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">
                    Mobile Record Card Design
                  </h2>
                  <p className="text-xs text-foreground-muted">
                    High-priority visual hierarchy: prominent amount, readable vendor, and status tags.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Card interactive className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-sm text-foreground">
                        Decoration Materials & Lighting
                      </h4>
                      <p className="text-xs text-foreground-muted flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3.5 h-3.5" /> 10 Oct 2026
                      </p>
                    </div>
                    <span className="text-lg font-bold font-mono tabular-nums text-foreground">
                      ₹8,500
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border text-xs">
                    <span className="flex items-center gap-1 text-foreground-muted">
                      <Building className="w-3.5 h-3.5" /> XYZ Florists
                    </span>
                    <span className="text-foreground-subtle">•</span>
                    <span className="flex items-center gap-1 text-foreground-muted">
                      <CreditCard className="w-3.5 h-3.5" /> UPI
                    </span>
                    <Badge variant="success" size="sm" className="ml-auto">
                      Paid by Rahul
                    </Badge>
                  </div>
                </Card>

                <Card interactive className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-sm text-foreground">
                        Sound System & Stage Setup
                      </h4>
                      <p className="text-xs text-foreground-muted flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3.5 h-3.5" /> 11 Oct 2026
                      </p>
                    </div>
                    <span className="text-lg font-bold font-mono tabular-nums text-foreground">
                      ₹24,000
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border text-xs">
                    <span className="flex items-center gap-1 text-foreground-muted">
                      <Building className="w-3.5 h-3.5" /> SoundWave Audio
                    </span>
                    <span className="text-foreground-subtle">•</span>
                    <span className="flex items-center gap-1 text-foreground-muted">
                      <CreditCard className="w-3.5 h-3.5" /> Bank Transfer
                    </span>
                    <Badge variant="warning" size="sm" className="ml-auto">
                      Advance 50%
                    </Badge>
                  </div>
                </Card>
              </div>
            </section>

            {/* Skeleton Loading Demo */}
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  Skeleton Loading States
                </h2>
                <p className="text-xs text-foreground-muted">
                  Smooth, unobtrusive pulse animation matching our slate color tokens.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <Skeleton variant="circular" className="w-8 h-8" />
                      <Skeleton className="w-16 h-5 rounded-md" />
                    </div>
                    <Skeleton className="w-3/4 h-5" />
                    <Skeleton className="w-1/2 h-3" />
                    <div className="pt-4 space-y-2 border-t border-border">
                      <Skeleton className="w-24 h-6" />
                      <Skeleton className="w-full h-3" />
                    </div>
                  </Card>
                ))}
              </div>
            </section>

            {/* Empty State Component Demo */}
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  Empty State Architecture
                </h2>
                <p className="text-xs text-foreground-muted">
                  Warm, action-oriented empty states that prevent user confusion.
                </p>
              </div>

              <EmptyState
                icon={<FolderPlus className="w-7 h-7" />}
                title="No expenses recorded yet"
                description="Start recording your event expenses or choose from customizable templates to get organized."
                action={{
                  label: '+ Add First Expense',
                  onClick: () => setIsModalOpen(true),
                }}
                secondaryAction={{
                  label: 'Browse Templates',
                  onClick: () =>
                    toast.info('Templates Catalog', 'Available in Phase 3 of development'),
                }}
              />
            </section>
          </>
        ) : (
          /* Detailed Component Library Showcase */
          <div className="space-y-10">
            {/* Buttons Showcase */}
            <section className="space-y-4">
              <div>
                <h3 className="text-base font-semibold text-foreground">Button Variants & States</h3>
                <p className="text-xs text-foreground-muted">
                  Accessible keyboard navigation, tactile press animation, and loading spinners.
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

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button size="sm">Small (32px)</Button>
                <Button size="md">Medium (40px)</Button>
                <Button size="lg">Large (48px)</Button>
                <Button size="icon" variant="outline" aria-label="Settings">
                  <SlidersHorizontal className="w-4 h-4" />
                </Button>
              </div>
            </section>

            {/* Inputs & Form Controls */}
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

                <Input
                  label="Bill Number"
                  placeholder="e.g. INV-2026-09"
                  error="Bill number is required for tax deduction"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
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

                <Select
                  label="Payment Method"
                  options={[
                    { value: 'upi', label: 'UPI (GPay / PhonePe / Paytm)' },
                    { value: 'cash', label: 'Cash Payment' },
                    { value: 'card', label: 'Credit / Debit Card' },
                    { value: 'bank', label: 'Net Banking' },
                  ]}
                />
              </div>
            </section>

            {/* Badges Showcase */}
            <section className="space-y-4">
              <div>
                <h3 className="text-base font-semibold text-foreground">Badges & Tags</h3>
                <p className="text-xs text-foreground-muted">
                  Semantic status markers for payments, categories, and workflow stages.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary" dot>Primary Status</Badge>
                <Badge variant="success" dot>Paid / Cleared</Badge>
                <Badge variant="warning" dot>Pending Approval</Badge>
                <Badge variant="danger" dot>Overdue / Disputed</Badge>
                <Badge variant="neutral">Neutral Tag</Badge>
                <Badge variant="outline">Outline Badge</Badge>
              </div>
            </section>

            {/* Toast Triggers */}
            <section className="space-y-4">
              <div>
                <h3 className="text-base font-semibold text-foreground">Toast Notification System</h3>
                <p className="text-xs text-foreground-muted">
                  Auto-dismissing alerts with accessible icons and messages.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => toast.success('Saved to Google Drive', 'Project revision 14 committed')}
                >
                  Success Toast
                </Button>
                <Button
                  variant="outline"
                  onClick={() => toast.error('Connection Failed', 'Unable to reach Google Drive API')}
                >
                  Error Toast
                </Button>
                <Button
                  variant="outline"
                  onClick={() => toast.warning('Unsaved Changes', 'Please save your records before leaving')}
                >
                  Warning Toast
                </Button>
                <Button
                  variant="outline"
                  onClick={() => toast.info('New Field Added', 'Column "Vendor" is now available')}
                >
                  Info Toast
                </Button>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-border py-8 text-center text-xs text-foreground-muted">
        <p>HISAB — Every expense. One simple place.</p>
        <p className="mt-1 text-[11px] text-foreground-subtle">
          Phase 1: Design System & Monorepo Foundation Completed
        </p>
      </footer>

      {/* Interactive Modal Component Demo */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Project"
        description="Configure your expense project and dynamic schema."
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setIsModalOpen(false);
                toast.success('Project Created', 'Durga Puja 2026 initialized with 8 dynamic fields');
              }}
            >
              Continue
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Project Name"
            placeholder="e.g. Durga Puja 2026, Goa Trip"
            defaultValue="Durga Puja 2026"
            required
          />
          <Select
            label="Category Template"
            defaultValue="events"
            options={[
              { value: 'events', label: '🪔 Committee / Events' },
              { value: 'travel', label: '✈️ Travel & Vacation' },
              { value: 'household', label: '🏠 Household Budget' },
              { value: 'custom', label: '➕ Custom Field Schema' },
            ]}
          />
          <div className="p-3 rounded-xl bg-surface-subtle border border-border text-xs space-y-1">
            <p className="font-semibold text-foreground">Default Columns Included:</p>
            <p className="text-foreground-muted">
              Expense, Amount, Date, Category, Vendor, Bill Number, Paid By, Payment Method, Notes
            </p>
          </div>
        </div>
      </Modal>

      {/* Interactive Mobile Drawer Component Demo */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title="What are you tracking today?"
        description="Continue where you left off or create a new project."
        footer={
          <Button variant="secondary" className="w-full" onClick={() => setIsDrawerOpen(false)}>
            Close Sheet
          </Button>
        }
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
              Continue where you left off
            </p>
            <div className="space-y-2">
              {[
                { name: 'Durga Puja 2026', amount: '₹1,48,520', icon: '🪔' },
                { name: 'Goa Trip', amount: '₹42,500', icon: '✈️' },
              ].map((p, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setIsDrawerOpen(false);
                    toast.info(`Opening ${p.name}`);
                  }}
                  className="flex items-center justify-between p-3 rounded-xl bg-surface-subtle border border-border hover:border-primary/50 cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">{p.icon}</span>
                    <span className="text-sm font-semibold">{p.name}</span>
                  </div>
                  <span className="font-mono tabular-nums text-sm font-bold text-foreground">
                    {p.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
              Create New from Template
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { name: 'Travel', icon: '✈️' },
                { name: 'Household', icon: '🏠' },
                { name: 'Vehicle', icon: '🚗' },
                { name: 'Custom', icon: '➕' },
              ].map((t, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setIsDrawerOpen(false);
                    setIsModalOpen(true);
                  }}
                  className="flex items-center gap-2 p-2.5 rounded-xl border border-border hover:bg-surface-subtle text-left transition-all"
                >
                  <span>{t.icon}</span>
                  <span className="text-xs font-medium">{t.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Drawer>
    </div>
  );
};

export default App;
