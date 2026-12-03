import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Eye,
  Film,
  Info,
  Layers,
  MapPin,
  Play,
  Plus,
  Save,
  ScanLine,
  Square,
  Upload,
} from 'lucide-react';
import { useVerte } from '../context/VerteContext';
import { Animal, ScanRecord, Species } from '../types/verte';
import { StatusBadge } from '../components/StatusBadge';
import { AnimalAvatar } from '../components/AnimalAvatar';

type InputMode = 'camera' | 'image' | 'video';

interface SimulatedResult {
  species: Species;
  confidence: number;
  estimatedWeightKg: number;
  uncertaintyKg: number;
  bodyLengthCm: number;
  bodyHeightCm: number;
  chestWidthCm: number;
  visualBodyIndex: number;
  sourceLabel: string;
  sourceType: ScanRecord['sourceType'];
  timestamp: string;
}

const PIPELINE_STEPS = [
  'YOLO Livestock Detection',
  'YOLO Instance Segmentation',
  '2D Keypoint & Feature Extraction',
  'ML Weight Regression (Simulated)',
];

export const AIAnalysisPage: React.FC = () => {
  const {
    animals,
    camera,
    preselectedScanAnimalId,
    saveScanToAnimal,
    addAnimal,
    navigate,
  } = useVerte();

  const [inputMode, setInputMode] = useState<InputMode>('camera');
  const [targetAnimalId, setTargetAnimalId] = useState<string>(
    preselectedScanAnimalId || animals[0]?.id || 'VRT-C101'
  );

  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [capturedSnapshot, setCapturedSnapshot] = useState<boolean>(false);
  const [dragActive, setDragActive] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [result, setResult] = useState<SimulatedResult | null>(null);

  const [showBBox, setShowBBox] = useState(true);
  const [showSegmentation, setShowSegmentation] = useState(true);
  const [showKeypoints, setShowKeypoints] = useState(true);

  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [showNewAnimalModal, setShowNewAnimalModal] = useState(false);
  const [newAnimalName, setNewAnimalName] = useState('');
  const [newAnimalBreed, setNewAnimalBreed] = useState('Black Angus');
  const [newAnimalAge, setNewAnimalAge] = useState(16);
  const [newAnimalGender, setNewAnimalGender] = useState<'Male' | 'Female'>('Female');

  const timerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (preselectedScanAnimalId) {
      setTargetAnimalId(preselectedScanAnimalId);
    }
  }, [preselectedScanAnimalId]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const targetAnimal = animals.find((a) => a.id === targetAnimalId) || animals[0];

  const handleFile = (file: File) => {
    setResult(null);
    setSavedBanner(null);
    setCapturedSnapshot(false);
    setUploadedFileName(file.name);
    const url = URL.createObjectURL(file);

    if (file.type.startsWith('video/')) {
      setInputMode('video');
      setUploadedVideoUrl(url);
      setUploadedImageUrl(null);
    } else {
      setInputMode('image');
      setUploadedImageUrl(url);
      setUploadedVideoUrl(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const startAnalysis = () => {
    if (isAnalyzing) return;
    setSavedBanner(null);
    setResult(null);
    setIsAnalyzing(true);
    setProgressPct(4);
    setActiveStepIdx(0);

    let pct = 4;
    timerRef.current = window.setInterval(() => {
      pct += 8;
      if (pct >= 100) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        setProgressPct(100);
        setActiveStepIdx(3);
        setIsAnalyzing(false);

        const base = targetAnimal?.currentWeightKg ?? 450;
        const delta = Number(((Math.random() - 0.35) * 8).toFixed(1));
        const estWeight = Number(Math.max(25, base + delta).toFixed(1));
        const lastScan = targetAnimal?.scans[targetAnimal.scans.length - 1];
        const baseL = lastScan?.measurements.bodyLengthCm ?? 155;
        const baseH = lastScan?.measurements.bodyHeightCm ?? 132;
        const baseC = lastScan?.measurements.chestWidthCm ?? 56;

        setResult({
          species: targetAnimal?.species ?? 'Cattle',
          confidence: Number((0.91 + Math.random() * 0.06).toFixed(2)),
          estimatedWeightKg: estWeight,
          uncertaintyKg: Number((estWeight * 0.019).toFixed(1)),
          bodyLengthCm: Number((baseL + (Math.random() - 0.4) * 2.2).toFixed(1)),
          bodyHeightCm: Number((baseH + (Math.random() - 0.4) * 1.4).toFixed(1)),
          chestWidthCm: Number((baseC + (Math.random() - 0.4) * 1.6).toFixed(1)),
          visualBodyIndex: Math.min(
            98,
            Math.round((estWeight / (targetAnimal?.targetMarketWeightKg || 550)) * 78 + 12)
          ),
          sourceLabel:
            inputMode === 'camera'
              ? camera.name
              : uploadedFileName || (inputMode === 'video' ? 'Uploaded Video' : 'Uploaded Image'),
          sourceType:
            inputMode === 'camera'
              ? 'RGB Camera'
              : inputMode === 'video'
              ? 'Uploaded Video'
              : 'Uploaded Image',
          timestamp: new Date().toISOString(),
        });
      } else {
        setProgressPct(pct);
        setActiveStepIdx(pct < 28 ? 0 : pct < 55 ? 1 : pct < 82 ? 2 : 3);
      }
    }, 150);
  };

  const stopAnalysis = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setIsAnalyzing(false);
    setProgressPct(0);
  };

  const handleSaveResult = () => {
    if (!result || !targetAnimal) return;
    const newScan: ScanRecord = {
      id: `SCN-${Date.now().toString().slice(-6)}`,
      animalId: targetAnimal.id,
      timestamp: result.timestamp,
      estimatedWeightKg: result.estimatedWeightKg,
      uncertaintyKg: result.uncertaintyKg,
      confidence: result.confidence,
      measurements: {
        bodyLengthCm: result.bodyLengthCm,
        bodyHeightCm: result.bodyHeightCm,
        chestWidthCm: result.chestWidthCm,
        visualBodyIndex: result.visualBodyIndex,
      },
      cameraId: camera.id,
      cameraName: result.sourceLabel,
      sourceType: result.sourceType,
      modelVersion: 'VERTE-RegNet v2.4 (Sim)',
      isSimulated: true,
    };

    saveScanToAnimal(targetAnimal.id, newScan);
    setSavedBanner(
      `Saved Feeding Gate estimation to ${targetAnimal.id} (${targetAnimal.name}). Growth history updated.`
    );
  };

  const handleCreateAnimalFromScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!result) return;
    const prefix = result.species === 'Cattle' ? 'C' : result.species === 'Sheep' ? 'S' : 'G';
    const nextNum = 100 + animals.length + 1;
    const newId = `VRT-${prefix}${nextNum}`;

    const scan: ScanRecord = {
      id: `SCN-${Date.now().toString().slice(-6)}`,
      animalId: newId,
      timestamp: result.timestamp,
      estimatedWeightKg: result.estimatedWeightKg,
      uncertaintyKg: result.uncertaintyKg,
      confidence: result.confidence,
      measurements: {
        bodyLengthCm: result.bodyLengthCm,
        bodyHeightCm: result.bodyHeightCm,
        chestWidthCm: result.chestWidthCm,
        visualBodyIndex: result.visualBodyIndex,
      },
      cameraId: camera.id,
      cameraName: result.sourceLabel,
      sourceType: result.sourceType,
      modelVersion: 'VERTE-RegNet v2.4 (Sim)',
      isSimulated: true,
    };

    const newAnimal: Animal = {
      id: newId,
      name: newAnimalName.trim() || `Animal ${nextNum}`,
      species: result.species,
      breed: newAnimalBreed,
      ageMonths: Number(newAnimalAge),
      gender: newAnimalGender,
      registrationDate: new Date().toISOString().slice(0, 10),
      penLocation: 'Feeding Gate Cohort',
      currentWeightKg: result.estimatedWeightKg,
      targetMarketWeightKg: result.species === 'Cattle' ? 560 : 72,
      lastScanDate: result.timestamp.slice(0, 10),
      growthStatus: 'Optimal',
      healthStatus: 'Normal',
      monitored: true,
      coatPattern: 'black-angus',
      notes: 'Registered directly from Feeding Gate AI Weight Estimation.',
      scans: [scan],
    };

    addAnimal(newAnimal);
    setTargetAnimalId(newId);
    setShowNewAnimalModal(false);
    setNewAnimalName('');
    setSavedBanner(`Created ${newId} (${newAnimal.name}) and saved initial Feeding Gate scan.`);
  };

  const prevScan = targetAnimal?.scans[targetAnimal.scans.length - 1];
  const weightDelta =
    result && prevScan ? Number((result.estimatedWeightKg - prevScan.estimatedWeightKg).toFixed(1)) : null;

  return (
    <div className="space-y-6">
      {/* Scientific Honesty & Demo Notice */}
      <div className="rounded-xl bg-[#EBF4E8] border border-[#BFE0C9] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#1F6338]">
        <div className="flex items-start sm:items-center gap-2.5">
          <Info className="w-4 h-4 flex-shrink-0 mt-0.5 sm:mt-0 text-[#23613F]" />
          <span>
            <strong>Single Feeding Gate Camera (Demo Feed):</strong> When physical hardware is not
            connected, the live preview shows a clearly labeled demo feed. All 2D RGB measurements
            and weights are <strong>simulated estimates</strong> (no true 3D depth).
          </span>
        </div>
        <span className="font-semibold whitespace-nowrap bg-white px-2.5 py-1 rounded-full border border-[#BFE0C9]">
          VERTE-RegNet v2.4
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Fixed Camera / Upload & Visual Viewport (7 cols) */}
        <div className="xl:col-span-7 space-y-5">
          <div className="bg-white rounded-xl border border-[#E4DACB] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-lg bg-[#FAF5EE] p-1 border border-[#E4DACB]">
                {(
                  [
                    { id: 'camera', label: 'Feeding Gate Live Feed', icon: Camera },
                    { id: 'image', label: 'Upload Image', icon: Upload },
                    { id: 'video', label: 'Upload Video', icon: Film },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setInputMode(tab.id);
                        setResult(null);
                        setSavedBanner(null);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                        inputMode === tab.id
                          ? 'bg-[#23613F] text-[#FAF5EE]'
                          : 'text-[#576B5E] hover:text-[#1B3224]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-[#576B5E]">Identified Animal:</label>
                <select
                  value={targetAnimalId}
                  onChange={(e) => setTargetAnimalId(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-xs font-semibold text-[#1B3224] focus:outline-none focus:border-[#23613F]"
                >
                  {animals.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.id} — {a.name} ({a.species})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {inputMode === 'camera' ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF5EE] border border-[#E4DACB]">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-[#E6F4EA] text-[#23613F]">
                    <Camera className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#1B3224]">
                      {camera.name} (Primary Farm Camera)
                    </div>
                    <div className="text-[11px] text-[#576B5E] flex items-center gap-2 mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#23613F]" />
                        {camera.location}
                      </span>
                      <span>•</span>
                      <span>{camera.resolution} @ {camera.fps}fps</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <StatusBadge label={camera.status} />
                  <button
                    onClick={() => setCapturedSnapshot(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#F2E9DC] border border-[#E4DACB] text-xs font-semibold text-[#1B3224] transition"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#23613F]" />
                    {capturedSnapshot ? 'Frame Captured' : 'Capture Frame'}
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition ${
                  dragActive
                    ? 'border-[#4FBE74] bg-[#EBF4E8]'
                    : 'border-[#D5C9B6] bg-[#FAF5EE] hover:border-[#23613F]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={inputMode === 'video' ? 'video/*' : 'image/*'}
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFile(f);
                  }}
                />
                <Upload className="w-6 h-6 text-[#23613F] mx-auto mb-2" />
                <p className="text-sm font-semibold text-[#1B3224]">
                  {uploadedFileName
                    ? `Selected: ${uploadedFileName}`
                    : `Drag & drop ${inputMode} from Feeding Gate capture, or click to browse`}
                </p>
                <p className="text-xs text-[#576B5E] mt-1">
                  Supported formats: JPG, PNG, WEBP (images) • MP4, MOV, WEBM (video)
                </p>
              </div>
            )}
          </div>

          {/* Visual Detection Viewport */}
          <div className="bg-[#18291F] rounded-2xl border border-[#23613F] overflow-hidden shadow-sm">
            <div className="px-4 py-2.5 bg-[#122018] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#D9EAD3]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#4FBE74] animate-pulse" />
                <span className="font-semibold">
                  {inputMode === 'camera'
                    ? `${camera.name} • Demo Feed`
                    : uploadedFileName || 'Uploaded Frame Buffer'}
                </span>
                {capturedSnapshot && (
                  <span className="px-2 py-0.5 rounded bg-[#4FBE74]/20 text-[#4FBE74] font-semibold">
                    Snapshot Locked
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowBBox((v) => !v)}
                  className={`px-2 py-1 rounded text-[11px] font-medium border transition ${
                    showBBox
                      ? 'bg-[#4FBE74]/20 border-[#4FBE74] text-[#4FBE74]'
                      : 'border-white/15 text-white/60'
                  }`}
                >
                  <Eye className="w-3 h-3 inline mr-1" />
                  BBox
                </button>
                <button
                  onClick={() => setShowSegmentation((v) => !v)}
                  className={`px-2 py-1 rounded text-[11px] font-medium border transition ${
                    showSegmentation
                      ? 'bg-[#4FBE74]/20 border-[#4FBE74] text-[#4FBE74]'
                      : 'border-white/15 text-white/60'
                  }`}
                >
                  <Layers className="w-3 h-3 inline mr-1" />
                  Seg Mask
                </button>
                <button
                  onClick={() => setShowKeypoints((v) => !v)}
                  className={`px-2 py-1 rounded text-[11px] font-medium border transition ${
                    showKeypoints
                      ? 'bg-[#4FBE74]/20 border-[#4FBE74] text-[#4FBE74]'
                      : 'border-white/15 text-white/60'
                  }`}
                >
                  Keypoints
                </button>
              </div>
            </div>

            <div className="relative h-80 sm:h-96 flex items-center justify-center overflow-hidden bg-[#1D3125]">
              {inputMode === 'image' && uploadedImageUrl ? (
                <img
                  src={uploadedImageUrl}
                  alt="Uploaded livestock frame"
                  className="w-full h-full object-contain"
                />
              ) : inputMode === 'video' && uploadedVideoUrl ? (
                <video
                  src={uploadedVideoUrl}
                  controls
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full p-6 flex items-center justify-center">
                  <AnimalAvatar
                    species={targetAnimal?.species || 'Cattle'}
                    coatPattern={targetAnimal?.coatPattern || 'black-angus'}
                    size="lg"
                    className="h-full max-w-lg border-white/10"
                  />
                </div>
              )}

              {(result || isAnalyzing) && (
                <svg
                  viewBox="0 0 600 360"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  {showSegmentation && (
                    <path
                      d="M155 150 Q210 105 320 112 Q420 108 455 155 Q468 205 445 255 L418 292 L392 292 L390 250 L238 250 L232 292 L202 292 L185 245 Q148 215 155 150 Z"
                      fill="#4FBE74"
                      fillOpacity={result ? 0.24 : 0.12}
                      stroke="#4FBE74"
                      strokeWidth="2"
                      strokeDasharray="6 4"
                    />
                  )}

                  {showBBox && (
                    <g>
                      <rect
                        x="140"
                        y="98"
                        width="332"
                        height="204"
                        rx="6"
                        fill="none"
                        stroke="#4FBE74"
                        strokeWidth="2.5"
                      />
                      <rect x="140" y="74" width="215" height="24" rx="4" fill="#23613F" />
                      <text
                        x="148"
                        y="90"
                        fill="#FAF5EE"
                        fontSize="12"
                        fontWeight="700"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                      >
                        {targetAnimal?.species || 'Cattle'} •{' '}
                        {result
                          ? `${Math.round(result.confidence * 100)}% (${result.estimatedWeightKg} kg)`
                          : 'Detecting at Gate...'}
                      </text>
                    </g>
                  )}

                  {showKeypoints && (
                    <g>
                      <line
                        x1="178"
                        y1="170"
                        x2="435"
                        y2="165"
                        stroke="#FAF5EE"
                        strokeWidth="1.8"
                        strokeDasharray="4 3"
                      />
                      <line
                        x1="285"
                        y1="115"
                        x2="285"
                        y2="290"
                        stroke="#D9EAD3"
                        strokeWidth="1.8"
                        strokeDasharray="4 3"
                      />
                      {[
                        [178, 170],
                        [285, 115],
                        [285, 290],
                        [435, 165],
                        [345, 195],
                      ].map(([cx, cy], i) => (
                        <circle
                          key={i}
                          cx={cx}
                          cy={cy}
                          r="5"
                          fill="#4FBE74"
                          stroke="#143622"
                          strokeWidth="2"
                        />
                      ))}
                    </g>
                  )}
                </svg>
              )}

              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-[#D9EAD3]/90 bg-black/45 backdrop-blur-sm px-3 py-1.5 rounded-lg">
                <span>
                  Animal: <strong>{targetAnimal?.id}</strong> ({targetAnimal?.breed})
                </span>
                <span>Feeding Gate • Demo RGB Inference</span>
              </div>
            </div>

            <div className="p-4 bg-white border-t border-[#E4DACB] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={startAnalysis}
                    disabled={isAnalyzing}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#4FBE74] hover:bg-[#3FA963] disabled:opacity-60 text-[#143622] font-semibold text-sm transition"
                  >
                    <Play className="w-4 h-4" />
                    {isAnalyzing ? 'Analyzing Gate Pass...' : 'Start AI Analysis'}
                  </button>
                  {isAnalyzing && (
                    <button
                      onClick={stopAnalysis}
                      className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#FDECEB] text-[#A82C21] font-semibold text-sm"
                    >
                      <Square className="w-3.5 h-3.5" />
                      Stop
                    </button>
                  )}
                </div>

                {result && (
                  <StatusBadge
                    label={`Confidence ${Math.round(result.confidence * 100)}%`}
                    tone="green"
                  />
                )}
              </div>

              {(isAnalyzing || progressPct > 0) && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#23613F]">
                      {PIPELINE_STEPS[activeStepIdx]}
                    </span>
                    <span className="font-bold text-[#1B3224] tabular-nums">{progressPct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#EFE9DF] overflow-hidden">
                    <div
                      className="h-full bg-[#4FBE74] transition-all duration-150"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    {PIPELINE_STEPS.map((step, i) => (
                      <div
                        key={step}
                        className={`text-[11px] px-2.5 py-1.5 rounded-md border ${
                          i <= activeStepIdx
                            ? 'bg-[#E6F4EA] border-[#BFE0C9] text-[#1F6338] font-semibold'
                            : 'bg-[#FAF5EE] border-[#E4DACB] text-[#8A9A90]'
                        }`}
                      >
                        {i + 1}. {step}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Detailed Result Panel (5 cols) */}
        <div className="xl:col-span-5 space-y-5">
          <div className="bg-white rounded-xl border border-[#E4DACB] p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-[#EDE4D5] pb-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#1B3224]">
                  AI Weight &amp; Measurement Results
                </h3>
                <p className="text-xs text-[#576B5E]">
                  Feeding Gate 2D RGB regression output &amp; uncertainty
                </p>
              </div>
              <ScanLine className="w-5 h-5 text-[#23613F]" />
            </div>

            {!result ? (
              <div className="py-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#FAF5EE] border border-[#E4DACB] flex items-center justify-center mx-auto">
                  <ScanLine className="w-6 h-6 text-[#23613F]" />
                </div>
                <div className="text-sm font-semibold text-[#1B3224]">
                  Ready for Feeding Gate Analysis
                </div>
                <p className="text-xs text-[#576B5E] max-w-xs mx-auto leading-relaxed">
                  The fixed camera monitors the Feeding Gate continuously. Click{' '}
                  <strong>Start AI Analysis</strong> to simulate capturing an animal passing through
                  the gate, estimating its weight, and linking the record to the database.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="rounded-xl bg-[#23613F] text-[#FAF5EE] p-5">
                  <div className="flex items-center justify-between text-xs text-[#D9EAD3]">
                    <span>Animal Detected: {result.species}</span>
                    <span className="px-2 py-0.5 rounded bg-[#1A4B30] font-semibold">
                      Estimated (Simulated)
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-3">
                    <span className="font-display text-4xl font-bold tabular-nums">
                      {result.estimatedWeightKg} kg
                    </span>
                    <span className="text-sm text-[#D9EAD3]">
                      ± {result.uncertaintyKg} kg uncertainty
                    </span>
                  </div>
                  <div className="mt-3 pt-3 border-t border-white/15 flex items-center justify-between text-xs text-[#D9EAD3]">
                    <span>Model Confidence: {Math.round(result.confidence * 100)}%</span>
                    {weightDelta !== null && (
                      <span
                        className={`font-semibold ${
                          weightDelta >= 0 ? 'text-[#4FBE74]' : 'text-[#F6B26B]'
                        }`}
                      >
                        {weightDelta >= 0 ? '+' : ''}
                        {weightDelta} kg vs prior scan
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#576B5E]">
                      Estimated Visual Body Measurements (2D RGB)
                    </h4>
                    <span className="text-[11px] text-[#9A5B00] font-semibold">
                      Non-3D Estimate
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Est. Body Length', val: `${result.bodyLengthCm} cm` },
                      { label: 'Est. Body Height', val: `${result.bodyHeightCm} cm` },
                      { label: 'Est. Chest Width', val: `${result.chestWidthCm} cm` },
                      { label: 'Visual Body-Size Index', val: `${result.visualBodyIndex} / 100` },
                    ].map((m) => (
                      <div
                        key={m.label}
                        className="p-3 rounded-lg bg-[#FAF5EE] border border-[#E4DACB]"
                      >
                        <div className="text-[11px] text-[#576B5E]">{m.label}</div>
                        <div className="text-base font-bold text-[#1B3224] mt-0.5 tabular-nums">
                          {m.val}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {prevScan && (
                  <div className="p-3.5 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-xs space-y-1.5">
                    <div className="font-semibold text-[#1B3224]">
                      Comparison with {targetAnimal.id} ({targetAnimal.name})
                    </div>
                    <div className="flex justify-between text-[#576B5E]">
                      <span>Previous Recorded ({prevScan.timestamp.slice(0, 10)}):</span>
                      <span className="font-semibold text-[#1B3224]">
                        {prevScan.estimatedWeightKg} kg
                      </span>
                    </div>
                    <div className="flex justify-between text-[#576B5E]">
                      <span>Prev. Body Length / Height:</span>
                      <span className="font-semibold text-[#1B3224]">
                        {prevScan.measurements.bodyLengthCm} / {prevScan.measurements.bodyHeightCm} cm
                      </span>
                    </div>
                  </div>
                )}

                {savedBanner && (
                  <div className="p-3 rounded-lg bg-[#E6F4EA] border border-[#BFE0C9] text-xs text-[#1F6338] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    <span>{savedBanner}</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <button
                    onClick={handleSaveResult}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#4FBE74] hover:bg-[#3FA963] text-[#143622] font-semibold text-sm transition"
                  >
                    <Save className="w-4 h-4" />
                    Save to {targetAnimal?.id}
                  </button>
                  <button
                    onClick={() => setShowNewAnimalModal(true)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-[#FAF5EE] border border-[#E4DACB] text-[#1B3224] font-semibold text-sm transition"
                  >
                    <Plus className="w-4 h-4 text-[#23613F]" />
                    Add New Animal
                  </button>
                </div>

                {targetAnimal && (
                  <button
                    onClick={() => navigate('animal-profile', targetAnimal.id)}
                    className="w-full text-center text-xs font-semibold text-[#23613F] hover:underline pt-1"
                  >
                    Open {targetAnimal.id} ({targetAnimal.name}) Full Profile &rarr;
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add New Animal Modal */}
      {showNewAnimalModal && result && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateAnimalFromScan}
            className="bg-white rounded-2xl border border-[#E4DACB] max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#1B3224]">
                Register New Animal from Scan
              </h3>
              <button
                type="button"
                onClick={() => setShowNewAnimalModal(false)}
                className="text-xs font-semibold text-[#576B5E] hover:text-[#1B3224]"
              >
                Cancel
              </button>
            </div>
            <div className="p-3 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-xs text-[#576B5E] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#23613F]" />
              Initial weight will be set to <strong>{result.estimatedWeightKg} kg</strong> ({result.species}).
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">Animal Name</label>
                <input
                  type="text"
                  required
                  value={newAnimalName}
                  onChange={(e) => setNewAnimalName(e.target.value)}
                  placeholder="e.g. Daisy"
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#576B5E] mb-1">Breed</label>
                  <input
                    type="text"
                    required
                    value={newAnimalBreed}
                    onChange={(e) => setNewAnimalBreed(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#576B5E] mb-1">Age (months)</label>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={newAnimalAge}
                    onChange={(e) => setNewAnimalAge(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">Gender</label>
                <select
                  value={newAnimalGender}
                  onChange={(e) => setNewAnimalGender(e.target.value as 'Male' | 'Female')}
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#4FBE74] hover:bg-[#3FA963] text-[#143622] font-semibold text-sm"
            >
              Save Animal &amp; Initial Scan
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
