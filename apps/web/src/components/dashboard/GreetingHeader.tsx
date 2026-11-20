import React, { useMemo } from 'react';
import { Button } from '../ui/Button';
import { Plus, Wallet } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export interface GreetingHeaderProps {
  userName?: string;
  totalSpend: number;
  projectCount: number;
  onCreateProject: () => void;
}

export const GreetingHeader: React.FC<GreetingHeaderProps> = ({
  userName = 'Friend',
  totalSpend,
  projectCount,
  onCreateProject,
}) => {
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'Good morning';
    if (hour >= 12 && hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const firstName = userName ? userName.split(' ')[0] : 'Friend';

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <span>{greeting}, {firstName}</span>
          <span className="text-xl inline-block animate-pulse">✨</span>
        </h1>
        <p className="text-sm sm:text-base text-foreground-muted">
          What are you keeping track of today?
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* Quick summary stat pill */}
        <div className="hidden md:flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-surface border border-border shadow-subtle text-xs">
          <div className="w-7 h-7 rounded-lg bg-primary-subtle text-primary flex items-center justify-center font-bold">
            <Wallet className="w-3.5 h-3.5" />
          </div>
          <div className="text-left">
            <p className="text-[10px] uppercase font-semibold text-foreground-muted tracking-wider">
              {projectCount} Active {projectCount === 1 ? 'Project' : 'Projects'}
            </p>
            <p className="text-sm font-bold font-mono tabular-nums text-foreground">
              {formatCurrency(totalSpend)}
            </p>
          </div>
        </div>

        {/* Primary Action Button */}
        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={onCreateProject}
          className="shadow-card"
        >
          Create New Project
        </Button>
      </div>
    </div>
  );
};
