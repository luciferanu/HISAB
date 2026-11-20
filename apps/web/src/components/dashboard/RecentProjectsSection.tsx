import React from 'react';
import { Project } from '@hisab/shared';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { EmptyState } from '../ui/EmptyState';
import { ProjectSortOption } from '@/hooks/useProjects';
import { formatCurrency } from '@/lib/utils';
import {
  Search,
  Calendar,
  Layers,
  ArrowRight,
  FolderPlus,
  X,
} from 'lucide-react';

export interface RecentProjectsSectionProps {
  projects: Project[];
  allProjectsCount: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: string;
  categories: string[];
  onCategoryChange: (category: string) => void;
  sortBy: ProjectSortOption;
  onSortChange: (sort: ProjectSortOption) => void;
  onSelectProject: (project: Project) => void;
  onCreateProject: () => void;
}

export const RecentProjectsSection: React.FC<RecentProjectsSectionProps> = ({
  projects,
  allProjectsCount,
  searchQuery,
  onSearchChange,
  selectedCategory,
  categories,
  onCategoryChange,
  sortBy,
  onSortChange,
  onSelectProject,
  onCreateProject,
}) => {
  return (
    <div className="space-y-4">
      {/* Header and Controls Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground">
              Recent Projects
            </h2>
            <Badge variant="neutral" size="sm">
              {projects.length}
            </Badge>
          </div>
          <p className="text-xs text-foreground-muted">
            Track, filter, and manage your customizable expense tables
          </p>
        </div>

        {/* Search, Filter & Sort Bar */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-60 min-w-[180px]">
            <Input
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search projects..."
              prefixIcon={<Search className="w-4 h-4 text-foreground-muted" />}
              suffixIcon={
                searchQuery ? (
                  <button
                    onClick={() => onSearchChange('')}
                    className="p-1 hover:text-foreground text-foreground-muted rounded"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : undefined
              }
              className="min-h-[38px] text-xs py-1.5"
            />
          </div>

          {/* Sort Selector */}
          <div className="w-36">
            <Select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as ProjectSortOption)}
              options={[
                { value: 'updated_desc', label: 'Recently Updated' },
                { value: 'spend_desc', label: 'Highest Spend' },
                { value: 'spend_asc', label: 'Lowest Spend' },
                { value: 'name_asc', label: 'Name (A-Z)' },
              ]}
              className="min-h-[38px] text-xs py-1.5"
            />
          </div>
        </div>
      </div>

      {/* Category Filter Pills (if multiple categories exist) */}
      {categories.length > 2 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
          {categories.map((cat) => {
            const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                onClick={() => onCategoryChange(cat)}
                className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all duration-150 capitalize select-none ${
                  isSelected
                    ? 'bg-foreground text-background shadow-subtle'
                    : 'bg-surface border border-border text-foreground-muted hover:text-foreground hover:bg-surface-subtle'
                }`}
              >
                {cat === 'all' ? 'All Projects' : cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Projects Grid / Empty State */}
      {projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {projects.map((project) => (
            <Card
              key={project.id}
              interactive
              onClick={() => onSelectProject(project)}
              className="group flex flex-col justify-between border-border/80 hover:border-primary/40 bg-surface shadow-card transition-all"
            >
              <CardHeader className="p-4 sm:p-5 pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl sm:text-3xl shrink-0 p-1.5 rounded-xl bg-surface-subtle border border-border/60">
                      {project.icon || '📁'}
                    </span>
                    <div className="overflow-hidden">
                      <CardTitle className="text-sm sm:text-base font-bold text-foreground group-hover:text-primary transition-colors truncate">
                        {project.name}
                      </CardTitle>
                      <Badge variant="neutral" size="sm" className="mt-1">
                        {project.category}
                      </Badge>
                    </div>
                  </div>
                </div>

                {project.description && (
                  <CardDescription className="line-clamp-2 mt-2 text-xs">
                    {project.description}
                  </CardDescription>
                )}
              </CardHeader>

              <CardContent className="p-4 sm:p-5 pt-0 space-y-3">
                {/* Total Spend */}
                <div className="pt-2 border-t border-border/60">
                  <p className="text-[10px] uppercase font-semibold text-foreground-muted tracking-wider">
                    Total Expenses
                  </p>
                  <p className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-foreground">
                    {formatCurrency(project.totalExpense, project.currencySymbol)}
                  </p>
                </div>

                {/* Metadata Row: Records & Dates */}
                <div className="flex items-center justify-between text-xs text-foreground-muted">
                  <span className="flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" />
                    <span>{project.recordCount} {project.recordCount === 1 ? 'record' : 'records'}</span>
                  </span>

                  {(project.startDate || project.endDate) && (
                    <span className="flex items-center gap-1 font-medium">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        {project.startDate} {project.endDate ? `– ${project.endDate}` : ''}
                      </span>
                    </span>
                  )}
                </div>
              </CardContent>

              <CardFooter className="p-4 sm:p-5 pt-3 pb-3 border-t border-border/60 bg-surface-subtle/30 text-xs flex items-center justify-between text-foreground-muted">
                <span className="text-[11px]">Open project workspace</span>
                <ArrowRight className="w-4 h-4 text-primary group-hover:translate-x-1 transition-transform" />
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : allProjectsCount > 0 ? (
        // Empty state when search query or filter has no matches
        <EmptyState
          icon={<Search className="w-6 h-6" />}
          title="No matching projects found"
          description={`No projects found matching "${searchQuery}". Try adjusting your keywords or clearing the category filter.`}
          action={{
            label: 'Clear Filters',
            onClick: () => {
              onSearchChange('');
              onCategoryChange('all');
            },
            variant: 'outline',
          }}
          className="my-6"
        />
      ) : (
        // Empty state when user has zero projects in account
        <EmptyState
          icon={<FolderPlus className="w-7 h-7" />}
          title="No projects yet"
          description="Let's create your first one. Choose from a pre-made template or start a custom project with your own columns."
          action={{
            label: '+ Create Project',
            onClick: onCreateProject,
          }}
          className="my-8"
        />
      )}
    </div>
  );
};
