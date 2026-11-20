import { useState, useMemo, useEffect } from 'react';
import { Project } from '@hisab/shared';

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
    fields: [],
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
    fields: [],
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
    fields: [],
  },
];

export type ProjectSortOption = 'updated_desc' | 'spend_desc' | 'spend_asc' | 'name_asc';

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const stored = localStorage.getItem('hisab_projects');
      if (stored) {
        return JSON.parse(stored);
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
  };
}
