import React from 'react';
import { AuthShowcase } from '../components/auth/AuthShowcase';
import { LoginCard } from '../components/auth/LoginCard';
import { SignedInCard } from '../components/auth/SignedInCard';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { Skeleton } from '../components/ui/Skeleton';
import { useAuth } from '@/hooks/useAuth';
import { Shield, Sparkles, CheckCircle2 } from 'lucide-react';

export interface LandingPageProps {
  onEnterApp?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200 flex flex-col justify-between">
      {/* Top Header */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-surface/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo & Tagline */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg shadow-subtle tracking-tight">
              H
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-tight text-base sm:text-lg">HISAB</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-primary-subtle text-primary hidden sm:inline-block">
                  v1.0
                </span>
              </div>
              <p className="text-[11px] text-foreground-muted hidden sm:block">
                Every expense. One simple place.
              </p>
            </div>
          </div>

          {/* Header Controls */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            {isAuthenticated && user && (
              <div className="flex items-center gap-2 pl-2 border-l border-border">
                {user.picture ? (
                  <img
                    src={user.picture}
                    alt={user.name}
                    className="w-8 h-8 rounded-full border border-border"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary-subtle text-primary text-xs font-bold flex items-center justify-center">
                    {user.name.charAt(0)}
                  </div>
                )}
                <span className="text-xs font-semibold text-foreground hidden sm:inline">
                  {user.name.split(' ')[0]}
                </span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Landing & Authentication Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-16 flex-1 w-full">
        {/* Mobile-First Layout: Stacked on mobile, 2-Column on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Brand, Story & Dynamic Expense Showcase */}
          <div className="lg:col-span-7 space-y-8 order-2 lg:order-1">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-border text-xs font-semibold text-foreground-muted shadow-subtle">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span>Next-Generation Record Management</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground leading-[1.15]">
                Every expense. <br />
                <span className="text-primary">One simple place.</span>
              </h1>

              <p className="text-sm sm:text-base text-foreground-muted leading-relaxed max-w-xl">
                Track trips, events, household expenses, projects, and anything else that matters.
                Simple enough for anyone to use, with powerful dynamic custom columns when you need them.
              </p>
            </div>

            {/* Core Value Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl border border-border bg-surface/60 space-y-1">
                <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Dynamic Fields
                </p>
                <p className="text-[11px] text-foreground-muted">
                  Add columns like Vendor, Bill #, or Paid By on the fly.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-border bg-surface/60 space-y-1">
                <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-success" /> Your Google Drive
                </p>
                <p className="text-[11px] text-foreground-muted">
                  Your data stays in your personal Google storage forever.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-border bg-surface/60 space-y-1">
                <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-warning" /> Excel Export
                </p>
                <p className="text-[11px] text-foreground-muted">
                  Audit-ready .xlsx with your exact dynamic columns.
                </p>
              </div>
            </div>

            {/* Visual Showcase */}
            <div className="pt-2">
              <AuthShowcase />
            </div>
          </div>

          {/* Right Column: Authentication Card */}
          <div className="lg:col-span-5 order-1 lg:order-2 w-full lg:sticky lg:top-24">
            {isLoading ? (
              <div className="p-8 rounded-2xl border border-border bg-surface space-y-4 max-w-md mx-auto shadow-modal">
                <Skeleton className="h-6 w-3/4 rounded-md" />
                <Skeleton className="h-4 w-1/2 rounded-md" />
                <Skeleton className="h-12 w-full rounded-xl mt-6" />
                <Skeleton className="h-10 w-full rounded-xl" />
                <div className="pt-4 space-y-2 border-t border-border">
                  <Skeleton className="h-4 w-full rounded-md" />
                  <Skeleton className="h-4 w-5/6 rounded-md" />
                </div>
              </div>
            ) : isAuthenticated ? (
              <SignedInCard onEnterApp={onEnterApp} />
            ) : (
              <LoginCard />
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8 bg-surface/40 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-foreground-muted">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground">HISAB</span>
            <span>•</span>
            <span>Every expense. One simple place.</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span>Google OAuth 2.0 PKCE</span>
            <span>•</span>
            <span>AES-256-GCM Encrypted</span>
            <span>•</span>
            <span>Zero Data Profiling</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
