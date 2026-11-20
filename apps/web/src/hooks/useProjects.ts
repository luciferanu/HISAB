import { useState, useMemo, useEffect } from 'react';
import { Project, ProjectField } from '@hisab/shared';

// Initial realistic default projects from specification
const INITIAL_PROJECTS: Project[] = [
  {
    id: 'prj_durga_puja_2026',
    name: 'Durga Puja 2026',
    description: 'Community committee pandal, bhog, lighting and cultural event expenses',
    category: 'Events',
    icon: '🪔',
    startDate: '2026-10-10',
    endDate: '2026-10-15',
    currencySymbol: '₹',
    recordCount: 38,
    totalExpense: 148520,
    createdAt: '2026-09-01T10:00:00Z',
    updatedAt: '2026-10-15T18:30:00Z',
    fields: [
      { id: 'fld_dp_expense', name: 'Expense', key: 'expense', type: 'text', required: true, order: 0, isPrimaryTitle: true, isVisible: true },
      { id: 'fld_dp_amount', name: 'Amount', key: 'amount', type: 'currency', required: true, order: 1, isPrimaryAmount: true, isVisible: true, currencySymbol: '₹' },
      { id: 'fld_dp_date', name: 'Date', key: 'date', type: 'date', required: true, order: 2, isVisible: true },
      { id: 'fld_dp_cat', name: 'Category', key: 'category', type: 'dropdown', required: false, order: 3, isVisible: true, options: [
        { id: 'opt_decor', label: 'Decoration & Flowers' },
        { id: 'opt_bhog', label: 'Bhog / Catering' },
        { id: 'opt_sound', label: 'Sound & Lighting' },
        { id: 'opt_priest', label: 'Puja Samagri & Priest' },
        { id: 'opt_logistics', label: 'Transport & Logistics' },
      ]},
      { id: 'fld_dp_vendor', name: 'Vendor', key: 'vendor', type: 'text', required: false, order: 4, isVisible: true },
      { id: 'fld_dp_bill', name: 'Bill Number', key: 'bill_number', type: 'text', required: false, order: 5, isVisible: true },
      { id: 'fld_dp_paidby', name: 'Paid By', key: 'paid_by', type: 'text', required: false, order: 6, isVisible: true },
      { id: 'fld_dp_method', name: 'Payment Method', key: 'payment_method', type: 'dropdown', required: false, order: 7, isVisible: true, options: [
        { id: 'opt_upi', label: 'UPI' },
        { id: 'opt_cash', label: 'Cash' },
        { id: 'opt_cheque', label: 'Bank / Cheque' },
      ]},
      { id: 'fld_dp_transport', name: 'Transport Vehicle', key: 'transport_vehicle', type: 'text', required: false, order: 8, isVisible: true },
      { id: 'fld_dp_notes', name: 'Notes', key: 'notes', type: 'longtext', required: false, order: 9, isVisible: true },
    ],
  },
  {
    id: 'prj_goa_trip_2026',
    name: 'Goa Trip',
    description: 'Friends vacation, beach villa, scooter rentals, fuel and water sports',
    category: 'Travel',
    icon: '✈️',
    startDate: '2026-11-22',
    endDate: '2026-11-27',
    currencySymbol: '₹',
    recordCount: 17,
    totalExpense: 42500,
    createdAt: '2026-09-15T12:00:00Z',
    updatedAt: '2026-10-12T14:20:00Z',
    fields: [
      { id: 'fld_gt_item', name: 'Item', key: 'item', type: 'text', required: true, order: 0, isPrimaryTitle: true, isVisible: true },
      { id: 'fld_gt_amount', name: 'Amount', key: 'amount', type: 'currency', required: true, order: 1, isPrimaryAmount: true, isVisible: true, currencySymbol: '₹' },
      { id: 'fld_gt_date', name: 'Date', key: 'date', type: 'date', required: true, order: 2, isVisible: true },
      { id: 'fld_gt_cat', name: 'Category', key: 'category', type: 'dropdown', required: false, order: 3, isVisible: true, options: [
        { id: 'opt_stay', label: 'Villa / Stay' },
        { id: 'opt_food', label: 'Dining & Drinks' },
        { id: 'opt_transport', label: 'Scooter & Fuel' },
        { id: 'opt_watersports', label: 'Water Sports' },
      ]},
      { id: 'fld_gt_paidby', name: 'Paid By', key: 'paid_by', type: 'text', required: false, order: 4, isVisible: true },
      { id: 'fld_gt_method', name: 'Payment Method', key: 'payment_method', type: 'dropdown', required: false, order: 5, isVisible: true, options: [
        { id: 'opt_upi', label: 'UPI' },
        { id: 'opt_card', label: 'Card' },
        { id: 'opt_cash', label: 'Cash' },
      ]},
      { id: 'fld_gt_notes', name: 'Notes', key: 'notes', type: 'longtext', required: false, order: 6, isVisible: true },
    ],
  },
  {
    id: 'prj_household_monthly',
    name: 'Household',
    description: 'Monthly groceries, maid salary, electricity, gas, broadband and maintenance',
    category: 'Household',
    icon: '🏠',
    startDate: '2026-10-01',
    endDate: '2026-10-31',
    currencySymbol: '₹',
    recordCount: 24,
    totalExpense: 18230,
    createdAt: '2026-10-01T08:00:00Z',
    updatedAt: '2026-10-14T20:15:00Z',
    fields: [
      { id: 'fld_hh_item', name: 'Item', key: 'item', type: 'text', required: true, order: 0, isPrimaryTitle: true, isVisible: true },
      { id: 'fld_hh_amount', name: 'Amount', key: 'amount', type: 'currency', required: true, order: 1, isPrimaryAmount: true, isVisible: true, currencySymbol: '₹' },
      { id: 'fld_hh_date', name: 'Date', key: 'date', type: 'date', required: true, order: 2, isVisible: true },
      { id: 'fld_hh_cat', name: 'Category', key: 'category', type: 'dropdown', required: false, order: 3, isVisible: true, options: [
        { id: 'opt_groceries', label: 'Groceries' },
        { id: 'opt_utilities', label: 'Utilities & Bills' },
        { id: 'opt_help', label: 'Domestic Help / Maid' },
        { id: 'opt_maintenance', label: 'Home Repairs' },
      ]},
      { id: 'fld_hh_paidby', name: 'Paid By', key: 'paid_by', type: 'text', required: false, order: 4, isVisible: true },
      { id: 'fld_hh_method', name: 'Payment Method', key: 'payment_method', type: 'dropdown', required: false, order: 5, isVisible: true, options: [
        { id: 'opt_upi', label: 'UPI' },
        { id: 'opt_cash', label: 'Cash' },
        { id: 'opt_bank', label: 'Bank Transfer' },
      ]},
      { id: 'fld_hh_notes', name: 'Notes', key: 'notes', type: 'longtext', required: false, order: 6, isVisible: true },
    ],
  },
];

