import { Animal, AlertItem, CameraDevice, FarmSettings, ScanRecord } from '../types/verte';

function buildScans(
  animalId: string,
  baseWeight: number,
  dailyRateKg: number,
  baseLength: number,
  baseHeight: number,
  baseChest: number,
  cameraId: string,
  cameraName: string,
  anomaly?: 'loss' | 'slow' | 'spike'
): ScanRecord[] {
  const daysOffsets = [56, 42, 28, 14, 7, 1];
  return daysOffsets.map((daysAgo, idx) => {
    const date = new Date('2026-12-02T09:30:00Z');
    date.setUTCDate(date.getUTCDate() - daysAgo);

    let weight = baseWeight + (56 - daysAgo) * dailyRateKg;
    if (anomaly === 'loss' && idx >= 4) {
      weight -= idx === 4 ? 8.4 : 15.6;
    } else if (anomaly === 'slow' && idx >= 3) {
      weight -= (idx - 2) * 3.1;
    } else if (anomaly === 'spike' && idx === 5) {
      weight += 11.2;
    }

    const scale = weight / baseWeight;
    const estWeight = Number(weight.toFixed(1));
    const uncertainty = Number((estWeight * (0.018 + (idx % 2) * 0.004)).toFixed(1));
    const confidence = Number((0.91 + ((idx * 13) % 7) * 0.01).toFixed(2));

    return {
      id: `SCN-${animalId}-${idx + 1}`,
      animalId,
      timestamp: date.toISOString(),
      estimatedWeightKg: estWeight,
      uncertaintyKg: uncertainty,
      confidence: Math.min(0.97, confidence),
      measurements: {
        bodyLengthCm: Number((baseLength * Math.pow(scale, 0.33)).toFixed(1)),
        bodyHeightCm: Number((baseHeight * Math.pow(scale, 0.28)).toFixed(1)),
        chestWidthCm: Number((baseChest * Math.pow(scale, 0.36)).toFixed(1)),
        visualBodyIndex: Math.min(98, Math.round(52 * scale + 18)),
      },
      cameraId,
      cameraName,
      sourceType: idx % 3 === 0 ? 'Uploaded Image' : 'RGB Camera',
      modelVersion: 'VERTE-RegNet v2.4 (Sim)',
      isSimulated: true,
    };
  });
}

function makeAnimal(
  id: string,
  name: string,
  species: Animal['species'],
  breed: string,
  ageMonths: number,
  gender: Animal['gender'],
  penLocation: string,
  baseWeight: number,
  dailyRateKg: number,
  targetMarketWeightKg: number,
  growthStatus: Animal['growthStatus'],
  healthStatus: Animal['healthStatus'],
  coatPattern: string,
  notes: string,
  anomaly?: 'loss' | 'slow' | 'spike',
  monitored = true
): Animal {
  const baseL = species === 'Cattle' ? 148 : species === 'Sheep' ? 84 : 76;
  const baseH = species === 'Cattle' ? 128 : species === 'Sheep' ? 68 : 65;
  const baseC = species === 'Cattle' ? 54 : species === 'Sheep' ? 31 : 27;

  const scans = buildScans(
    id,
    baseWeight,
    dailyRateKg,
    baseL,
    baseH,
    baseC,
    'CAM-GATE-01',
    'Feeding Gate Overhead RGB',
    anomaly
  );
  const latest = scans[scans.length - 1];

  const regDate = new Date('2026-12-02T00:00:00Z');
  regDate.setUTCDate(regDate.getUTCDate() - 120 - (ageMonths % 30));

  return {
    id,
    name,
    species,
    breed,
    ageMonths,
    gender,
    registrationDate: regDate.toISOString().slice(0, 10),
    penLocation,
    currentWeightKg: latest.estimatedWeightKg,
    targetMarketWeightKg,
    lastScanDate: latest.timestamp.slice(0, 10),
    growthStatus,
    healthStatus,
    monitored,
    coatPattern,
    notes,
    scans,
  };
}

