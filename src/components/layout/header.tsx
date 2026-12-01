'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Database, UserCheck, LogOut, Shield } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

export function Header({ title = 'Workspace', subtitle = 'KRIA TECH operations' }: HeaderProps) {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<{ email: string; role: 'owner' | 'staff' }>({
    email: '',
    role: 'staff',
  });

  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')
  );

  useEffect(() => {
    let active = true;
    async function loadUser() {
      if (!isSupabaseConfigured) return;
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!active || !user) return;
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();
        if (!active) return;
        setCurrentUser({
          email: user.email || '',
          role: (profile?.role as 'owner' | 'staff') || 'staff',
        });
      } catch {
        // Keep a safe staff fallback when the session cannot be resolved.
      }
    }
    void loadUser();
    return () => {
      active = false;
    };
  }, [isSupabaseConfigured]);

  async function handleSignOut() {
    if (isSupabaseConfigured) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push('/login');
    router.refresh();
  }

  return (
    <header className="relative lg:sticky lg:top-0 z-30 flex h-16 items-center justify-between border-b border-kria-border bg-kria-900/90 px-4 backdrop-blur-xl sm:px-6">
      <div className="min-w-0 pl-2 lg:pl-0">
        <h1 className="truncate text-sm font-semibold tracking-tight text-white sm:text-base">{title}</h1>
        <p className="mt-0.5 hidden truncate text-xs text-slate-400 sm:block">{subtitle}</p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <div
          className={`hidden items-center gap-2 rounded-full border px-2.5 py-1.5 text-[10px] font-medium sm:flex ${
            isSupabaseConfigured
              ? 'border-emerald-500/20 bg-emerald-500/5 text-emerald-300'
              : 'border-slate-700 bg-slate-800/60 text-slate-400'
          }`}
          title={
            isSupabaseConfigured
              ? 'Supabase environment variables are configured'
              : 'Supabase is not configured'
          }
        >
          <Database className="h-3 w-3" />
          {isSupabaseConfigured ? 'Database configured' : 'Demo / offline'}
        </div>

        <div className="flex items-center gap-2 border-l border-kria-border pl-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-kria-border bg-kria-800 text-slate-300">
            {currentUser.role === 'owner' ? (
              <Shield className="h-4 w-4 text-electric-light" />
            ) : (
              <UserCheck className="h-4 w-4 text-slate-400" />
            )}
          </span>
          <span className="hidden min-w-0 lg:block">
            <span className="block text-xs font-semibold text-slate-200">
              {currentUser.role === 'owner' ? 'Owner' : 'Workspace user'}
            </span>
            <span className="block max-w-[170px] truncate text-[10px] text-slate-400">
              {currentUser.email || 'Session not loaded'}
            </span>
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            title="Sign out"
            aria-label="Sign out"
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
