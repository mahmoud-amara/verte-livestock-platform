import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Info,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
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

export const InsightsPage: React.FC = () => {
  const { animals, navigate, addAlert } = useVerte();
  const [selectedId, setSelectedId] = useState<string>(animals[0]?.id || 'VRT-C101');
  const [alertCreatedFor, setAlertCreatedFor] = useState<string | null>(null);

  const selectedAnimal = animals.find((a) => a.id === selectedId) || animals[0];

  const predictions = useMemo(() => {
    return animals.map((a) => {
      const first = a.scans[0];
      const last = a.scans[a.scans.length - 1];
      const days = Math.max(
        1,
        (new Date(last.timestamp).getTime() - new Date(first.timestamp).getTime()) /
          (1000 * 60 * 60 * 24)
      );
      const adg = (last.estimatedWeightKg - first.estimatedWeightKg) / days;
      const clampedAdg = Math.max(-0.2, adg);

      const p7 = Number((a.currentWeightKg + clampedAdg * 7).toFixed(1));
      const p14 = Number((a.currentWeightKg + clampedAdg * 14).toFixed(1));
      const p30 = Number((a.currentWeightKg + clampedAdg * 30).toFixed(1));

      const remainingKg = Math.max(0, a.targetMarketWeightKg - a.currentWeightKg);
      const daysToTarget =
        remainingKg === 0
          ? 0
          : clampedAdg > 0.05
          ? Math.ceil(remainingKg / clampedAdg)
          : null;

      const readinessPct = Math.min(
        100,
        Math.round((a.currentWeightKg / Math.max(1, a.targetMarketWeightKg)) * 100)
      );

      return {
        animal: a,
        adg: Number(adg.toFixed(2)),
        p7,
        p14,
        p30,
        daysToTarget,
        readinessPct,
      };
    });
  }, [animals]);

  const selectedPred =
    predictions.find((p) => p.animal.id === selectedAnimal.id) || predictions[0];

  const forecastChartData = useMemo(() => {
    const history = selectedAnimal.scans.slice(-4).map((s) => ({
      label: s.timestamp.slice(5, 10),
      actual: s.estimatedWeightKg,
      predicted: null as number | null,
    }));
    const lastWeight = selectedAnimal.currentWeightKg;
    return [
      ...history,
      { label: 'Today', actual: lastWeight, predicted: lastWeight },
      { label: '+7 Days', actual: null, predicted: selectedPred.p7 },
      { label: '+14 Days', actual: null, predicted: selectedPred.p14 },
      { label: '+30 Days', actual: null, predicted: selectedPred.p30 },
    ];
  }, [selectedAnimal, selectedPred]);

  const anomalies = useMemo(
    () =>
      predictions.filter(
        (p) =>
          p.animal.growthStatus === 'Weight Loss' ||
          p.animal.growthStatus === 'Slow Growth' ||
          p.adg < 0.15
      ),
    [predictions]
  );

  const recommendations = useMemo(() => {
    return animals.slice(0, 6).map((a) => {
      if (a.growthStatus === 'Weight Loss') {
        return {
          animal: a,
          tag: 'Observation Priority',
          suggestion: `Simulated check suggests ${a.id} (${a.name}) lost weight recently. Inspect water access, rumen fill, and isolate for manual verification.`,
        };
      }
      if (a.growthStatus === 'Slow Growth') {
        return {
          animal: a,
          tag: 'Ration Review (Sim)',
          suggestion: `Simulated growth rate for ${a.breed} (${a.ageMonths} mo) is below cohort median. Consider reviewing energy/protein balance with a nutritionist.`,
        };
      }
      if (a.currentWeightKg >= a.targetMarketWeightKg * 0.95) {
        return {
          animal: a,
          tag: 'Market Window',
          suggestion: `${a.id} is within 5% of its ${a.targetMarketWeightKg} kg target. Schedule final physical scale verification before dispatch.`,
        };
      }
      return {
        animal: a,
        tag: 'On-Track Growth',
        suggestion: `Maintain current ${a.penLocation} feeding schedule; simulated 30-day projection shows steady progression.`,
      };
    });
  }, [animals]);

  const handleFlagAnomalyAlert = (animalId: string, adg: number) => {
    addAlert({
      id: `ALT-${Date.now().toString().slice(-5)}`,
      animalId,
      category: adg < 0 ? 'Abnormal Weight Loss' : 'Slow Growth',
      severity: adg < 0 ? 'Critical' : 'Warning',
      timestamp: new Date().toISOString(),
      description: `Generated from AI Insights: simulated ADG is ${adg} kg/day.`,
      recommendedAction: 'Perform physical check and confirm with follow-up RGB scan.',
      resolved: false,
    });
    setAlertCreatedFor(animalId);
  };

  return (
    <div className="space-y-6">
      {/* Mandatory Simulated AI Disclaimer */}
      <div className="rounded-xl bg-[#FEF3DC] border border-[#F3D8A2] px-4 py-3 flex items-start sm:items-center gap-3 text-xs text-[#7A4800]">
        <Info className="w-4 h-4 flex-shrink-0 mt-0.5 sm:mt-0" />
        <span>
          <strong>Simulated AI Outputs:</strong> All growth forecasts (7/14/30-day), anomaly flags,
          and feeding recommendations on this page are <strong>simulated prototype projections</strong>{' '}
          based on mock historical trends. They are <strong>not</strong> verified veterinary or
          nutritional advice.
        </span>
      </div>

      {/* Growth Prediction Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E4DACB] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold text-[#1B3224] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#23613F]" />
                Growth Prediction (7, 14 &amp; 30 Days)
              </h3>
              <p className="text-xs text-[#576B5E]">
                Linear/regression extrapolation from historical RGB scan trajectory (Simulated)
              </p>
            </div>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-xs font-semibold"
            >
              {animals.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.id} — {a.name} ({a.breed})
                </option>
              ))}
            </select>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={forecastChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE4D5" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#576B5E' }} />
                <YAxis unit=" kg" domain={['auto', 'auto']} tick={{ fontSize: 12, fill: '#576B5E' }} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="actual"
                  name="Historical Est. (kg)"
                  stroke="#23613F"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                  connectNulls
                />
                <Line
                  type="monotone"
                  dataKey="predicted"
                  name="Simulated Forecast (kg)"
                  stroke="#4FBE74"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                  dot={{ r: 4 }}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#23613F] text-[#FAF5EE] rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="text-xs uppercase tracking-wider text-[#D9EAD3] font-semibold">
              Selected Forecast • {selectedAnimal.id}
            </div>
            <h4 className="font-display text-2xl font-bold mt-1">{selectedAnimal.name}</h4>
            <p className="text-xs text-[#D9EAD3]/85">
              Current: {selectedAnimal.currentWeightKg} kg • Rate: {selectedPred.adg >= 0 ? '+' : ''}
              {selectedPred.adg} kg/day
            </p>
          </div>

          <div className="space-y-2.5">
            {[
              { horizon: '7-Day Predicted Weight', val: `${selectedPred.p7} kg` },
              { horizon: '14-Day Predicted Weight', val: `${selectedPred.p14} kg` },
              { horizon: '30-Day Predicted Weight', val: `${selectedPred.p30} kg` },
            ].map((row) => (
              <div
                key={row.horizon}
                className="flex items-center justify-between p-3 rounded-lg bg-[#1A4B30] border border-white/10"
              >
                <span className="text-xs text-[#D9EAD3]">{row.horizon}</span>
                <span className="text-base font-bold text-[#4FBE74] tabular-nums">{row.val}</span>
              </div>
            ))}
          </div>

          <button
            onClick={() => navigate('animal-profile', selectedAnimal.id)}
            className="w-full py-2.5 rounded-lg bg-[#4FBE74] hover:bg-[#3FA963] text-[#143622] text-xs font-bold transition"
          >
            Open {selectedAnimal.id} Profile
          </button>
        </div>
      </section>

      {/* Abnormal Growth Detection + Market Readiness */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Abnormal Growth Detection */}
        <div className="bg-white rounded-xl border border-[#E4DACB] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-bold text-[#1B3224] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#A82C21]" />
                Abnormal Growth Detection ({anomalies.length})
              </h3>
              <p className="text-xs text-[#576B5E]">
                Animals exhibiting weight loss, slow gain, or trajectory anomalies
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {anomalies.map(({ animal, adg }) => (
              <div
                key={animal.id}
                className="p-3.5 rounded-xl bg-[#FAF5EE] border border-[#E4DACB] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigate('animal-profile', animal.id)}
                      className="text-sm font-bold text-[#23613F] hover:underline"
                    >
                      {animal.id} ({animal.name})
                    </button>
                    <StatusBadge label={animal.growthStatus} />
                  </div>
                  <p className="text-xs text-[#576B5E] mt-1">
                    Est. ADG: <strong>{adg} kg/day</strong> • Current: {animal.currentWeightKg} kg
                  </p>
                </div>
                <button
                  onClick={() => handleFlagAnomalyAlert(animal.id, adg)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-[#E4DACB] hover:border-[#23613F] text-xs font-semibold text-[#1B3224] whitespace-nowrap"
                >
                  {alertCreatedFor === animal.id ? 'Alert Logged' : 'Generate Alert'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Market Readiness */}
        <div className="bg-white rounded-xl border border-[#E4DACB] p-5 space-y-4">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1B3224] flex items-center gap-2">
              <Target className="w-4 h-4 text-[#23613F]" />
              Market Readiness Estimator (Simulated)
            </h3>
            <p className="text-xs text-[#576B5E]">
              Progress toward target market weight and estimated days remaining
            </p>
          </div>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {predictions
              .slice()
              .sort((a, b) => b.readinessPct - a.readinessPct)
              .slice(0, 7)
              .map(({ animal, readinessPct, daysToTarget }) => (
                <div
                  key={animal.id}
                  onClick={() => navigate('animal-profile', animal.id)}
                  className="p-3 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] hover:border-[#23613F] cursor-pointer transition space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#1B3224]">
                      {animal.id} ({animal.name}) • {animal.breed}
                    </span>
                    <span className="font-semibold text-[#23613F] tabular-nums">
                      {animal.currentWeightKg} / {animal.targetMarketWeightKg} kg ({readinessPct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#E4DACB] overflow-hidden">
                    <div
                      className="h-full bg-[#4FBE74]"
                      style={{ width: `${readinessPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#576B5E]">
                    <span>
                      {daysToTarget === 0
                        ? 'Target weight reached'
                        : daysToTarget === null
                        ? 'Growth stalled — review required'
                        : `Est. ~${daysToTarget} days remaining`}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[#23613F] font-semibold">
                      View <ArrowUpRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </section>

      {/* Smart Recommendations */}
      <section className="bg-white rounded-xl border border-[#E4DACB] p-5 space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-[#1B3224] flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#23613F]" />
            Smart Recommendations (Simulated Advisory)
          </h3>
          <p className="text-xs text-[#576B5E]">
            Data-driven observation and feeding suggestions derived from age, breed, and simulated growth velocity
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recommendations.map((rec) => (
            <div
              key={rec.animal.id}
              className="p-4 rounded-xl bg-[#FAF5EE] border border-[#E4DACB] flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#23613F]">
                    {rec.animal.id} • {rec.animal.name}
                  </span>
                  <StatusBadge label={rec.tag} tone="emerald" />
                </div>
                <p className="text-xs text-[#1B3224] leading-relaxed">{rec.suggestion}</p>
              </div>
              <button
                onClick={() => navigate('animal-profile', rec.animal.id)}
                className="text-left text-[11px] font-semibold text-[#23613F] hover:underline"
              >
                Inspect {rec.animal.id} Timeline &rarr;
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
