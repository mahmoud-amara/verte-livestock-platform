import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  Camera,
  CheckCircle2,
  Database,
  Scale,
  ScanLine,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useVerte } from '../context/VerteContext';
import { StatusBadge } from '../components/StatusBadge';
import { VerteLogo } from '../components/VerteLogo';

type DateRangeKey = '7D' | '30D' | '60D' | 'ALL';

const SPECIES_COLORS: Record<string, string> = {
  Cattle: '#23613F',
  Sheep: '#4FBE74',
  Goat: '#8DC69F',
};

export const DashboardPage: React.FC = () => {
  const { animals, alerts, camera, settings, navigate, toggleResolveAlert } = useVerte();
  const [dateRange, setDateRange] = useState<DateRangeKey>('60D');

  const stats = useMemo(() => {
    const totalAnimals = animals.length;
    const monitoredCount = animals.filter((a) => a.monitored).length;
    const avgWeight =
      animals.reduce((sum, a) => sum + a.currentWeightKg, 0) / Math.max(1, totalAnimals);

    const adgs = animals.map((a) => {
      if (a.scans.length < 2) return 0;
      const first = a.scans[0];
      const last = a.scans[a.scans.length - 1];
      const days = Math.max(
        1,
        (new Date(last.timestamp).getTime() - new Date(first.timestamp).getTime()) /
          (1000 * 60 * 60 * 24)
      );
      return (last.estimatedWeightKg - first.estimatedWeightKg) / days;
    });
    const avgDailyGain = adgs.reduce((s, v) => s + v, 0) / Math.max(1, adgs.length);

    const attentionCount = animals.filter(
      (a) =>
        a.healthStatus !== 'Normal' ||
        a.growthStatus === 'Weight Loss' ||
        a.growthStatus === 'Slow Growth'
    ).length;

    return {
      totalAnimals,
      monitoredCount,
      avgWeight: avgWeight.toFixed(1),
      avgDailyGain: avgDailyGain.toFixed(2),
      attentionCount,
    };
  }, [animals]);

  // Livestock growth overview chart series
  const growthSeries = useMemo(() => {
    const cutoffDays =
      dateRange === '7D' ? 14 : dateRange === '30D' ? 35 : dateRange === '60D' ? 65 : 365;
    const now = new Date('2026-12-02T23:59:59Z').getTime();

    const buckets = new Map<string, { cattle: number[]; small: number[] }>();
    animals.forEach((a) => {
      a.scans.forEach((s) => {
        const ts = new Date(s.timestamp).getTime();
        const diffDays = (now - ts) / (1000 * 60 * 60 * 24);
        if (diffDays > cutoffDays) return;
        const dayKey = s.timestamp.slice(0, 10);
        if (!buckets.has(dayKey)) buckets.set(dayKey, { cattle: [], small: [] });
        const b = buckets.get(dayKey)!;
        if (a.species === 'Cattle') b.cattle.push(s.estimatedWeightKg);
        else b.small.push(s.estimatedWeightKg);
      });
    });

    return Array.from(buckets.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, vals]) => ({
        date: date.slice(5),
        cattleAvg: vals.cattle.length
          ? Number((vals.cattle.reduce((s, v) => s + v, 0) / vals.cattle.length).toFixed(1))
          : null,
        smallRuminantAvg: vals.small.length
          ? Number((vals.small.reduce((s, v) => s + v, 0) / vals.small.length).toFixed(1))
          : null,
      }));
  }, [animals, dateRange]);

  // Weight distribution histogram
  const weightDistribution = useMemo(() => {
    const brackets = [
      { label: '< 100 kg', min: 0, max: 99.9, count: 0 },
      { label: '100–350 kg', min: 100, max: 350, count: 0 },
      { label: '351–450 kg', min: 350.1, max: 450, count: 0 },
      { label: '451–550 kg', min: 450.1, max: 550, count: 0 },
      { label: '> 550 kg', min: 550.1, max: 2000, count: 0 },
    ];
    animals.forEach((a) => {
      const b = brackets.find(
        (br) => a.currentWeightKg >= br.min && a.currentWeightKg <= br.max
      );
      if (b) b.count += 1;
    });
    return brackets;
  }, [animals]);

  // Animal category distribution
  const categoryDistribution = useMemo(() => {
    const counts: Record<string, number> = { Cattle: 0, Sheep: 0, Goat: 0 };
    animals.forEach((a) => {
      counts[a.species] = (counts[a.species] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [animals]);

  const recentAlerts = useMemo(() => alerts.slice(0, 4), [alerts]);

  const kpiCards = [
    {
      label: 'Registered Animals',
      value: stats.totalAnimals.toString(),
      sub: 'Across Cattle, Sheep & Goats',
      icon: Database,
      accent: 'text-[#23613F] bg-[#E6F4EA]',
    },
    {
      label: 'Currently Monitored',
      value: stats.monitoredCount.toString(),
      sub: `Feeding Gate Camera: ${camera.status}`,
      icon: Camera,
      accent: 'text-[#23613F] bg-[#E6F4EA]',
    },
    {
      label: 'Avg Estimated Weight',
      value: `${stats.avgWeight} kg`,
      sub: 'Simulated 2D RGB regression',
      icon: Scale,
      accent: 'text-[#23613F] bg-[#E6F4EA]',
    },
    {
      label: 'Avg Daily Weight Gain',
      value: `+${stats.avgDailyGain} kg/d`,
      sub: 'Herd mean over active window',
      icon: TrendingUp,
      accent: 'text-[#1F6338] bg-[#D9EAD3]',
    },
    {
      label: 'Requiring Attention',
      value: stats.attentionCount.toString(),
      sub: 'Slow growth or weight drop',
      icon: AlertTriangle,
      accent: 'text-[#A82C21] bg-[#FDECEB]',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="rounded-2xl bg-[#23613F] text-[#FAF5EE] p-6 sm:p-8 shadow-sm border border-[#1A4B30]">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A4B30] border border-white/10 text-xs font-semibold text-[#D9EAD3]">
              <span className="w-2 h-2 rounded-full bg-[#4FBE74]" />
              Feeding Gate RGB Intelligence • Prototype Environment
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#FAF5EE]">
              Welcome back, {settings.managerName}
            </h2>
            <p className="text-sm sm:text-base text-[#D9EAD3]/90 leading-relaxed">
              Monitor non-contact livestock weight estimates from the fixed{' '}
              <span className="font-semibold text-white">Feeding Gate</span> camera, track daily
              growth velocity, and spot early anomalies across{' '}
              <span className="font-semibold text-white">{settings.farmName}</span> without
              physical weighing scales.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => navigate('ai-analysis')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#4FBE74] hover:bg-[#3FA963] text-[#143622] font-semibold text-sm transition"
              >
                <ScanLine className="w-4 h-4" />
                Open AI Weight Estimation
              </button>
              <button
                onClick={() => navigate('livestock')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1A4B30] hover:bg-[#143B25] border border-white/15 text-[#FAF5EE] font-medium text-sm transition"
              >
                Browse Livestock ({stats.totalAnimals})
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4">
            <div className="bg-[#1A4B30] border border-white/10 rounded-xl p-3.5 flex items-center gap-3">
              <VerteLogo variant="light" size="sm" />
              <div className="h-8 w-px bg-white/15" />
              <div className="text-xs">
                <div className="text-[#D9EAD3]/75">Feeding Gate Camera</div>
                <div className="font-semibold text-[#4FBE74]">{camera.status}</div>
              </div>
            </div>

            {/* Date Filter */}
            <div className="flex items-center gap-1.5 bg-[#1A4B30] border border-white/10 rounded-lg p-1">
              <Calendar className="w-3.5 h-3.5 text-[#D9EAD3] ml-2 mr-1" />
              {(['7D', '30D', '60D', 'ALL'] as DateRangeKey[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setDateRange(key)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                    dateRange === key
                      ? 'bg-[#4FBE74] text-[#143622]'
                      : 'text-[#D9EAD3] hover:bg-white/10'
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5 Balanced KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white rounded-xl border border-[#E4DACB] p-4 flex flex-col justify-between hover:border-[#23613F]/40 transition"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-[#576B5E] leading-snug">
                  {kpi.label}
                </span>
                <span className={`p-2 rounded-lg ${kpi.accent}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3">
                <div className="text-2xl font-bold text-[#1B3224] tabular-nums">
                  {kpi.value}
                </div>
                <div className="text-[11px] text-[#576B5E] mt-1">{kpi.sub}</div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Primary Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Livestock Growth Overview */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E4DACB] p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[#1B3224]">
                Livestock Growth Overview
              </h3>
              <p className="text-xs text-[#576B5E]">
                Average estimated weight progression (kg) from Feeding Gate captures ({dateRange})
              </p>
            </div>
            <button
              onClick={() => navigate('analytics')}
              className="text-xs font-semibold text-[#23613F] hover:underline inline-flex items-center gap-1"
            >
              Full Analytics <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthSeries}>
                <defs>
                  <linearGradient id="cattleGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#23613F" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#23613F" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="smallGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4FBE74" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4FBE74" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE4D5" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#576B5E' }} />
                <YAxis tick={{ fontSize: 12, fill: '#576B5E' }} unit=" kg" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF5EE',
                    borderColor: '#E4DACB',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="cattleAvg"
                  name="Cattle Avg (kg)"
                  stroke="#23613F"
                  strokeWidth={2.5}
                  fill="url(#cattleGrad)"
                  connectNulls
                />
                <Area
                  type="monotone"
                  dataKey="smallRuminantAvg"
                  name="Sheep & Goat Avg (kg)"
                  stroke="#4FBE74"
                  strokeWidth={2.5}
                  fill="url(#smallGrad)"
                  connectNulls
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Animal Category Distribution */}
        <div className="bg-white rounded-xl border border-[#E4DACB] p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1B3224]">
              Animal Category Distribution
            </h3>
            <p className="text-xs text-[#576B5E]">
              Registered herd breakdown by species
            </p>
          </div>
          <div className="h-56 my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={4}
                >
                  {categoryDistribution.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={SPECIES_COLORS[entry.name] || '#23613F'}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF5EE',
                    borderColor: '#E4DACB',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#EDE4D5]">
            {categoryDistribution.map((cat) => (
              <div key={cat.name} className="text-center">
                <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#576B5E]">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: SPECIES_COLORS[cat.name] }}
                  />
                  {cat.name}
                </div>
                <div className="text-base font-bold text-[#1B3224] mt-0.5">
                  {cat.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Balanced Secondary Row: Weight Distribution + Recent Alerts + Farm Performance Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Weight Distribution */}
        <div className="bg-white rounded-xl border border-[#E4DACB] p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1B3224]">
              Weight Distribution
            </h3>
            <p className="text-xs text-[#576B5E] mb-4">
              Headcount across current estimated weight brackets
            </p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weightDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE4D5" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#576B5E' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#576B5E' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF5EE',
                    borderColor: '#E4DACB',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Animals" fill="#23613F" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Alerts & Notifications */}
        <div className="bg-white rounded-xl border border-[#E4DACB] p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[#1B3224]">
                Recent Alerts &amp; Notifications
              </h3>
              <p className="text-xs text-[#576B5E]">Prioritized herd attention feed</p>
            </div>
            <button
              onClick={() => navigate('alerts')}
              className="text-xs font-semibold text-[#23613F] hover:underline"
            >
              View All
            </button>
          </div>
          <div className="space-y-3 flex-1">
            {recentAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded-lg border transition ${
                  alert.resolved
                    ? 'bg-[#FAF5EE]/60 border-[#EDE4D5] opacity-70'
                    : 'bg-[#FAF5EE] border-[#E4DACB]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => navigate('animal-profile', alert.animalId)}
                    className="text-xs font-bold text-[#23613F] hover:underline"
                  >
                    {alert.animalId} • {alert.category}
                  </button>
                  <StatusBadge label={alert.resolved ? 'Resolved' : alert.severity} />
                </div>
                <p className="text-xs text-[#576B5E] mt-1.5 line-clamp-2">
                  {alert.description}
                </p>
                {!alert.resolved && (
                  <button
                    onClick={() => toggleResolveAlert(alert.id)}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#23613F] hover:text-[#1A4B30]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Mark Resolved
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Farm Performance Summary */}
        <div className="bg-white rounded-xl border border-[#E4DACB] p-5 flex flex-col justify-between space-y-4">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1B3224]">
              Farm Performance Summary
            </h3>
            <p className="text-xs text-[#576B5E]">
              Key operational &amp; single-gate monitoring indicators
            </p>
          </div>

          <div className="space-y-3 flex-1">
            <div className="p-3.5 rounded-xl bg-[#FAF5EE] border border-[#E4DACB] flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[#E6F4EA] text-[#23613F]">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] text-[#576B5E]">Optimal Growth Rate</div>
                <div className="text-base font-bold text-[#1B3224]">
                  {Math.round(
                    (animals.filter(
                      (a) => a.growthStatus === 'Optimal' || a.growthStatus === 'Target Reached'
                    ).length /
                      Math.max(1, animals.length)) *
                      100
                  )}
                  % of Registered Herd
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF5EE] border border-[#E4DACB] flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[#E6F4EA] text-[#23613F]">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] text-[#576B5E]">Market Readiness (&ge;95% Target)</div>
                <div className="text-base font-bold text-[#1B3224]">
                  {animals.filter((a) => a.currentWeightKg >= a.targetMarketWeightKg * 0.95).length}{' '}
                  Animals Ready Soon
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF5EE] border border-[#E4DACB] flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[#E6F4EA] text-[#23613F]">
                <Camera className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] text-[#576B5E]">Primary Monitoring Point</div>
                <div className="text-sm font-bold text-[#1B3224]">
                  {camera.location} ({camera.status})
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate('cameras')}
            className="w-full py-2.5 rounded-lg bg-[#23613F] hover:bg-[#1A4B30] text-[#FAF5EE] text-xs font-semibold transition"
          >
            View Feeding Gate Camera Feed &rarr;
          </button>
        </div>
      </section>
    </div>
  );
};
