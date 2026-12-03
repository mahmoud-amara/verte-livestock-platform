export type Species = 'Cattle' | 'Sheep' | 'Goat';

export type GrowthStatus = 'Optimal' | 'Slow Growth' | 'Weight Loss' | 'Target Reached';

export type HealthObservationStatus = 'Normal' | 'Monitor' | 'Attention Required';

export type AlertCategory =
  | 'Abnormal Weight Loss'
  | 'Slow Growth'
  | 'Unusual Weight Change'
  | 'Missing Scheduled Scan'
  | 'Attention Required'
  | 'AI Analysis Completed';

export type AlertSeverity = 'Critical' | 'Warning' | 'Info';

export type CameraType = 'Fixed RGB IP' | 'USB Webcam' | 'Mobile RGB';
export type CameraStatus = 'Online' | 'Offline' | 'Maintenance';

export interface BodyMeasurements {
  bodyLengthCm: number;       // Estimated from 2D RGB keypoints
  bodyHeightCm: number;       // Estimated from 2D RGB keypoints
  chestWidthCm: number;       // Estimated from 2D RGB bounding geometry
  visualBodyIndex: number;    // 2D projected body-size indicator (0-100)
}

export interface ScanRecord {
  id: string;
  animalId: string;
  timestamp: string;          // ISO date string
  estimatedWeightKg: number;
  uncertaintyKg: number;      // e.g. ± 4.2 kg
  confidence: number;         // 0.0 - 1.0
  measurements: BodyMeasurements;
  cameraId: string;
  cameraName: string;
  sourceType: 'RGB Camera' | 'Uploaded Image' | 'Uploaded Video';
  modelVersion: string;
  isSimulated: boolean;
  notes?: string;
}

export interface Animal {
  id: string;                 // e.g. VRT-C101
  name: string;
  species: Species;
  breed: string;
  ageMonths: number;
  gender: 'Male' | 'Female';
  registrationDate: string;   // YYYY-MM-DD
  penLocation: string;
  currentWeightKg: number;
  targetMarketWeightKg: number;
  lastScanDate: string;
  growthStatus: GrowthStatus;
  healthStatus: HealthObservationStatus;
  monitored: boolean;
  coatPattern: string;        // visual color/pattern identifier for avatar
  notes: string;
  scans: ScanRecord[];
}

export interface AlertItem {
  id: string;
  animalId: string;
  category: AlertCategory;
  severity: AlertSeverity;
  timestamp: string;
  description: string;
  recommendedAction: string;
  resolved: boolean;
}

export interface CameraDevice {
  id: string;
  name: string;
  location: string;
  type: CameraType;
  status: CameraStatus;
  lastConnection: string;
  resolution: string;
  fps: number;
  autoScanEnabled: boolean;
  scanIntervalMinutes: number;
  lowLightEnhance: boolean;
  monitoredAnimalsCount: number;
}

export interface FarmSettings {
  farmName: string;
  farmCode: string;
  location: string;
  managerName: string;
  managerEmail: string;
  unit: 'kg';
  cattleTargetKg: number;
  sheepTargetKg: number;
  goatTargetKg: number;
  alertThresholdLossPct: number;
  autoNotifyOnScan: boolean;
  compactTables: boolean;
}

export type PageRoute =
  | 'dashboard'
  | 'ai-analysis'
  | 'livestock'
  | 'animal-profile'
  | 'analytics'
  | 'insights'
  | 'alerts'
  | 'cameras'
  | 'reports'
  | 'settings';
