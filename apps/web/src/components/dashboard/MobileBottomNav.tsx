import React from 'react';
import { Home, FolderGit2, Plus, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface MobileBottomNavProps {
  activeTab: 'home' | 'projects' | 'settings';
  onTabChange: (tab: 'home' | 'projects' | 'settings') => void;
  onOpenCreate: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onTabChange,
  onOpenCreate,
}) => {
  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-lg border-t border-border px-4 py-1.5 flex items-center justify-around shadow-lg safe-bottom"
    >
      {/* Home tab */}
      <button
        onClick={() => onTabChange('home')}
        className={cn(
          'flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-[10px] font-semibold transition-colors',
          activeTab === 'home'
            ? 'text-primary'
            : 'text-foreground-muted hover:text-foreground'
        )}
      >
        <Home className="w-5 h-5" />
        <span>Home</span>
      </button>

      {/* Projects tab */}
      <button
        onClick={() => onTabChange('projects')}
        className={cn(
          'flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-[10px] font-semibold transition-colors',
          activeTab === 'projects'
            ? 'text-primary'
            : 'text-foreground-muted hover:text-foreground'
        )}
      >
        <FolderGit2 className="w-5 h-5" />
        <span>Projects</span>
      </button>

      {/* Primary Floating Action Button (+) */}
      <div className="relative -top-3">
        <button
          onClick={onOpenCreate}
          className="w-13 h-13 w-[52px] h-[52px] rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-card hover:bg-primary-hover active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          aria-label="Create new project or add expense"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>
      </div>

      {/* Settings / Profile tab */}
      <button
        onClick={() => onTabChange('settings')}
        className={cn(
          'flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-[10px] font-semibold transition-colors',
          activeTab === 'settings'
            ? 'text-primary'
            : 'text-foreground-muted hover:text-foreground'
        )}
      >
        <Settings className="w-5 h-5" />
        <span>Settings</span>
      </button>
    </nav>
  );
};
