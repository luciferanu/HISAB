import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  prefixIcon?: React.ReactNode;
  suffixIcon?: React.ReactNode;
  prefixText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      error,
      helperText,
      prefixIcon,
      suffixIcon,
      prefixText,
      disabled,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1.5 text-left">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold uppercase tracking-wider text-foreground-muted"
          >
            {label}
            {props.required && <span className="text-danger ml-0.5">*</span>}
          </label>
        )}

        <div className="relative flex items-center">
          {prefixIcon && (
            <div className="absolute left-3.5 flex items-center pointer-events-none text-foreground-muted">
              {prefixIcon}
            </div>
          )}

          {prefixText && (
            <div className="absolute left-3.5 flex items-center pointer-events-none font-semibold text-foreground-muted text-sm">
              {prefixText}
            </div>
          )}

          <input
            id={inputId}
            ref={ref}
            disabled={disabled}
            className={cn(
              'w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-surface text-foreground border rounded-xl transition-all duration-150 placeholder:text-foreground-subtle',
              'focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20',
              'disabled:bg-surface-subtle disabled:opacity-60 disabled:cursor-not-allowed',
              prefixIcon ? 'pl-10' : prefixText ? 'pl-8' : '',
              suffixIcon || error ? 'pr-10' : '',
              error
                ? 'border-danger focus:border-danger focus:ring-danger/20'
                : 'border-border hover:border-border-strong',
              className
            )}
            {...props}
          />

          {error ? (
            <div className="absolute right-3.5 flex items-center pointer-events-none text-danger">
              <AlertCircle className="w-4 h-4" />
            </div>
          ) : (
            suffixIcon && (
              <div className="absolute right-3.5 flex items-center text-foreground-muted">
                {suffixIcon}
              </div>
            )
          )}
        </div>

        {error ? (
          <p className="text-xs text-danger font-medium flex items-center gap-1">
            {error}
          </p>
        ) : helperText ? (
          <p className="text-xs text-foreground-muted">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
