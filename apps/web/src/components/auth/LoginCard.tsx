import React from 'react';
import { Card } from '../ui/Card';
import { GoogleSignInButton } from './GoogleSignInButton';
import { Button } from '../ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { ShieldCheck, Lock, HardDrive, AlertCircle, Sparkles, X } from 'lucide-react';

export const LoginCard: React.FC = () => {
  const { loginWithGoogle, loginWithDemo, isActionLoading, error, clearError } = useAuth();

  return (
    <Card className="p-6 sm:p-8 bg-surface border-border shadow-modal rounded-2xl w-full max-w-md mx-auto space-y-6">
      {/* Header */}
      <div className="space-y-1.5 text-center sm:text-left">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          Welcome to HISAB
        </h2>
        <p className="text-xs sm:text-sm text-foreground-muted leading-relaxed">
          Sign in to access your projects and records securely.
        </p>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-3.5 rounded-xl bg-danger-subtle border border-danger/30 text-danger text-xs flex items-start justify-between gap-2 animate-in fade-in">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="leading-snug font-medium">{error}</p>
          </div>
          <button
            onClick={clearError}
            className="text-danger hover:opacity-80 p-0.5 rounded shrink-0"
            aria-label="Dismiss error"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Primary OAuth Actions */}
      <div className="space-y-3">
        <GoogleSignInButton
          isLoading={isActionLoading}
          onClick={loginWithGoogle}
        />

        <div className="relative flex items-center justify-center">
          <div className="border-t border-border w-full" />
          <span className="bg-surface px-3 text-[11px] font-semibold text-foreground-subtle uppercase tracking-wider shrink-0">
            Preview & Development
          </span>
          <div className="border-t border-border w-full" />
        </div>

        <Button
          variant="secondary"
          className="w-full min-h-[44px]"
          onClick={loginWithDemo}
          isLoading={isActionLoading}
          leftIcon={<Sparkles className="w-4 h-4 text-primary" />}
        >
          Try Instant Demo Sign-In
        </Button>
      </div>

      {/* Security & Data Sovereignty Guarantee */}
      <div className="pt-4 border-t border-border space-y-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
          Your Privacy & Data Sovereignty
        </p>

        <div className="space-y-2 text-xs text-foreground-muted">
          <div className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-primary shrink-0" />
            <span>256-bit server-side encrypted OAuth tokens</span>
          </div>
          <div className="flex items-center gap-2">
            <HardDrive className="w-3.5 h-3.5 text-success shrink-0" />
            <span>Stored directly in your personal Google Drive</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-info shrink-0" />
            <span>Zero cookies tracking you or selling your records</span>
          </div>
        </div>
      </div>
    </Card>
  );
};