export type ProjectSortOption = 'updated_desc' | 'spend_desc' | 'spend_asc' | 'name_asc';

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const stored = localStorage.getItem('hisab_projects');
      if (stored) {
        const parsed: Project[] = JSON.parse(stored);
        // Ensure default fields are present if loaded from older storage
        if (parsed.length > 0 && parsed[0].fields && parsed[0].fields.length > 0) {
          return parsed;
        }
      }
    } catch {}
    return INITIAL_PROJECTS;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<ProjectSortOption>('updated_desc');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('hisab_projects', JSON.stringify(projects));
    } catch {}
  }, [projects]);

  // Extract unique categories for filter tabs
  const categories = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => set.add(p.category));
    return ['all', ...Array.from(set)];
  }, [projects]);

  // Total spending across all projects
  const totalPortfolioSpend = useMemo(() => {
    return projects.reduce((acc, p) => acc + p.totalExpense, 0);
  }, [projects]);

  // Filtered and sorted projects
  const filteredProjects = useMemo(() => {
    return projects
      .filter((project) => {
        const matchesCategory =
          selectedCategory === 'all' ||
          project.category.toLowerCase() === selectedCategory.toLowerCase();

        const query = searchQuery.trim().toLowerCase();
        const matchesQuery =
          !query ||
          project.name.toLowerCase().includes(query) ||
          (project.description && project.description.toLowerCase().includes(query)) ||
          project.category.toLowerCase().includes(query);

        return matchesCategory && matchesQuery;
      })
      .sort((a, b) => {
        if (sortBy === 'updated_desc') {
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        }
        if (sortBy === 'spend_desc') {
          return b.totalExpense - a.totalExpense;
        }
        if (sortBy === 'spend_asc') {
          return a.totalExpense - b.totalExpense;
        }
        if (sortBy === 'name_asc') {
          return a.name.localeCompare(b.name);
        }
        return 0;
      });
  }, [projects, searchQuery, selectedCategory, sortBy]);

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const addProject = (project: Project) => {
    setProjects((prev) => [project, ...prev]);
  };

  const updateProjectFields = (projectId: string, fields: ProjectField[]) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === projectId) {
          return {
            ...p,
            fields,
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      })
    );
  };

  return {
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
    isLoading,
    setIsLoading,
    deleteProject,
    addProject,
    updateProjectFields,
  };
}