export const INITIAL_ANIMALS: Animal[] = [
  makeAnimal('VRT-C101', 'Atlas', 'Cattle', 'Black Angus', 18, 'Male', 'Barn A - Pen 01', 462, 0.92, 560, 'Optimal', 'Normal', 'black-angus', 'Consistent feed intake and steady daily gain.'),
  makeAnimal('VRT-C102', 'Clover', 'Cattle', 'Holstein', 22, 'Female', 'Barn A - Pen 01', 515, 0.65, 580, 'Optimal', 'Normal', 'holstein', 'High frame stability during morning feeding gate pass.'),
  makeAnimal('VRT-C103', 'Bramble', 'Cattle', 'Hereford', 16, 'Male', 'Barn A - Pen 02', 418, 0.85, 520, 'Optimal', 'Normal', 'hereford', 'Strong thoracic expansion over past 30 days.'),
  makeAnimal('VRT-C104', 'Sienna', 'Cattle', 'Simmental', 20, 'Female', 'Barn A - Pen 02', 488, -0.05, 550, 'Weight Loss', 'Attention Required', 'simmental', 'Recent 15.6 kg estimated drop over 7 days; flagged for check.', 'loss'),
  makeAnimal('VRT-C105', 'Duke', 'Cattle', 'Charolais', 24, 'Male', 'Feedlot North', 558, 0.88, 600, 'Target Reached', 'Normal', 'charolais', 'Approaching target market weight threshold.'),
  makeAnimal('VRT-C106', 'Meadow', 'Cattle', 'Holstein', 14, 'Female', 'Barn B - Pen 03', 362, 0.72, 500, 'Optimal', 'Normal', 'holstein', 'Young heifer tracking on projected growth curve.'),
  makeAnimal('VRT-C107', 'Thorne', 'Cattle', 'Black Angus', 19, 'Male', 'Feedlot North', 475, 0.35, 560, 'Slow Growth', 'Monitor', 'black-angus', 'Gain slowed to 0.35 kg/day over last two weeks.', 'slow'),
  makeAnimal('VRT-C108', 'Willow', 'Cattle', 'Hereford', 15, 'Female', 'Barn B - Pen 03', 378, 0.78, 490, 'Optimal', 'Normal', 'hereford', 'Healthy posture and uniform coat condition.'),
  makeAnimal('VRT-C109', 'Orion', 'Cattle', 'Simmental', 21, 'Male', 'Feedlot South', 504, 0.81, 580, 'Optimal', 'Normal', 'simmental', 'Routine feeding gate RGB capture verified.'),
  makeAnimal('VRT-C110', 'Hazel', 'Cattle', 'Jersey', 17, 'Female', 'Barn B - Pen 04', 340, 0.58, 420, 'Optimal', 'Normal', 'jersey', 'Normal development for dairy-cross frame.'),
  makeAnimal('VRT-C111', 'Cinder', 'Cattle', 'Black Angus', 23, 'Male', 'Feedlot South', 536, 0.76, 575, 'Target Reached', 'Normal', 'black-angus', 'Ready for market scheduling within 10 days.'),
  makeAnimal('VRT-C112', 'Rowan', 'Cattle', 'Charolais', 13, 'Male', 'Barn A - Pen 03', 344, 0.25, 520, 'Slow Growth', 'Monitor', 'charolais', 'Below breed-median ADG; review ration energy density.', 'slow'),
  makeAnimal('VRT-C113', 'Maple', 'Cattle', 'Hereford', 19, 'Female', 'Pasture East', 452, 0.69, 510, 'Optimal', 'Normal', 'hereford', 'Active grazing and regular feeding gate passes.'),
  makeAnimal('VRT-C114', 'Flint', 'Cattle', 'Simmental', 18, 'Male', 'Feedlot North', 468, 0.84, 560, 'Optimal', 'Normal', 'simmental', 'Recent spike in post-feed gate pass; monitor hydration.', 'spike'),

  makeAnimal('VRT-S201', 'Woolly', 'Sheep', 'Merino', 11, 'Female', 'Sheep Pen 01', 54, 0.21, 72, 'Optimal', 'Normal', 'merino', 'Steady fleece and frame growth.'),
  makeAnimal('VRT-S202', 'Bram', 'Sheep', 'Suffolk', 13, 'Male', 'Sheep Pen 01', 68, 0.24, 82, 'Target Reached', 'Normal', 'suffolk', 'Strong muscular loin profile in feeding gate RGB.'),
  makeAnimal('VRT-S203', 'Pippin', 'Sheep', 'Dorper', 10, 'Female', 'Sheep Pen 02', 52, -0.04, 68, 'Weight Loss', 'Attention Required', 'dorper', 'Noticeable dip in estimated chest width & weight.', 'loss'),
  makeAnimal('VRT-S204', 'Gale', 'Sheep', 'Merino', 12, 'Male', 'Sheep Pen 02', 58, 0.18, 74, 'Optimal', 'Normal', 'merino', 'Normal flock weight progression.'),
  makeAnimal('VRT-S205', 'Fawn', 'Sheep', 'Suffolk', 9, 'Female', 'Sheep Pen 01', 46, 0.11, 68, 'Slow Growth', 'Monitor', 'suffolk', 'Slightly lagging peer cohort.', 'slow', false),

  makeAnimal('VRT-G301', 'Cedar', 'Goat', 'Boer', 14, 'Male', 'Goat Yard A', 58, 0.19, 72, 'Optimal', 'Normal', 'boer', 'Good frame height and chest depth.'),
  makeAnimal('VRT-G302', 'Nutmeg', 'Goat', 'Saanen', 16, 'Female', 'Goat Yard A', 51, 0.15, 62, 'Optimal', 'Normal', 'saanen', 'Captured at feeding gate during morning check.'),
  makeAnimal('VRT-G303', 'Kip', 'Goat', 'Boer', 11, 'Male', 'Goat Yard B', 44, 0.17, 65, 'Optimal', 'Normal', 'boer', 'Consistent weight gain across weekly gate passes.'),
];

