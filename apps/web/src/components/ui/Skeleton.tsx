import React from 'react';
import { cn } from '@/lib/utils';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className,
  variant = 'rectangular',
  ...props
}) => {
  const variants = {
    text: 'h-4 w-full rounded-md',
    circular: 'rounded-full',
    rectangular: 'rounded-xl',
    card: 'h-28 w-full rounded-xl',
  };

  return (
    <div
      aria-busy="true"
      className={cn(
        'animate-pulse bg-surface-subtle border border-border/50',
        variants[variant],
        className
      )}
      {...props}
    />
  );
};
