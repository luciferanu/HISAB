import React, { useState } from 'react';
import { Card } from '../ui/Card';
import { GoogleSignInButton } from './GoogleSignInButton';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useAuth } from '@/hooks/useAuth';
import { isValidEmail } from '@/services/authApi';
import { ShieldCheck, Lock, HardDrive, AlertCircle, Sparkles, X, ArrowRight } from 'lucide-react';

export const LoginCard: React.FC = () => {
  const { loginWithGoogle, loginWithCredentials, loginWithDemo, isActionLoading, error, clearError } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setLocalError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setLocalError('Please enter a valid email address.');
      return;
    }

    await loginWithCredentials(trimmedName, trimmedEmail);
  };

  const displayError = localError || error;

  return (
    <Card className="p-6 sm:p-8 bg-surface border-border shadow-modal rounded-2xl w-full max-w-md mx-auto space-y-6">
      {/* Header */}
      <div className="space-y-1.5 text-center sm:text-left">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          Welcome to HISAB
        </h2>
        <p className="text-xs sm:text-sm text-foreground-muted leading-relaxed">
          Enter your name and email to access your personal workspace.
        </p>
      </div>

      {/* Error Banner */}
      {displayError && (
        <div className="p-3.5 rounded-xl bg-danger-subtle border border-danger/30 text-danger text-xs flex items-start justify-between gap-2 animate-in fade-in">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="leading-snug font-medium">{displayError}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setLocalError(null);
              clearError();
            }}
            className="text-danger hover:opacity-80 p-0.5 rounded shrink-0"
            aria-label="Dismiss error"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Google Account Sign-In */}
      <div className="space-y-2.5">
        <Input
          label="Your Name (for greeting)"
          type="text"
          placeholder="e.g. Ramesh Sharma"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
        />

        <GoogleSignInButton
          isLoading={isActionLoading}
          onClick={() => {
            setLocalError(null);
            clearError();
            loginWithGoogle(name);
          }}
        />
      </div>

      <div className="relative flex items-center justify-center">
        <div className="border-t border-border w-full" />
        <span className="bg-surface px-3 text-[11px] font-semibold text-foreground-subtle uppercase tracking-wider shrink-0">
          Or Email Sign-In
        </span>
        <div className="border-t border-border w-full" />
      </div>

      {/* Email Form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <Input
          label="Email Address"
          type="email"
          placeholder="e.g. ramesh@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />

        <Button
          type="submit"
          variant="primary"
          className="w-full min-h-[44px]"
          isLoading={isActionLoading}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Continue with Email
        </Button>
      </form>

      <div className="relative flex items-center justify-center">
        <div className="border-t border-border w-full" />
        <span className="bg-surface px-3 text-[11px] font-semibold text-foreground-subtle uppercase tracking-wider shrink-0">
          Or
        </span>
        <div className="border-t border-border w-full" />
      </div>

      <Button
        type="button"
        variant="secondary"
        className="w-full min-h-[44px]"
        onClick={loginWithDemo}
        isLoading={isActionLoading}
        leftIcon={<Sparkles className="w-4 h-4 text-primary" />}
      >
        Try Instant Demo Sign-In
      </Button>

      {/* Privacy & Local-First Guarantee */}
      <div className="pt-4 border-t border-border space-y-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-foreground-muted">
          Local-First & Private
        </p>

        <div className="space-y-2 text-xs text-foreground-muted">
          <div className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-primary shrink-0" />
            <span>Your projects and records are scoped to your email</span>
          </div>
          <div className="flex items-center gap-2">
            <HardDrive className="w-3.5 h-3.5 text-success shrink-0" />
            <span>Works offline with instant local persistence</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-info shrink-0" />
            <span>Zero tracking, zero external servers</span>
          </div>
        </div>
      </div>
    </Card>
  );
};
