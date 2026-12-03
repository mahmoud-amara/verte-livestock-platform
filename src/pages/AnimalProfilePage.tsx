import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  Save,
  ScanLine,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useVerte } from '../context/VerteContext';
import { AnimalAvatar } from '../components/AnimalAvatar';
import { StatusBadge } from '../components/StatusBadge';
import { GrowthStatus, HealthObservationStatus } from '../types/verte';

type HistoryGranularity = 'daily' | 'weekly' | 'monthly';

export const AnimalProfilePage: React.FC = () => {
  const {
    animals,
    alerts,
    selectedAnimalId,
    navigate,
    goToScanForAnimal,
    updateAnimal,
    toggleResolveAlert,
  } = useVerte();

  const animal = animals.find((a) => a.id === selectedAnimalId) || animals[0];
  const [granularity, setGranularity] = useState<HistoryGranularity>('daily');
  const [notesDraft, setNotesDraft] = useState(animal.notes);
  const [notesSaved, setNotesSaved] = useState(false);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    name: animal.name,
    breed: animal.breed,
    ageMonths: animal.ageMonths,
    penLocation: animal.penLocation,
    targetMarketWeightKg: animal.targetMarketWeightKg,
    growthStatus: animal.growthStatus,
    healthStatus: animal.healthStatus,
  });

  const openEdit = () => {
    setEditForm({
      name: animal.name,
      breed: animal.breed,
      ageMonths: animal.ageMonths,
      penLocation: animal.penLocation,
      targetMarketWeightKg: animal.targetMarketWeightKg,
      growthStatus: animal.growthStatus,
      healthStatus: animal.healthStatus,
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    updateAnimal(animal.id, editForm);
    setShowEditModal(false);
  };

  const animalAlerts = useMemo(
    () => alerts.filter((al) => al.animalId === animal.id),
    [alerts, animal.id]
  );

  const stats = useMemo(() => {
    const scans = animal.scans;
    const first = scans[0];
    const prev = scans.length > 1 ? scans[scans.length - 2] : scans[0];
    const latest = scans[scans.length - 1];
    const totalGain = latest.estimatedWeightKg - first.estimatedWeightKg;
    const days = Math.max(
      1,
      (new Date(latest.timestamp).getTime() - new Date(first.timestamp).getTime()) /
        (1000 * 60 * 60 * 24)
    );
    const adg = totalGain / days;
    return {
      prevWeight: prev.estimatedWeightKg,
      totalGain: totalGain.toFixed(1),
      adg: adg.toFixed(2),
      latestMeasurements: latest.measurements,
    };
  }, [animal]);

  const chartData = useMemo(() => {
    if (granularity === 'daily') {
      return animal.scans.map((s) => ({
        label: s.timestamp.slice(5, 10),
        weight: s.estimatedWeightKg,
      }));
    }
    if (granularity === 'weekly') {
      const buckets = new Map<string, number[]>();
      animal.scans.forEach((s, i) => {
        const weekKey = `Wk ${Math.floor(i / 2) + 1} (${s.timestamp.slice(5, 10)})`;
        if (!buckets.has(weekKey)) buckets.set(weekKey, []);
        buckets.get(weekKey)!.push(s.estimatedWeightKg);
      });
      return Array.from(buckets.entries()).map(([label, vals]) => ({
        label,
        weight: Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)),
      }));
    }
    // monthly
    const mBuckets = new Map<string, number[]>();
    animal.scans.forEach((s) => {
      const mKey = s.timestamp.slice(0, 7);
      if (!mBuckets.has(mKey)) mBuckets.set(mKey, []);
      mBuckets.get(mKey)!.push(s.estimatedWeightKg);
    });
    return Array.from(mBuckets.entries()).map(([label, vals]) => ({
      label,
      weight: Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)),
    }));
  }, [animal.scans, granularity]);

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('livestock')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E4DACB] text-xs font-semibold text-[#1B3224] hover:bg-[#F2E9DC]"
          >
            <ArrowLeft className="w-4 h-4" />
            All Livestock
          </button>

          <select
            value={animal.id}
            onChange={(e) => {
              navigate('animal-profile', e.target.value);
              const next = animals.find((a) => a.id === e.target.value);
              if (next) setNotesDraft(next.notes);
            }}
            className="px-3 py-2 rounded-lg bg-white border border-[#E4DACB] text-xs font-semibold text-[#1B3224]"
          >
            {animals.map((a) => (
              <option key={a.id} value={a.id}>
                {a.id} — {a.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={openEdit}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#E4DACB] text-xs font-semibold text-[#1B3224] hover:bg-[#F2E9DC]"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Info
          </button>
          <button
            onClick={() => goToScanForAnimal(animal.id)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#4FBE74] hover:bg-[#3FA963] text-[#143622] font-semibold text-xs transition"
          >
            <ScanLine className="w-4 h-4" />
            Add New Scan
          </button>
        </div>
      </div>

      {/* Hero Profile Card */}
      <div className="bg-white rounded-2xl border border-[#E4DACB] p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4">
          <AnimalAvatar
            species={animal.species}
            coatPattern={animal.coatPattern}
            size="lg"
          />
        </div>

        <div className="lg:col-span-8 flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-0.5 rounded-md bg-[#23613F] text-[#FAF5EE] text-xs font-bold">
                  {animal.id}
                </span>
                <StatusBadge label={animal.growthStatus} />
                <StatusBadge label={animal.healthStatus} />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B3224] mt-2">
                {animal.name}
              </h2>
              <p className="text-sm text-[#576B5E]">
                {animal.species} • {animal.breed} • {animal.gender} • {animal.ageMonths} months •{' '}
                {animal.penLocation}
              </p>
            </div>

            <div className="text-right">
              <div className="text-xs text-[#576B5E]">Current Estimated Weight</div>
              <div className="font-display text-3xl font-bold text-[#23613F] tabular-nums">
                {animal.currentWeightKg} kg
              </div>
              <div className="text-xs text-[#576B5E]">
                Target: {animal.targetMarketWeightKg} kg
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#EDE4D5]">
            <div className="p-3 rounded-lg bg-[#FAF5EE]">
              <div className="text-[11px] text-[#576B5E]">Previous Weight</div>
              <div className="text-base font-bold text-[#1B3224] tabular-nums">
                {stats.prevWeight} kg
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#FAF5EE]">
              <div className="text-[11px] text-[#576B5E]">Total Window Gain</div>
              <div className="text-base font-bold text-[#1F6338] tabular-nums">
                {Number(stats.totalGain) >= 0 ? '+' : ''}
                {stats.totalGain} kg
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#FAF5EE]">
              <div className="text-[11px] text-[#576B5E]">Est. Growth Rate</div>
              <div className="text-base font-bold text-[#1B3224] tabular-nums">
                {stats.adg} kg/day
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#FAF5EE]">
              <div className="text-[11px] text-[#576B5E]">Registered</div>
              <div className="text-base font-bold text-[#1B3224] tabular-nums">
                {animal.registrationDate}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Weight History Chart + Latest Body Measurements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E4DACB] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[#1B3224] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#23613F]" />
                Weight History &amp; Growth Timeline
              </h3>
              <p className="text-xs text-[#576B5E]">
                Simulated RGB weight estimates over time
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-[#FAF5EE] border border-[#E4DACB] p-1">
              {(['daily', 'weekly', 'monthly'] as HistoryGranularity[]).map((g) => (
                <button
                  key={g}
                  onClick={() => setGranularity(g)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize transition ${
                    granularity === g
                      ? 'bg-[#23613F] text-white'
                      : 'text-[#576B5E] hover:text-[#1B3224]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE4D5" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#576B5E' }} />
                <YAxis
                  domain={['auto', 'auto']}
                  unit=" kg"
                  tick={{ fontSize: 12, fill: '#576B5E' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF5EE',
                    borderColor: '#E4DACB',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  name="Est. Weight (kg)"
                  stroke="#23613F"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#4FBE74', stroke: '#23613F', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Latest Body Measurements */}
        <div className="bg-white rounded-xl border border-[#E4DACB] p-5 space-y-4">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1B3224]">
              Latest Body Measurements
            </h3>
            <p className="text-xs text-[#576B5E]">
              Estimated from 2D RGB keypoints (not 3D depth)
            </p>
          </div>
          <div className="space-y-2.5">
            {[
              { label: 'Est. Body Length', val: `${stats.latestMeasurements.bodyLengthCm} cm` },
              { label: 'Est. Body Height', val: `${stats.latestMeasurements.bodyHeightCm} cm` },
              { label: 'Est. Chest Width', val: `${stats.latestMeasurements.chestWidthCm} cm` },
              {
                label: 'Visual Body-Size Index',
                val: `${stats.latestMeasurements.visualBodyIndex} / 100`,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between p-3 rounded-lg bg-[#FAF5EE] border border-[#E4DACB]"
              >
                <span className="text-xs font-medium text-[#576B5E]">{item.label}</span>
                <span className="text-sm font-bold text-[#1B3224] tabular-nums">{item.val}</span>
              </div>
            ))}
          </div>

          {/* Notes & Observations */}
          <div className="pt-2 border-t border-[#EDE4D5] space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#576B5E]">
              Notes &amp; Observations
            </label>
            <textarea
              rows={3}
              value={notesDraft}
              onChange={(e) => {
                setNotesDraft(e.target.value);
                setNotesSaved(false);
              }}
              className="w-full p-2.5 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-xs text-[#1B3224]"
            />
            <div className="flex items-center justify-between">
              {notesSaved ? (
                <span className="text-[11px] font-semibold text-[#1F6338]">Notes saved</span>
              ) : (
                <span />
              )}
              <button
                onClick={() => {
                  updateAnimal(animal.id, { notes: notesDraft });
                  setNotesSaved(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#23613F] text-white text-xs font-semibold"
              >
                <Save className="w-3.5 h-3.5" />
                Save Notes
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* AI Scanning History & Associated Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E4DACB] p-5">
          <h3 className="font-display text-lg font-bold text-[#1B3224] mb-3">
            AI Scanning History ({animal.scans.length} scans)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4DACB] text-[11px] uppercase tracking-wider text-[#576B5E]">
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 px-3">Source</th>
                  <th className="py-2 px-3">Est. Weight</th>
                  <th className="py-2 px-3">L / H / W (cm)</th>
                  <th className="py-2 pl-3 text-right">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE4D5] text-xs">
                {[...animal.scans].reverse().map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 pr-3 font-medium text-[#1B3224] tabular-nums">
                      {s.timestamp.slice(0, 10)}
                    </td>
                    <td className="py-2.5 px-3 text-[#576B5E]">{s.cameraName}</td>
                    <td className="py-2.5 px-3 font-bold text-[#1B3224] tabular-nums">
                      {s.estimatedWeightKg} kg (±{s.uncertaintyKg})
                    </td>
                    <td className="py-2.5 px-3 text-[#576B5E] tabular-nums">
                      {s.measurements.bodyLengthCm} / {s.measurements.bodyHeightCm} /{' '}
                      {s.measurements.chestWidthCm}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-semibold text-[#23613F]">
                      {Math.round(s.confidence * 100)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Associated Alerts */}
        <div className="bg-white rounded-xl border border-[#E4DACB] p-5">
          <h3 className="font-display text-lg font-bold text-[#1B3224] mb-3">
            Associated Alerts ({animalAlerts.length})
          </h3>
          {animalAlerts.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#576B5E]">
              No active or historical alerts for {animal.id}.
            </div>
          ) : (
            <div className="space-y-3">
              {animalAlerts.map((al) => (
                <div
                  key={al.id}
                  className="p-3 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1B3224]">{al.category}</span>
                    <StatusBadge label={al.resolved ? 'Resolved' : al.severity} />
                  </div>
                  <p className="text-xs text-[#576B5E]">{al.description}</p>
                  {!al.resolved && (
                    <button
                      onClick={() => toggleResolveAlert(al.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#23613F]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Resolved
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Animal Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl border border-[#E4DACB] max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#EDE4D5] pb-3">
              <h3 className="font-display text-xl font-bold text-[#1B3224]">
                Edit {animal.id}
              </h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="p-1 text-[#576B5E]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">Name</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">Breed</label>
                <input
                  type="text"
                  value={editForm.breed}
                  onChange={(e) => setEditForm({ ...editForm, breed: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                  Age (months)
                </label>
                <input
                  type="number"
                  value={editForm.ageMonths}
                  onChange={(e) =>
                    setEditForm({ ...editForm, ageMonths: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                  Target Weight (kg)
                </label>
                <input
                  type="number"
                  value={editForm.targetMarketWeightKg}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      targetMarketWeightKg: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                  Growth Status
                </label>
                <select
                  value={editForm.growthStatus}
                  onChange={(e) =>
                    setEditForm({ ...editForm, growthStatus: e.target.value as GrowthStatus })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
                >
                  <option value="Optimal">Optimal</option>
                  <option value="Target Reached">Target Reached</option>
                  <option value="Slow Growth">Slow Growth</option>
                  <option value="Weight Loss">Weight Loss</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                  Health Observation
                </label>
                <select
                  value={editForm.healthStatus}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      healthStatus: e.target.value as HealthObservationStatus,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
                >
                  <option value="Normal">Normal</option>
                  <option value="Monitor">Monitor</option>
                  <option value="Attention Required">Attention Required</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 rounded-lg border border-[#E4DACB] text-sm font-semibold text-[#576B5E]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#4FBE74] hover:bg-[#3FA963] text-[#143622] text-sm font-semibold"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