export const INITIAL_ALERTS: AlertItem[] = [
  {
    id: 'ALT-001',
    animalId: 'VRT-C104',
    category: 'Abnormal Weight Loss',
    severity: 'Critical',
    timestamp: '2026-12-02T07:45:00Z',
    description: 'Estimated weight dropped by 15.6 kg (-3.1%) over the past 7 days compared to prior baseline.',
    recommendedAction: 'Conduct physical visual inspection, verify water/feed intake, and schedule veterinary check.',
    resolved: false,
  },
  {
    id: 'ALT-002',
    animalId: 'VRT-S203',
    category: 'Abnormal Weight Loss',
    severity: 'Critical',
    timestamp: '2026-12-02T06:20:00Z',
    description: 'Simulated RGB regression at the Feeding Gate detected a 4.2 kg decline over 10 days.',
    recommendedAction: 'Isolate for observation and check parasite/feed competition status.',
    resolved: false,
  },
  {
    id: 'ALT-003',
    animalId: 'VRT-C107',
    category: 'Slow Growth',
    severity: 'Warning',
    timestamp: '2026-12-01T17:10:00Z',
    description: 'Average daily gain fell to 0.35 kg/day (breed benchmark: 0.85 kg/day) over 14 days.',
    recommendedAction: 'Review forage/concentrate ration balance and monitor feedlot bunk access.',
    resolved: false,
  },
  {
    id: 'ALT-004',
    animalId: 'VRT-C112',
    category: 'Slow Growth',
    severity: 'Warning',
    timestamp: '2026-12-01T14:05:00Z',
    description: 'Charolais calf gain rate 42% below herd cohort average for age 13 months.',
    recommendedAction: 'Re-scan with lateral RGB angle to confirm body length estimate and assess nutrition.',
    resolved: false,
  },
  {
    id: 'ALT-005',
    animalId: 'VRT-C114',
    category: 'Unusual Weight Change',
    severity: 'Warning',
    timestamp: '2026-12-01T11:30:00Z',
    description: 'Single-scan estimated jump of +11.2 kg detected; may indicate posture occlusion or post-feed bloat.',
    recommendedAction: 'Capture confirmation scan under neutral standing posture.',
    resolved: false,
  },
  {
    id: 'ALT-006',
    animalId: 'VRT-S205',
    category: 'Missing Scheduled Scan',
    severity: 'Info',
    timestamp: '2026-11-30T19:00:00Z',
    description: 'Animal has not been captured passing through the Feeding Gate within the 48-hour window.',
    recommendedAction: 'Verify gate passage activity or perform a manual Feeding Gate RGB capture.',
    resolved: false,
  },
  {
    id: 'ALT-007',
    animalId: 'VRT-C101',
    category: 'AI Analysis Completed',
    severity: 'Info',
    timestamp: '2026-12-01T09:30:00Z',
    description: 'Feeding Gate Overhead RGB capture completed: 512.6 kg (±9.2 kg), confidence 95%.',
    recommendedAction: 'No action required. Record archived to growth timeline.',
    resolved: true,
  },
  {
    id: 'ALT-008',
    animalId: 'VRT-C105',
    category: 'Attention Required',
    severity: 'Info',
    timestamp: '2026-11-29T16:40:00Z',
    description: 'Animal reached 101% of target market weight (606.4 kg). Ready for sale/dispatch planning.',
    recommendedAction: 'Review Market Readiness schedule and prepare final weight verification.',
    resolved: false,
  },
];

export const INITIAL_PRIMARY_CAMERA: CameraDevice = {
  id: 'CAM-GATE-01',
  name: 'Feeding Gate Overhead RGB',
  location: 'Feeding Gate',
  type: 'Fixed RGB IP',
  status: 'Online',
  lastConnection: '2026-12-02 09:42',
  resolution: '1920x1080',
  fps: 30,
  autoScanEnabled: true,
  scanIntervalMinutes: 15,
  lowLightEnhance: true,
  monitoredAnimalsCount: 22,
};

export const INITIAL_SETTINGS: FarmSettings = {
  farmName: 'GreenValley Smart Ranch',
  farmCode: 'GV-AGRI-2026',
  location: 'Davis, California, USA',
  managerName: 'Dr. Elena Rostova',
  managerEmail: 'elena.rostova@greenvalley-verte.io',
  unit: 'kg',
  cattleTargetKg: 560,
  sheepTargetKg: 72,
  goatTargetKg: 65,
  alertThresholdLossPct: 2.5,
  autoNotifyOnScan: true,
  compactTables: false,
};
