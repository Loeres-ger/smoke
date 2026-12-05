import React, { useEffect, useState } from 'react';
import { api } from '@/api/client';
import {
  Cigarette,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  Users,
  Flag,
  Loader2,
} from 'lucide-react';

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="bg-muted border border-border/60 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-muted-foreground text-sm">{label}</span>
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${accent}`}>
          <Icon size={18} />
        </div>
      </div>
      <p className="text-foreground text-3xl font-semibold">{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [machines, users] = await Promise.all([
          api.entities.VendingMachine.list('-created_date', 500),
          api.entities.User.list().catch(() => []),
        ]);

        const now = Date.now();
        const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;

        const total = machines.length;
        const active = machines.filter((m) => m.review_status === 'active').length;
        const disabled = machines.filter((m) => m.review_status === 'disabled').length;
        const needsReview = machines.filter((m) => m.review_status === 'needs_review').length;
        const newThisWeek = machines.filter((m) => new Date(m.created_date).getTime() >= sevenDaysAgo).length;

        setStats({
          total,
          active,
          disabled,
          needsReview,
          newThisWeek,
          users: users.length,
          openReports: 0,
          reports24h: 0,
          reports7d: 0,
        });
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full p-10">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="p-6 text-muted-foreground">
        Kennzahlen konnten nicht geladen werden.
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-foreground text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Übersicht über Automaten und Nutzer</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard icon={Cigarette} label="Automaten gesamt" value={stats.total} accent="bg-primary/15 text-primary" />
        <StatCard icon={CheckCircle2} label="Aktiv" value={stats.active} accent="bg-primary/15 text-primary" />
        <StatCard icon={HelpCircle} label="Zu überprüfen" value={stats.needsReview} accent="bg-yellow-500/15 text-yellow-600 dark:text-yellow-400" />
        <StatCard icon={XCircle} label="Deaktiviert" value={stats.disabled} accent="bg-red-500/15 text-red-600 dark:text-red-400" />
        <StatCard icon={Clock} label="Neu (7 Tage)" value={stats.newThisWeek} accent="bg-blue-500/15 text-blue-600 dark:text-blue-400" />
        <StatCard icon={Users} label="Registrierte Nutzer" value={stats.users} accent="bg-muted text-foreground/70" />
        <StatCard icon={Flag} label="Offene Meldungen" value={stats.openReports} accent="bg-muted text-muted-foreground" />
        <StatCard icon={Flag} label="Meldungen (24h)" value={stats.reports24h} accent="bg-muted text-muted-foreground" />
        <StatCard icon={Flag} label="Meldungen (7 Tage)" value={stats.reports7d} accent="bg-muted text-muted-foreground" />
      </div>

      <p className="text-muted-foreground/70 text-xs mt-6">
        Meldungs-Kennzahlen werden mit der Meldungs-Funktion in einer späteren Phase verfügbar.
      </p>
    </div>
  );
}