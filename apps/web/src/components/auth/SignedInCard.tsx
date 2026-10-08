import React from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useAuth } from '@/hooks/useAuth';
import { LogOut, CheckCircle2, HardDrive, ArrowRight } from 'lucide-react';

export interface SignedInCardProps {
  onEnterApp?: () => void;
}

export const SignedInCard: React.FC<SignedInCardProps> = ({ onEnterApp }) => {
  const { user, logout, isActionLoading } = useAuth();

  if (!user) return null;

  return (
    <Card className="p-6 sm:p-8 bg-surface border-border shadow-modal rounded-2xl w-full max-w-md mx-auto space-y-6">
      {/* User Header */}
      <div className="flex items-center gap-4">
        {user.picture ? (
          <img
            src={user.picture}
            alt={user.name}
            className="w-14 h-14 rounded-2xl border-2 border-primary/20 shadow-subtle object-cover shrink-0"
          />
        ) : (
          <div className="w-14 h-14 rounded-2xl bg-primary text-primary-foreground font-bold text-xl flex items-center justify-center shrink-0">
            {user.name.charAt(0)}
          </div>
        )}

        <div className="space-y-0.5 overflow-hidden">
          <div className="flex items-center gap-2">
            <h3 className="text-base sm:text-lg font-bold text-foreground truncate">
              {user.name}
            </h3>
            <Badge variant="success" dot size="sm">Active</Badge>
          </div>
          <p className="text-xs text-foreground-muted truncate">{user.email}</p>
        </div>
      </div>

      {/* Session Security Details */}
      <div className="p-4 rounded-xl bg-surface-subtle border border-border space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
          <CheckCircle2 className="w-4 h-4 text-success" />
          <span>Authenticated via Google OAuth 2.0</span>
        </div>
        <p className="text-[11px] text-foreground-muted leading-relaxed">
          Your session is secured with an HttpOnly cookie and server-side encrypted refresh tokens.
        </p>

        <div className="pt-2 border-t border-border/80 flex items-center justify-between text-xs text-foreground-muted">
          <span className="flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-primary" /> Google Drive Link
          </span>
          <span className="font-semibold text-foreground">Authorized</span>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-2.5">
        <Button
          variant="primary"
          className="w-full min-h-[44px]"
          rightIcon={<ArrowRight className="w-4 h-4" />}
          onClick={onEnterApp}
        >
          Proceed to Workspace
        </Button>

        <Button
          variant="outline"
          className="w-full min-h-[44px]"
          leftIcon={<LogOut className="w-4 h-4" />}
          onClick={logout}
          isLoading={isActionLoading}
        >
          Sign Out
        </Button>
      </div>
    </Card>
  );
};
