import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useVerte } from '../context/VerteContext';
import { StatusBadge } from '../components/StatusBadge';

export const AnalyticsPage: React.FC = () => {
  const { animals, navigate } = useVerte();

  const [speciesFilter, setSpeciesFilter] = useState('ALL');
  const [breedFilter, setBreedFilter] = useState('ALL');
  const [animalFilter, setAnimalFilter] = useState('ALL');
  const [dateWindow, setDateWindow] = useState<'14D' | '30D' | '60D'>('60D');

  const breeds = useMemo(
    () => Array.from(new Set(animals.map((a) => a.breed))).sort(),
    [animals]
  );

  const filtered = useMemo(() => {
    return animals.filter((a) => {
      if (speciesFilter !== 'ALL' && a.species !== speciesFilter) return false;
      if (breedFilter !== 'ALL' && a.breed !== breedFilter) return false;
      if (animalFilter !== 'ALL' && a.id !== animalFilter) return false;
      return true;
    });
  }, [animals, speciesFilter, breedFilter, animalFilter]);

  const enriched = useMemo(() => {
    return filtered.map((a) => {
      const first = a.scans[0];
      const last = a.scans[a.scans.length - 1];
      const days = Math.max(
        1,
        (new Date(last.timestamp).getTime() - new Date(first.timestamp).getTime()) /
          (1000 * 60 * 60 * 24)
      );
      const totalGain = last.estimatedWeightKg - first.estimatedWeightKg;
      const dailyGain = totalGain / days;
      return {
        ...a,
        dailyGain: Number(dailyGain.toFixed(2)),
        weeklyGain: Number((dailyGain * 7).toFixed(2)),
        monthlyGain: Number((dailyGain * 30).toFixed(1)),
        totalGain: Number(totalGain.toFixed(1)),
      };
    });
  }, [filtered]);

  const summary = useMemo(() => {
    const count = Math.max(1, enriched.length);
    const avgDaily = enriched.reduce((s, a) => s + a.dailyGain, 0) / count;
    const avgWeekly = enriched.reduce((s, a) => s + a.weeklyGain, 0) / count;
    const avgMonthly = enriched.reduce((s, a) => s + a.monthlyGain, 0) / count;
    const avgWeight = enriched.reduce((s, a) => s + a.currentWeightKg, 0) / count;
    return {
      avgDaily: avgDaily.toFixed(2),
      avgWeekly: avgWeekly.toFixed(2),
      avgMonthly: avgMonthly.toFixed(1),
      avgWeight: avgWeight.toFixed(1),
    };
  }, [enriched]);

  // Growth trend series
  const trendData = useMemo(() => {
    const cutoff = dateWindow === '14D' ? 16 : dateWindow === '30D' ? 35 : 65;
    const now = new Date('2026-12-02T23:59:59Z').getTime();
    const map = new Map<string, number[]>();

    filtered.forEach((a) => {
      a.scans.forEach((s) => {
        const diff = (now - new Date(s.timestamp).getTime()) / (1000 * 60 * 60 * 24);
        if (diff > cutoff) return;
        const key = s.timestamp.slice(5, 10);
        if (!map.has(key)) map.set(key, []);
        map.get(key)!.push(s.estimatedWeightKg);
      });
    });

    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, vals]) => ({
        date,
        avgWeight: Number((vals.reduce((s, v) => s + v, 0) / vals.length).toFixed(1)),
      }));
  }, [filtered, dateWindow]);

  // Breed comparison
  const breedChart = useMemo(() => {
    const map = new Map<string, number[]>();
    enriched.forEach((a) => {
      if (!map.has(a.breed)) map.set(a.breed, []);
      map.get(a.breed)!.push(a.dailyGain);
    });
    return Array.from(map.entries()).map(([breed, vals]) => ({
      breed,
      dailyGain: Number((vals.reduce((s, v) => s + v, 0) / vals.length).toFixed(2)),
    }));
  }, [enriched]);

  // Age-group comparison
  const ageGroupChart = useMemo(() => {
    const groups = [
      { group: '6–12 mo', min: 0, max: 12, weights: [] as number[], gains: [] as number[] },
      { group: '13–18 mo', min: 13, max: 18, weights: [] as number[], gains: [] as number[] },
      { group: '19+ mo', min: 19, max: 200, weights: [] as number[], gains: [] as number[] },
    ];
    enriched.forEach((a) => {
      const g = groups.find((gr) => a.ageMonths >= gr.min && a.ageMonths <= gr.max);
      if (g) {
        g.weights.push(a.currentWeightKg);
        g.gains.push(a.dailyGain);
      }
    });
    return groups.map((g) => ({
      group: g.group,
      avgWeight: g.weights.length
        ? Number((g.weights.reduce((s, v) => s + v, 0) / g.weights.length).toFixed(1))
        : 0,
      avgDailyGain: g.gains.length
        ? Number((g.gains.reduce((s, v) => s + v, 0) / g.gains.length).toFixed(2))
        : 0,
    }));
  }, [enriched]);

  // Weight distribution
  const weightDist = useMemo(() => {
    const brackets = [
      { label: '<100 kg', min: 0, max: 99.9, count: 0 },
      { label: '100-350', min: 100, max: 350, count: 0 },
      { label: '351-450', min: 350.1, max: 450, count: 0 },
      { label: '451-550', min: 450.1, max: 550, count: 0 },
      { label: '>550 kg', min: 550.1, max: 2000, count: 0 },
    ];
    enriched.forEach((a) => {
      const b = brackets.find((br) => a.currentWeightKg >= br.min && a.currentWeightKg <= br.max);
      if (b) b.count += 1;
    });
    return brackets;
  }, [enriched]);

  const ranked = useMemo(
    () => [...enriched].sort((a, b) => b.dailyGain - a.dailyGain),
    [enriched]
  );

  const slowGrowthAnimals = useMemo(
    () => enriched.filter((a) => a.growthStatus === 'Slow Growth'),
    [enriched]
  );

  const weightLossAnimals = useMemo(
    () => enriched.filter((a) => a.growthStatus === 'Weight Loss' || a.dailyGain < 0),
    [enriched]
  );

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-[#E4DACB] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <select
          value={dateWindow}
          onChange={(e) => setDateWindow(e.target.value as '14D' | '30D' | '60D')}
          className="px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm font-medium"
        >
          <option value="14D">Last 14 Days</option>
          <option value="30D">Last 30 Days</option>
          <option value="60D">Last 60 Days</option>
        </select>
        <select
          value={speciesFilter}
          onChange={(e) => setSpeciesFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm font-medium"
        >
          <option value="ALL">All Species</option>
          <option value="Cattle">Cattle</option>
          <option value="Sheep">Sheep</option>
          <option value="Goat">Goat</option>
        </select>
        <select
          value={breedFilter}
          onChange={(e) => setBreedFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm font-medium"
        >
          <option value="ALL">All Breeds</option>
          {breeds.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
        <select
          value={animalFilter}
          onChange={(e) => setAnimalFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm font-medium"
        >
          <option value="ALL">All Animals (Herd Average)</option>
          {animals.map((a) => (
            <option key={a.id} value={a.id}>
              {a.id} — {a.name}
            </option>
          ))}
        </select>
      </div>

      {/* Gain Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Average Herd Weight', val: `${summary.avgWeight} kg`, sub: `${enriched.length} animals in scope` },
          { label: 'Daily Weight Gain', val: `${Number(summary.avgDaily) >= 0 ? '+' : ''}${summary.avgDaily} kg/day`, sub: 'Mean simulated ADG' },
          { label: 'Weekly Weight Gain', val: `${Number(summary.avgWeekly) >= 0 ? '+' : ''}${summary.avgWeekly} kg/wk`, sub: '7-day projected rate' },
          { label: 'Monthly Weight Gain', val: `${Number(summary.avgMonthly) >= 0 ? '+' : ''}${summary.avgMonthly} kg/mo`, sub: '30-day projected rate' },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-[#E4DACB] p-4">
            <div className="text-xs font-semibold text-[#576B5E]">{card.label}</div>
            <div className="text-2xl font-bold text-[#1B3224] mt-1 tabular-nums">{card.val}</div>
            <div className="text-[11px] text-[#576B5E] mt-1">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-[#E4DACB] p-5">
          <h3 className="font-display text-lg font-bold text-[#1B3224]">
            Growth Trend ({animalFilter === 'ALL' ? 'Filtered Herd Average' : animalFilter})
          </h3>
          <p className="text-xs text-[#576B5E] mb-4">Mean estimated weight over selected window</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE4D5" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#576B5E' }} />
                <YAxis unit=" kg" tick={{ fontSize: 12, fill: '#576B5E' }} domain={['auto', 'auto']} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="avgWeight"
                  name="Avg Weight (kg)"
                  stroke="#23613F"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#4FBE74' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E4DACB] p-5">
          <h3 className="font-display text-lg font-bold text-[#1B3224]">Breed Comparison</h3>
          <p className="text-xs text-[#576B5E] mb-4">Average daily weight gain (kg/day) by breed</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={breedChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE4D5" />
                <XAxis dataKey="breed" tick={{ fontSize: 11, fill: '#576B5E' }} />
                <YAxis unit=" kg" tick={{ fontSize: 12, fill: '#576B5E' }} />
                <Tooltip />
                <Bar dataKey="dailyGain" name="ADG (kg/d)" fill="#4FBE74" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E4DACB] p-5">
          <h3 className="font-display text-lg font-bold text-[#1B3224]">Age-Group Comparison</h3>
          <p className="text-xs text-[#576B5E] mb-4">Mean weight across age cohorts</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ageGroupChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE4D5" />
                <XAxis dataKey="group" tick={{ fontSize: 12, fill: '#576B5E' }} />
                <YAxis unit=" kg" tick={{ fontSize: 12, fill: '#576B5E' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="avgWeight" name="Avg Weight (kg)" fill="#23613F" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E4DACB] p-5">
          <h3 className="font-display text-lg font-bold text-[#1B3224]">Weight Distribution</h3>
          <p className="text-xs text-[#576B5E] mb-4">Animal count per weight bracket</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weightDist}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE4D5" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#576B5E' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#576B5E' }} />
                <Tooltip />
                <Bar dataKey="count" name="Animals" fill="#3D8B5E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Rankings & Watchlists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Growth Performance Ranking */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E4DACB] p-5">
          <div className="flex items-center gap-2 mb-3">
            <Award className="w-4 h-4 text-[#23613F]" />
            <h3 className="font-display text-lg font-bold text-[#1B3224]">
              Growth Performance Ranking
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E4DACB] text-[11px] uppercase text-[#576B5E]">
                  <th className="py-2 pr-2">#</th>
                  <th className="py-2 px-2">Animal</th>
                  <th className="py-2 px-2">Current</th>
                  <th className="py-2 px-2">Daily Gain</th>
                  <th className="py-2 px-2">Monthly Est.</th>
                  <th className="py-2 pl-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE4D5]">
                {ranked.slice(0, 8).map((a, idx) => (
                  <tr
                    key={a.id}
                    onClick={() => navigate('animal-profile', a.id)}
                    className="hover:bg-[#FAF5EE] cursor-pointer"
                  >
                    <td className="py-2.5 pr-2 font-bold text-[#576B5E]">{idx + 1}</td>
                    <td className="py-2.5 px-2">
                      <span className="font-bold text-[#23613F]">{a.id}</span>{' '}
                      <span className="text-[#1B3224]">{a.name}</span>
                      <span className="block text-[11px] text-[#576B5E]">{a.breed}</span>
                    </td>
                    <td className="py-2.5 px-2 font-semibold tabular-nums">
                      {a.currentWeightKg} kg
                    </td>
                    <td className="py-2.5 px-2 font-bold text-[#1F6338] tabular-nums">
                      +{a.dailyGain} kg/d
                    </td>
                    <td className="py-2.5 px-2 tabular-nums">+{a.monthlyGain} kg</td>
                    <td className="py-2.5 pl-2">
                      <StatusBadge label={a.growthStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Slow Growth & Weight Loss Watchlists */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-[#E4DACB] p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#A82C21]">
              <TrendingDown className="w-4 h-4" />
              Unexpected Weight Loss ({weightLossAnimals.length})
            </div>
            {weightLossAnimals.length === 0 ? (
              <p className="text-xs text-[#576B5E]">No animals with weight loss in selection.</p>
            ) : (
              weightLossAnimals.map((a) => (
                <button
                  key={a.id}
                  onClick={() => navigate('animal-profile', a.id)}
                  className="w-full text-left p-2.5 rounded-lg bg-[#FDECEB]/60 border border-[#F2C3BE] flex items-center justify-between hover:bg-[#FDECEB]"
                >
                  <div>
                    <div className="text-xs font-bold text-[#1B3224]">
                      {a.id} ({a.name})
                    </div>
                    <div className="text-[11px] text-[#A82C21]">
                      {a.dailyGain} kg/day • {a.currentWeightKg} kg
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#A82C21]" />
                </button>
              ))
            )}
          </div>

          <div className="bg-white rounded-xl border border-[#E4DACB] p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#9A5B00]">
              <AlertTriangle className="w-4 h-4" />
              Slow Growth Cohort ({slowGrowthAnimals.length})
            </div>
            {slowGrowthAnimals.length === 0 ? (
              <p className="text-xs text-[#576B5E]">No slow-growth animals in selection.</p>
            ) : (
              slowGrowthAnimals.map((a) => (
                <button
                  key={a.id}
                  onClick={() => navigate('animal-profile', a.id)}
                  className="w-full text-left p-2.5 rounded-lg bg-[#FEF3DC]/70 border border-[#F3D8A2] flex items-center justify-between hover:bg-[#FEF3DC]"
                >
                  <div>
                    <div className="text-xs font-bold text-[#1B3224]">
                      {a.id} ({a.name})
                    </div>
                    <div className="text-[11px] text-[#9A5B00]">
                      +{a.dailyGain} kg/day • {a.breed}
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#9A5B00]" />
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
