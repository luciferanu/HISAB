import React from 'react';
import { Card } from '../ui/Card';
import { BUILT_IN_TEMPLATES, ProjectTemplate } from '@hisab/shared';
import {
  Plane,
  Home,
  Sparkles,
  Car,
  GraduationCap,
  Briefcase,
  PartyPopper,
  Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface TemplateCatalogProps {
  onSelectTemplate: (template: ProjectTemplate) => void;
  selectedTemplateId?: string;
}

const TEMPLATE_ICONS: Record<string, React.ReactNode> = {
  Plane: <Plane className="w-5 h-5" />,
  Home: <Home className="w-5 h-5" />,
  Sparkles: <Sparkles className="w-5 h-5" />,
  Car: <Car className="w-5 h-5" />,
  GraduationCap: <GraduationCap className="w-5 h-5" />,
  Briefcase: <Briefcase className="w-5 h-5" />,
  PartyPopper: <PartyPopper className="w-5 h-5" />,
  Plus: <Plus className="w-5 h-5" />,
};

// Subtle icon tint backgrounds for modern fintech feel
const TEMPLATE_COLOR_CLASSES: Record<string, { bg: string; text: string }> = {
  tpl_travel: { bg: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200/60 dark:border-blue-900/40', text: 'text-blue-600 dark:text-blue-400' },
  tpl_household: { bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/60 dark:border-emerald-900/40', text: 'text-emerald-600 dark:text-emerald-400' },
  tpl_events: { bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200/60 dark:border-amber-900/40', text: 'text-amber-600 dark:text-amber-400' },
  tpl_education: { bg: 'bg-violet-50 dark:bg-violet-950/40 border-violet-200/60 dark:border-violet-900/40', text: 'text-violet-600 dark:text-violet-400' },
  tpl_vehicle: { bg: 'bg-cyan-50 dark:bg-cyan-950/40 border-cyan-200/60 dark:border-cyan-900/40', text: 'text-cyan-600 dark:text-cyan-400' },
  tpl_business: { bg: 'bg-slate-100 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/60', text: 'text-slate-700 dark:text-slate-300' },
  tpl_family: { bg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200/60 dark:border-rose-900/40', text: 'text-rose-600 dark:text-rose-400' },
  tpl_custom: { bg: 'bg-primary-subtle border-primary/20', text: 'text-primary' },
};

export const TemplateCatalog: React.FC<TemplateCatalogProps> = ({
  onSelectTemplate,
  selectedTemplateId,
}) => {
  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm sm:text-base font-semibold text-foreground tracking-tight">
            Start from a Template
          </h2>
          <p className="text-xs text-foreground-muted">
            Choose a pre-configured schema or build custom columns
          </p>
        </div>
      </div>

      {/* Responsive Grid: 2 columns on mobile, 4 on tablet, 8 on wide desktop */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 sm:gap-3">
        {BUILT_IN_TEMPLATES.map((template) => {
          const isSelected = selectedTemplateId === template.id;
          const color = TEMPLATE_COLOR_CLASSES[template.id] || {
            bg: 'bg-surface-subtle',
            text: 'text-foreground',
          };

          return (
            <Card
              key={template.id}
              interactive
              onClick={() => onSelectTemplate(template)}
              className={cn(
                'p-3 sm:p-3.5 flex flex-col justify-between items-start text-left min-h-[108px] transition-all duration-150',
                isSelected && 'ring-2 ring-primary border-primary bg-primary-subtle/30'
              )}
            >
              <div
                className={cn(
                  'w-9 h-9 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-105',
                  color.bg,
                  color.text
                )}
              >
                {TEMPLATE_ICONS[template.icon] || <Sparkles className="w-5 h-5" />}
              </div>

              <div className="mt-2.5 w-full">
                <p className="text-xs sm:text-sm font-semibold text-foreground tracking-tight truncate">
                  {template.title}
                </p>
                <p className="text-[11px] text-foreground-muted truncate">
                  {template.subtitle}
                </p>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
