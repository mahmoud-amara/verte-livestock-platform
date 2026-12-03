import React, { useState } from 'react';
import {
  Activity,
  Camera,
  Eye,
  Info,
  MapPin,
  Power,
  RefreshCw,
  ScanLine,
  Settings2,
  Sliders,
  Video,
} from 'lucide-react';
import { useVerte } from '../context/VerteContext';
import { CameraStatus } from '../types/verte';
import { StatusBadge } from '../components/StatusBadge';
import { AnimalAvatar } from '../components/AnimalAvatar';

export const CamerasPage: React.FC = () => {
  const { camera, animals, updateCamera, navigate } = useVerte();
  const [showOverlay, setShowOverlay] = useState(true);
  const [previewIdx, setPreviewIdx] = useState(0);

  const demoAnimal = animals[previewIdx % animals.length];

  const handleToggleStatus = () => {
    const next: CameraStatus = camera.status === 'Online' ? 'Offline' : 'Online';
    updateCamera({
      status: next,
      lastConnection:
        next === 'Online'
          ? new Date().toISOString().replace('T', ' ').slice(0, 16)
          : camera.lastConnection,
    });
  };

  return (
    <div className="space-y-6">
      {/* Primary Single-Camera Banner */}
      <div className="bg-[#23613F] text-[#FAF5EE] rounded-2xl border border-[#1A4B30] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A4B30] border border-white/10 text-xs font-semibold text-[#D9EAD3]">
            <Camera className="w-3.5 h-3.5 text-[#4FBE74]" />
            Primary &amp; Only Farm Monitoring Camera
          </div>
          <h2 className="font-display text-2xl font-bold text-[#FAF5EE]">
            {camera.name}
          </h2>
          <p className="text-xs sm:text-sm text-[#D9EAD3]/90 max-w-2xl">
            Permanently mounted above the <strong>Feeding Gate</strong>. Every animal passes
            through this single monitoring point to access feed, enabling automated RGB capture
            and non-contact weight estimation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleToggleStatus}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition ${
              camera.status === 'Online'
                ? 'bg-[#1A4B30] hover:bg-[#143B25] border border-white/15 text-[#FAF5EE]'
                : 'bg-[#4FBE74] hover:bg-[#3FA963] text-[#143622]'
            }`}
          >
            <Power className="w-4 h-4" />
            {camera.status === 'Online' ? 'Set Offline' : 'Bring Camera Online'}
          </button>

          <button
            onClick={() => navigate('ai-analysis')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#4FBE74] hover:bg-[#3FA963] text-[#143622] font-semibold text-xs transition"
          >
            <ScanLine className="w-4 h-4" />
            Open Live AI Analysis
          </button>
        </div>
      </div>

      {/* Hardware Demo Notice */}
      <div className="rounded-xl bg-[#EBF4E8] border border-[#BFE0C9] px-4 py-3 flex items-start sm:items-center gap-2.5 text-xs text-[#1F6338]">
        <Info className="w-4 h-4 flex-shrink-0 mt-0.5 sm:mt-0 text-[#23613F]" />
        <span>
          <strong>Demo Feed Notice:</strong> Physical camera hardware is not connected in this
          prototype. The viewport below displays a clearly labeled <strong>simulated demo feed</strong>{' '}
          representing the overhead Feeding Gate RGB stream.
        </span>
      </div>

      {/* Status Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-[#E4DACB] p-4">
          <div className="text-xs font-semibold text-[#576B5E]">Camera Status</div>
          <div className="mt-2 flex items-center justify-between">
            <StatusBadge label={camera.status} />
            <span className="text-[11px] text-[#576B5E] tabular-nums">
              {camera.lastConnection}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E4DACB] p-4">
          <div className="text-xs font-semibold text-[#576B5E]">Camera Location</div>
          <div className="mt-1.5 flex items-center gap-1.5 text-base font-bold text-[#1B3224]">
            <MapPin className="w-4 h-4 text-[#23613F]" />
            {camera.location}
          </div>
          <div className="text-[11px] text-[#576B5E] mt-0.5">{camera.type}</div>
        </div>

        <div className="bg-white rounded-xl border border-[#E4DACB] p-4">
          <div className="text-xs font-semibold text-[#576B5E]">Capture &amp; Analysis Status</div>
          <div className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-[#1B3224]">
            <Activity className="w-4 h-4 text-[#4FBE74]" />
            {camera.status === 'Online'
              ? camera.autoScanEnabled
                ? 'Active Gate Monitoring'
                : 'Standby (Manual Trigger)'
              : 'Stream Paused (Offline)'}
          </div>
          <div className="text-[11px] text-[#576B5E] mt-0.5">
            {camera.resolution} @ {camera.fps} fps
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E4DACB] p-4">
          <div className="text-xs font-semibold text-[#576B5E]">Linked Livestock</div>
          <div className="mt-1.5 text-2xl font-bold text-[#1B3224] tabular-nums">
            {animals.length} Animals
          </div>
          <div className="text-[11px] text-[#576B5E] mt-0.5">
            All herd records route through this gate
          </div>
        </div>
      </div>

      {/* Main Centralized Preview + Configuration */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Live Video Preview (7 cols) */}
        <div className="xl:col-span-7 bg-[#18291F] rounded-2xl border border-[#23613F] overflow-hidden">
          <div className="px-4 py-3 bg-[#122018] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#D9EAD3]">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-[#4FBE74]" />
              <span className="font-semibold">
                {camera.name} — {camera.location}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#4FBE74]/20 text-[#4FBE74] font-semibold">
                DEMO FEED
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPreviewIdx((i) => i + 1)}
                className="px-2.5 py-1 rounded text-[11px] font-semibold border border-white/20 text-[#D9EAD3] hover:bg-white/10"
              >
                Simulate Next Gate Pass
              </button>
              <button
                onClick={() => setShowOverlay((v) => !v)}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold border ${
                  showOverlay
                    ? 'bg-[#4FBE74]/20 border-[#4FBE74] text-[#4FBE74]'
                    : 'border-white/15 text-white/60'
                }`}
              >
                <Eye className="w-3 h-3 inline mr-1" />
                AI Gate Overlay
              </button>
            </div>
          </div>

          <div className="relative h-80 sm:h-96 flex items-center justify-center p-6 bg-[#1D3125]">
            {camera.status !== 'Online' ? (
              <div className="text-center space-y-3 text-[#D9EAD3]">
                <Camera className="w-10 h-10 mx-auto opacity-50" />
                <div className="text-base font-bold">Feeding Gate Camera Offline</div>
                <p className="text-xs text-[#D9EAD3]/75 max-w-xs">
                  Last active at {camera.lastConnection}. Bring the camera online to resume
                  demo Feeding Gate monitoring.
                </p>
                <button
                  onClick={handleToggleStatus}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4FBE74] text-[#143622] text-xs font-semibold"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reconnect Camera
                </button>
              </div>
            ) : (
              <>
                <AnimalAvatar
                  species={demoAnimal.species}
                  coatPattern={demoAnimal.coatPattern}
                  size="lg"
                  className="h-full max-w-lg border-white/10"
                />
                {showOverlay && (
                  <svg
                    viewBox="0 0 600 320"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                  >
                    <rect
                      x="155"
                      y="68"
                      width="290"
                      height="185"
                      rx="6"
                      fill="none"
                      stroke="#4FBE74"
                      strokeWidth="2.5"
                    />
                    <rect x="155" y="44" width="240" height="24" rx="4" fill="#23613F" />
                    <text x="163" y="60" fill="#FAF5EE" fontSize="11.5" fontWeight="700">
                      Feeding Gate • {demoAnimal.id} ({demoAnimal.currentWeightKg} kg est.)
                    </text>
                  </svg>
                )}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-[#D9EAD3]/90 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-lg">
                  <span>
                    Simulated Gate Pass: <strong>{demoAnimal.id}</strong> ({demoAnimal.name})
                  </span>
                  <span>Location: Feeding Gate (Demo Feed)</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Single Camera Configuration (5 cols) */}
        <div className="xl:col-span-5 bg-white rounded-xl border border-[#E4DACB] p-5 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#EDE4D5] pb-3">
              <Settings2 className="w-4 h-4 text-[#23613F]" />
              <h3 className="font-display text-lg font-bold text-[#1B3224]">
                Feeding Gate Camera Settings
              </h3>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                  Camera Status
                </label>
                <select
                  value={camera.status}
                  onChange={(e) =>
                    updateCamera({ status: e.target.value as CameraStatus })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB]"
                >
                  <option value="Online">Online</option>
                  <option value="Offline">Offline</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                  Capture Resolution
                </label>
                <select
                  value={camera.resolution}
                  onChange={(e) => updateCamera({ resolution: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB]"
                >
                  <option value="1280x720">1280x720 (HD)</option>
                  <option value="1920x1080">1920x1080 (Full HD)</option>
                  <option value="2560x1440">2560x1440 (2K RGB)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                  Gate Pass Capture Cooldown (minutes)
                </label>
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={camera.scanIntervalMinutes}
                  onChange={(e) =>
                    updateCamera({ scanIntervalMinutes: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB]"
                />
              </div>

              <div className="space-y-2.5 pt-1">
                <label className="flex items-center gap-2 text-xs font-semibold text-[#1B3224] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={camera.autoScanEnabled}
                    onChange={(e) =>
                      updateCamera({ autoScanEnabled: e.target.checked })
                    }
                    className="accent-[#23613F] w-4 h-4"
                  />
                  Auto-capture &amp; analyze when animal passes Feeding Gate
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold text-[#1B3224] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={camera.lowLightEnhance}
                    onChange={(e) =>
                      updateCamera({ lowLightEnhance: e.target.checked })
                    }
                    className="accent-[#23613F] w-4 h-4"
                  />
                  <Sliders className="w-3.5 h-3.5 text-[#576B5E]" />
                  Low-Light RGB Gain Enhancement
                </label>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#FAF5EE] border border-[#E4DACB] text-xs text-[#576B5E] leading-relaxed">
            <strong className="text-[#1B3224]">Single-Point Architecture:</strong> VERTE
            operates with one fixed RGB camera above the Feeding Gate. All weight estimations are
            automatically linked to the corresponding animal in the Livestock Database.
          </div>
        </div>
      </div>
    </div>
  );
};
