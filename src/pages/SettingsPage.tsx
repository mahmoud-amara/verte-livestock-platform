import React, { useState } from 'react';
import { CheckCircle2, Cpu, Info, RotateCcw, Save, User, Building2 } from 'lucide-react';
import { useVerte } from '../context/VerteContext';

const ILLUSTRATIVE_MODELS = [
  {
    name: 'Weight Estimation Model',
    arch: 'VERTE-RegNet v2.4 (Gradient Boosted + MLP Regressor)',
    updated: '2026-11-18',
    dataset: 'RGB-Livestock-2D Synthetic & Reference Benchmark (14,200 frames)',
    metrics: 'Illustrative MAE: ±6.8 kg (Cattle) / ±1.4 kg (Sheep/Goat) • R²: 0.94',
  },
  {
    name: 'Animal Detection Model',
    arch: 'YOLOv8-L Livestock Detector',
    updated: '2026-11-10',
    dataset: 'Multi-Barn RGB Overhead & Lateral Dataset (28,500 labeled boxes)',
    metrics: 'Illustrative mAP@50: 96.2% • Inference: 18 ms/frame',
  },
  {
    name: 'Instance Segmentation Model',
    arch: 'YOLO-Seg v8-M Silhouette Mask',
    updated: '2026-11-12',
    dataset: 'Annotated Livestock Polygon Corpus (9,800 masks)',
    metrics: 'Illustrative Mask IoU: 0.91 • Keypoint OKS: 0.89',
  },
  {
    name: 'Multi-Frame Tracking',
    arch: 'ByteTrack Identity Persistence',
    updated: '2026-10-29',
    dataset: 'Feedlot Corridor Continuous RGB Streams',
    metrics: 'Illustrative MOTA: 92.4% • ID-Switch Rate: <1.2%',
  },
];

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, resetPrototypeData } = useVerte();
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Farm Settings */}
        <section className="bg-white rounded-xl border border-[#E4DACB] p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#EDE4D5] pb-3">
            <Building2 className="w-4 h-4 text-[#23613F]" />
            <h3 className="font-display text-lg font-bold text-[#1B3224]">Farm Settings</h3>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-semibold text-[#576B5E] mb-1">Farm Name</label>
              <input
                type="text"
                value={form.farmName}
                onChange={(e) => setForm({ ...form, farmName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                  Farm Code
                </label>
                <input
                  type="text"
                  value={form.farmCode}
                  onChange={(e) => setForm({ ...form, farmCode: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                  Weight Unit
                </label>
                <input
                  type="text"
                  value="Kilograms (kg)"
                  disabled
                  className="w-full px-3 py-2 rounded-lg bg-[#EFE9DF] border border-[#E4DACB] text-[#576B5E]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#576B5E] mb-1">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB]"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                  Cattle Target (kg)
                </label>
                <input
                  type="number"
                  value={form.cattleTargetKg}
                  onChange={(e) =>
                    setForm({ ...form, cattleTargetKg: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                  Sheep Target (kg)
                </label>
                <input
                  type="number"
                  value={form.sheepTargetKg}
                  onChange={(e) =>
                    setForm({ ...form, sheepTargetKg: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                  Goat Target (kg)
                </label>
                <input
                  type="number"
                  value={form.goatTargetKg}
                  onChange={(e) =>
                    setForm({ ...form, goatTargetKg: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* User Settings */}
        <section className="bg-white rounded-xl border border-[#E4DACB] p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#EDE4D5] pb-3">
              <User className="w-4 h-4 text-[#23613F]" />
              <h3 className="font-display text-lg font-bold text-[#1B3224]">User Settings</h3>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                  Manager Name
                </label>
                <input
                  type="text"
                  value={form.managerName}
                  onChange={(e) => setForm({ ...form, managerName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">Email</label>
                <input
                  type="email"
                  value={form.managerEmail}
                  onChange={(e) => setForm({ ...form, managerEmail: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                  Weight Loss Alert Threshold (%)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={form.alertThresholdLossPct}
                  onChange={(e) =>
                    setForm({ ...form, alertThresholdLossPct: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB]"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#1B3224] pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.autoNotifyOnScan}
                  onChange={(e) => setForm({ ...form, autoNotifyOnScan: e.target.checked })}
                  className="accent-[#23613F] w-4 h-4"
                />
                Create notification automatically when AI scan is saved
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EDE4D5] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                resetPrototypeData();
                window.location.reload();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E4DACB] text-xs font-semibold text-[#A82C21] hover:bg-[#FDECEB]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Prototype Data
            </button>

            <div className="flex items-center gap-3">
              {saved && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F6338]">
                  <CheckCircle2 className="w-4 h-4" /> Saved
                </span>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#4FBE74] hover:bg-[#3FA963] text-[#143622] text-sm font-semibold"
              >
                <Save className="w-4 h-4" />
                Save Settings
              </button>
            </div>
          </div>
        </section>
      </form>

      {/* AI Model Information */}
      <section className="bg-white rounded-xl border border-[#E4DACB] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EDE4D5] pb-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#23613F]" />
            <h3 className="font-display text-lg font-bold text-[#1B3224]">
              AI Model Information &amp; Architecture
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF3DC] border border-[#F3D8A2] text-[11px] font-semibold text-[#9A5B00]">
            <Info className="w-3.5 h-3.5" />
            Illustrative Prototype Metrics (Not Live Measured Benchmarks)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ILLUSTRATIVE_MODELS.map((m) => (
            <div
              key={m.name}
              className="p-4 rounded-xl bg-[#FAF5EE] border border-[#E4DACB] space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[#1B3224]">{m.name}</span>
                <span className="text-[11px] font-semibold text-[#23613F] bg-[#E6F4EA] px-2 py-0.5 rounded">
                  Updated {m.updated}
                </span>
              </div>
              <div className="text-xs font-semibold text-[#23613F]">{m.arch}</div>
              <div className="text-xs text-[#576B5E]">
                <strong>Dataset:</strong> {m.dataset}
              </div>
              <div className="text-xs text-[#1B3224] bg-white px-2.5 py-1.5 rounded border border-[#E4DACB]">
                {m.metrics}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
