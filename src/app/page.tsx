'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight, Users, Package, ShieldCheck, Clock3, Plus,
  Sparkles, Search, AlertCircle, CheckCircle2, RefreshCw,
  MessageSquareText, CalendarClock, Activity
} from 'lucide-react';
import { Header } from '@/components/layout/header';
import { getProducts } from '@/lib/services/products';
import { getLeads } from '@/lib/services/leads';
import { getApprovals } from '@/lib/services/approvals';
import { getActivityLogs } from '@/lib/services/activity-logs';
import { Product, Lead, ActivityLog } from '@/types/database';
import { ApprovalRequest } from '@/types/approval';

type LoadState = 'loading' | 'ready' | 'error';

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(date);
}

function MetricCard({
  label, value, detail, icon: Icon, tone, href
}: {
  label: string; value: string | number; detail: string;
  icon: React.ElementType; tone: 'blue' | 'amber' | 'green' | 'violet'; href: string;
}) {
  const tones = {
    blue: 'bg-blue-400/10 text-blue-300',
    amber: 'bg-amber-400/10 text-amber-300',
    green: 'bg-emerald-400/10 text-emerald-300',
    violet: 'bg-violet-400/10 text-violet-300',
  };
  return (
    <Link href={href} className="group rounded-xl border border-kria-border bg-kria-card p-4 transition-all hover:-translate-y-0.5 hover:border-slate-600">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <span className={`rounded-lg p-2 ${tones[tone]}`}><Icon className="h-4 w-4" /></span>
      </div>
      <div className="mt-4 flex items-end justify-between">
        <span className="text-3xl font-semibold tracking-tight text-white tabular-nums">{value}</span>
        <ArrowUpRight className="mb-1 h-4 w-4 text-slate-600 transition-colors group-hover:text-slate-200" />
      </div>
      <p className="mt-1 text-[11px] text-slate-500">{detail}</p>
    </Link>
  );
}

