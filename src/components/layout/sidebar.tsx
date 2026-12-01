'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Bot, Package, Users, Search, PenTool, TrendingUp,
  Megaphone, CheckCircle2, BarChart3, History, Settings, Menu, X,
  BriefcaseBusiness, LineChart, Workflow, ShieldCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_GROUPS = [
  {
    label: 'WORKSPACE',
    items: [
      { label: 'Overview', href: '/', icon: LayoutDashboard },
    ],
  },
  {
    label: 'BUSINESS',
    icon: BriefcaseBusiness,
    items: [
      { label: 'Leads & CRM', href: '/leads', icon: Users },
      { label: 'Products', href: '/products', icon: Package },
    ],
  },
  {
    label: 'GROWTH',
    icon: LineChart,
    items: [
      { label: 'SEO Studio', href: '/seo', icon: Search },
      { label: 'Content Studio', href: '/content', icon: PenTool },
      { label: 'Competitor Research', href: '/competitors', icon: TrendingUp },
      { label: 'Campaigns', href: '/campaigns', icon: Megaphone },
    ],
  },
  {
    label: 'AI & AUTOMATION',
    icon: Workflow,
    items: [
      { label: 'AI Agents', href: '/agents', icon: Bot },
    ],
  },
  {
    label: 'CONTROL',
    icon: ShieldCheck,
    items: [
      { label: 'Approvals', href: '/approvals', icon: CheckCircle2 },
      { label: 'Activity & Audit', href: '/activity', icon: History },
      { label: 'Analytics', href: '/analytics', icon: BarChart3 },
      { label: 'Settings', href: '/settings', icon: Settings },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const navigation = (
    <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
      {NAV_GROUPS.map((group) => (
        <section key={group.label} aria-label={group.label}>
          <p className="px-3 mb-2 text-[10px] font-semibold tracking-[0.16em] text-slate-500">
            {group.label}
          </p>
          <div className="space-y-1">
            {group.items.map((item) => {
              const active = item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(item.href + '/');
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors',
                    active
                      ? 'bg-electric/15 text-white ring-1 ring-inset ring-electric/25'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                  )}
                >
                  <Icon className={cn('h-[17px] w-[17px] shrink-0', active ? 'text-electric-light' : 'text-slate-500')} />
                  <span>{item.label}</span>
                  {item.href === '/approvals' && (
                    <span className="ml-auto rounded-full border border-amber-400/20 bg-amber-400/10 px-1.5 py-0.5 text-[9px] font-semibold text-amber-300">
                      REVIEW
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </nav>
  );

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-kria-border bg-kria-900 px-4 lg:hidden">
        <Link href="/" className="flex items-center gap-2.5" aria-label="KRIA AI home">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-electric text-sm font-black text-white">K</span>
          <span className="text-sm font-bold tracking-wide text-white">KRIA AI</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-lg p-2 text-slate-300 hover:bg-white/5 hover:text-white"
          aria-label="Open navigation"
          aria-expanded={mobileOpen}
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={cn(
        'fixed inset-y-0 left-0 z-[60] flex w-[248px] flex-col border-r border-kria-border bg-[#090E19] transition-transform duration-200 lg:translate-x-0',
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-kria-border px-5">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-electric to-blue-700 text-sm font-black text-white shadow-lg shadow-blue-950/40">K</span>
            <span>
              <span className="block text-sm font-bold tracking-wide text-white">KRIA AI</span>
              <span className="mt-0.5 block text-[10px] text-slate-500">KRIA TECH workspace</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-white/5 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {navigation}

        <div className="shrink-0 border-t border-kria-border p-4">
          <div className="flex items-center gap-2.5 rounded-lg bg-white/[0.03] px-3 py-2.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-xs font-medium text-slate-300">Human approval required</span>
          </div>
        </div>
      </aside>
    </>
  );
}