export default function OverviewPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [state, setState] = useState<LoadState>('loading');
  const [sourceLive, setSourceLive] = useState({ products: false, leads: false, approvals: false, activity: false });
  const [loadError, setLoadError] = useState('');

  async function loadDashboard() {
    setState('loading');
    setLoadError('');
    try {
      const [productResult, leadResult, approvalResult, activityResult] = await Promise.all([
        getProducts(), getLeads(), getApprovals(), getActivityLogs()
      ]);
      setProducts(productResult.data);
      setLeads(leadResult.data);
      setApprovals(approvalResult.data);
      setActivities(activityResult.data);
      setSourceLive({
        products: productResult.isLive,
        leads: leadResult.isLive,
        approvals: approvalResult.isLive,
        activity: activityResult.isLive,
      });
      const errors = [productResult.error, leadResult.error, approvalResult.error, activityResult.error].filter(Boolean);
      if (errors.length) setLoadError(errors.join(' · '));
      setState('ready');
    } catch {
      setLoadError('We could not load the workspace data. Try refreshing.');
      setState('error');
    }
  }

  useEffect(() => { void loadDashboard(); }, []);

  const pendingApprovals = useMemo(() => approvals.filter(item => item.status === 'pending'), [approvals]);
  const newLeads = useMemo(() => leads.filter(lead => lead.status === 'new'), [leads]);
  const followUpsDue = useMemo(() => leads.filter(lead => {
    if (!lead.follow_up_date || ['won', 'lost'].includes(lead.status)) return false;
    return new Date(lead.follow_up_date).getTime() <= Date.now();
  }), [leads]);
  const activeProducts = useMemo(() => products.filter(product => product.status === 'active'), [products]);
  const allLive = Object.values(sourceLive).every(Boolean);

  return (
    <>
      <Header title="Overview" subtitle="Your business, priorities and approvals in one place" />
      <main className="mx-auto w-full max-w-[1440px] space-y-7 p-4 sm:p-6 lg:p-8">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-electric-light">KRIA TECH · OWNER WORKSPACE</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">Good to see you.</h2>
            <p className="mt-1 text-sm text-slate-400">Here’s what needs your attention today.</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] ${allLive ? 'border-emerald-500/20 bg-emerald-500/5 text-emerald-300' : 'border-slate-700 bg-slate-800/60 text-slate-300'}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${allLive ? 'bg-emerald-400' : 'bg-slate-400'}`} />
              {state === 'loading' ? 'Syncing workspace' : allLive ? 'Live data connected' : 'Data source status varies'}
            </span>
            <button onClick={() => void loadDashboard()} disabled={state === 'loading'} className="inline-flex items-center gap-2 rounded-lg border border-kria-border bg-kria-card px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:text-white disabled:opacity-50">
              <RefreshCw className={`h-3.5 w-3.5 ${state === 'loading' ? 'animate-spin' : ''}`} /> Refresh
            </button>
          </div>
        </section>

        {loadError && (
          <div role="status" className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div><p className="font-medium">Some workspace data needs attention</p><p className="mt-1 text-amber-200/70">{loadError}</p></div>
          </div>
        )}

        <section aria-label="Business summary" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Total enquiries" value={state === 'loading' ? '—' : leads.length} detail={`${newLeads.length} new enquiries to review`} icon={Users} tone="blue" href="/leads" />
          <MetricCard label="Follow-ups due" value={state === 'loading' ? '—' : followUpsDue.length} detail="Leads with a due follow-up date" icon={CalendarClock} tone="amber" href="/leads" />
          <MetricCard label="Awaiting approval" value={state === 'loading' ? '—' : pendingApprovals.length} detail="Actions paused until you review" icon={ShieldCheck} tone="violet" href="/approvals" />
          <MetricCard label="Active products" value={state === 'loading' ? '—' : activeProducts.length} detail={`${products.length} total catalogue records`} icon={Package} tone="green" href="/products" />
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.35fr_0.85fr]">
          <div className="rounded-xl border border-kria-border bg-kria-card">
            <div className="flex items-center justify-between border-b border-kria-border px-5 py-4">
              <div><h3 className="text-sm font-semibold text-white">Needs your attention</h3><p className="mt-1 text-xs text-slate-500">The next actions to keep business moving</p></div>
              <span className="rounded-md bg-white/[0.04] px-2 py-1 text-[10px] text-slate-400">{pendingApprovals.length + followUpsDue.length + newLeads.length} items</span>
            </div>
            <div className="divide-y divide-kria-border/70">
              <Link href="/approvals" className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-white/[0.025]">
                <span className="rounded-lg bg-violet-400/10 p-2.5 text-violet-300"><ShieldCheck className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-200">Review pending actions</span><span className="mt-0.5 block text-xs text-slate-500">Check AI drafts and external actions before they proceed</span></span>
                <span className="text-sm font-semibold tabular-nums text-white">{state === 'loading' ? '—' : pendingApprovals.length}</span>
                <ArrowUpRight className="h-4 w-4 text-slate-600" />
              </Link>
              <Link href="/leads" className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-white/[0.025]">
                <span className="rounded-lg bg-amber-400/10 p-2.5 text-amber-300"><CalendarClock className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-200">Complete due follow-ups</span><span className="mt-0.5 block text-xs text-slate-500">Reconnect with buyers already in your pipeline</span></span>
                <span className="text-sm font-semibold tabular-nums text-white">{state === 'loading' ? '—' : followUpsDue.length}</span>
                <ArrowUpRight className="h-4 w-4 text-slate-600" />
              </Link>
              <Link href="/leads" className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-white/[0.025]">
                <span className="rounded-lg bg-blue-400/10 p-2.5 text-blue-300"><MessageSquareText className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-slate-200">Qualify new enquiries</span><span className="mt-0.5 block text-xs text-slate-500">Capture buyer requirements and quantity</span></span>
                <span className="text-sm font-semibold tabular-nums text-white">{state === 'loading' ? '—' : newLeads.length}</span>
                <ArrowUpRight className="h-4 w-4 text-slate-600" />
              </Link>
            </div>
            <div className="border-t border-kria-border px-5 py-3">
              <p className="flex items-center gap-2 text-[11px] text-slate-500"><ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> External actions remain paused until a human approves them.</p>
            </div>
          </div>

          <div className="rounded-xl border border-kria-border bg-kria-card">
            <div className="flex items-center justify-between border-b border-kria-border px-5 py-4">
              <div><h3 className="text-sm font-semibold text-white">Quick actions</h3><p className="mt-1 text-xs text-slate-500">Get straight to the work</p></div>
              <Sparkles className="h-4 w-4 text-electric-light" />
            </div>
            <div className="grid grid-cols-2 gap-2 p-4">
              <Link href="/leads" className="group rounded-lg border border-kria-border bg-white/[0.02] p-3 transition-colors hover:border-blue-400/30 hover:bg-blue-400/[0.04]">
                <Plus className="h-4 w-4 text-blue-300" /><span className="mt-3 block text-xs font-semibold text-slate-200">Add enquiry</span><span className="mt-1 block text-[10px] text-slate-500">New buyer lead</span>
              </Link>
              <Link href="/products" className="group rounded-lg border border-kria-border bg-white/[0.02] p-3 transition-colors hover:border-emerald-400/30 hover:bg-emerald-400/[0.04]">
                <Package className="h-4 w-4 text-emerald-300" /><span className="mt-3 block text-xs font-semibold text-slate-200">Manage products</span><span className="mt-1 block text-[10px] text-slate-500">Catalog & pricing</span>
              </Link>
              <Link href="/content" className="group rounded-lg border border-kria-border bg-white/[0.02] p-3 transition-colors hover:border-violet-400/30 hover:bg-violet-400/[0.04]">
                <Sparkles className="h-4 w-4 text-violet-300" /><span className="mt-3 block text-xs font-semibold text-slate-200">Create content</span><span className="mt-1 block text-[10px] text-slate-500">Draft for review</span>
              </Link>
              <Link href="/seo" className="group rounded-lg border border-kria-border bg-white/[0.02] p-3 transition-colors hover:border-amber-400/30 hover:bg-amber-400/[0.04]">
                <Search className="h-4 w-4 text-amber-300" /><span className="mt-3 block text-xs font-semibold text-slate-200">SEO research</span><span className="mt-1 block text-[10px] text-slate-500">Find buyer intent</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <div className="rounded-xl border border-kria-border bg-kria-card">
            <div className="flex items-center justify-between border-b border-kria-border px-5 py-4">
              <div><h3 className="text-sm font-semibold text-white">Approval queue</h3><p className="mt-1 text-xs text-slate-500">Review before any external action</p></div>
              <Link href="/approvals" className="text-xs font-medium text-electric-light hover:text-white">View all <ArrowUpRight className="ml-1 inline h-3 w-3" /></Link>
            </div>
            {state === 'loading' ? <div className="p-6 text-xs text-slate-500">Loading approval requests…</div> : pendingApprovals.length === 0 ? (
              <div className="p-7 text-center"><CheckCircle2 className="mx-auto h-6 w-6 text-emerald-400" /><p className="mt-2 text-sm font-medium text-slate-300">No pending approvals</p><p className="mt-1 text-xs text-slate-500">New requests will appear here when agents prepare actions.</p></div>
            ) : (
              <div className="divide-y divide-kria-border/70">
                {pendingApprovals.slice(0, 4).map(item => (
                  <Link key={item.id} href="/approvals" className="flex items-center gap-3 px-5 py-3.5 hover:bg-white/[0.025]">
                    <span className={`h-2 w-2 rounded-full ${item.risk_level === 'critical' ? 'bg-rose-400' : item.risk_level === 'high' ? 'bg-amber-400' : 'bg-slate-500'}`} />
                    <span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium text-slate-200">{item.title}</span><span className="mt-1 block truncate text-[10px] text-slate-500">{item.destination}</span></span>
                    <span className="text-[10px] uppercase tracking-wide text-slate-500">{item.risk_level}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-kria-border bg-kria-card">
            <div className="flex items-center justify-between border-b border-kria-border px-5 py-4">
              <div><h3 className="text-sm font-semibold text-white">Recent activity</h3><p className="mt-1 text-xs text-slate-500">Latest recorded workspace events</p></div>
              <Link href="/activity" className="text-xs font-medium text-electric-light hover:text-white">Audit trail <ArrowUpRight className="ml-1 inline h-3 w-3" /></Link>
            </div>
            {state === 'loading' ? <div className="p-6 text-xs text-slate-500">Loading recent activity…</div> : activities.length === 0 ? (
              <div className="p-7 text-center"><Activity className="mx-auto h-6 w-6 text-slate-500" /><p className="mt-2 text-sm font-medium text-slate-300">No activity recorded yet</p><p className="mt-1 text-xs text-slate-500">Real events will be listed here as work happens.</p></div>
            ) : (
              <div className="divide-y divide-kria-border/70">
                {activities.slice(0, 4).map(activity => (
                  <div key={activity.id} className="flex items-start gap-3 px-5 py-3.5">
                    <span className="mt-0.5 rounded-lg bg-white/[0.04] p-2 text-slate-400"><Clock3 className="h-3.5 w-3.5" /></span>
                    <span className="min-w-0 flex-1"><span className="block text-xs font-medium text-slate-200">{activity.description}</span><span className="mt-1 block text-[10px] text-slate-500">{activity.actor_type} · {formatDate(activity.created_at)}</span></span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-electric/20 bg-gradient-to-r from-electric/[0.10] via-kria-card to-kria-card p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-electric-light">Current business focus</p>
              <h3 className="mt-2 text-lg font-semibold text-white">Grow bulk magnetic acrylic frame orders</h3>
              <p className="mt-1 text-xs leading-5 text-slate-400">Capture retailer and wedding-photography enquiries, qualify quantities, prepare accurate quotations and follow up. Keep customer-facing dispatch behind owner approval.</p>
            </div>
            <Link href="/leads" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-electric px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-electric-dark">Open sales pipeline <ArrowUpRight className="h-4 w-4" /></Link>
          </div>
        </section>

        {state === 'error' && (
          <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4 text-xs text-rose-200">Dashboard data could not be loaded. Refresh to retry.</div>
        )}
        <p className="text-center text-[10px] text-slate-600">KRIA AI · Owner-controlled operations · No external action without approval</p>
      </main>
    </>
  );
}
