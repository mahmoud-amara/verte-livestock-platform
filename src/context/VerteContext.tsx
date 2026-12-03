import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Animal,
  AlertItem,
  CameraDevice,
  FarmSettings,
  PageRoute,
  ScanRecord,
} from '../types/verte';
import {
  INITIAL_ALERTS,
  INITIAL_ANIMALS,
  INITIAL_PRIMARY_CAMERA,
  INITIAL_SETTINGS,
} from '../data/mockData';

interface VerteContextValue {
  currentPage: PageRoute;
  selectedAnimalId: string;
  preselectedScanAnimalId: string | null;
  navigate: (page: PageRoute, animalId?: string) => void;
  goToScanForAnimal: (animalId: string) => void;

  animals: Animal[];
  alerts: AlertItem[];
  camera: CameraDevice;
  settings: FarmSettings;

  addAnimal: (animal: Animal) => void;
  updateAnimal: (animalId: string, updates: Partial<Animal>) => void;
  saveScanToAnimal: (animalId: string, scan: ScanRecord) => void;
  toggleResolveAlert: (alertId: string) => void;
  resolveAllAlerts: () => void;
  addAlert: (alert: AlertItem) => void;
  updateCamera: (updates: Partial<CameraDevice>) => void;
  updateSettings: (updates: Partial<FarmSettings>) => void;
  resetPrototypeData: () => void;
}

const STORAGE_KEY = 'verte_prototype_state_v2';

const VerteContext = createContext<VerteContextValue | null>(null);

export const VerteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<PageRoute>('dashboard');
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>('VRT-C101');
  const [preselectedScanAnimalId, setPreselectedScanAnimalId] = useState<string | null>(null);

  const loadStored = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore storage errors
    }
    return null;
  };

  const stored = loadStored();

  const [animals, setAnimals] = useState<Animal[]>(stored?.animals ?? INITIAL_ANIMALS);
  const [alerts, setAlerts] = useState<AlertItem[]>(stored?.alerts ?? INITIAL_ALERTS);
  const [camera, setCamera] = useState<CameraDevice>(stored?.camera ?? INITIAL_PRIMARY_CAMERA);
  const [settings, setSettings] = useState<FarmSettings>(stored?.settings ?? INITIAL_SETTINGS);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ animals, alerts, camera, settings })
      );
    } catch {
      // ignore quota errors
    }
  }, [animals, alerts, camera, settings]);

  const navigate = (page: PageRoute, animalId?: string) => {
    if (animalId) setSelectedAnimalId(animalId);
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToScanForAnimal = (animalId: string) => {
    setPreselectedScanAnimalId(animalId);
    setCurrentPage('ai-analysis');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addAnimal = (animal: Animal) => {
    setAnimals((prev) => [animal, ...prev]);
  };

  const updateAnimal = (animalId: string, updates: Partial<Animal>) => {
    setAnimals((prev) =>
      prev.map((a) => (a.id === animalId ? { ...a, ...updates } : a))
    );
  };

  const saveScanToAnimal = (animalId: string, scan: ScanRecord) => {
    setAnimals((prev) =>
      prev.map((a) => {
        if (a.id !== animalId) return a;
        const prevWeight = a.currentWeightKg;
        const deltaPct = ((scan.estimatedWeightKg - prevWeight) / Math.max(1, prevWeight)) * 100;
        let nextGrowth = a.growthStatus;
        let nextHealth = a.healthStatus;

        if (deltaPct <= -settings.alertThresholdLossPct) {
          nextGrowth = 'Weight Loss';
          nextHealth = 'Attention Required';
        } else if (scan.estimatedWeightKg >= a.targetMarketWeightKg) {
          nextGrowth = 'Target Reached';
          nextHealth = 'Normal';
        } else {
          nextGrowth = 'Optimal';
          nextHealth = 'Normal';
        }

        return {
          ...a,
          currentWeightKg: scan.estimatedWeightKg,
          lastScanDate: scan.timestamp.slice(0, 10),
          growthStatus: nextGrowth,
          healthStatus: nextHealth,
          scans: [...a.scans, scan],
        };
      })
    );

    if (settings.autoNotifyOnScan) {
      const newAlert: AlertItem = {
        id: `ALT-${Date.now().toString().slice(-5)}`,
        animalId,
        category: 'AI Analysis Completed',
        severity: 'Info',
        timestamp: scan.timestamp,
        description: `Simulated RGB scan saved: ${scan.estimatedWeightKg} kg (±${scan.uncertaintyKg} kg), confidence ${Math.round(scan.confidence * 100)}%.`,
        recommendedAction: 'Review updated growth curve on the animal profile.',
        resolved: false,
      };
      setAlerts((prev) => [newAlert, ...prev]);
    }
  };

  const toggleResolveAlert = (alertId: string) => {
    setAlerts((prev) =>
      prev.map((al) => (al.id === alertId ? { ...al, resolved: !al.resolved } : al))
    );
  };

  const resolveAllAlerts = () => {
    setAlerts((prev) => prev.map((al) => ({ ...al, resolved: true })));
  };

  const addAlert = (alert: AlertItem) => {
    setAlerts((prev) => [alert, ...prev]);
  };

  const updateCamera = (updates: Partial<CameraDevice>) => {
    setCamera((prev) => ({ ...prev, ...updates }));
  };

  const updateSettings = (updates: Partial<FarmSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  const resetPrototypeData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setAnimals(INITIAL_ANIMALS);
    setAlerts(INITIAL_ALERTS);
    setCamera(INITIAL_PRIMARY_CAMERA);
    setSettings(INITIAL_SETTINGS);
  };

  return (
    <VerteContext.Provider
      value={{
        currentPage,
        selectedAnimalId,
        preselectedScanAnimalId,
        navigate,
        goToScanForAnimal,
        animals,
        alerts,
        camera,
        settings,
        addAnimal,
        updateAnimal,
        saveScanToAnimal,
        toggleResolveAlert,
        resolveAllAlerts,
        addAlert,
        updateCamera,
        updateSettings,
        resetPrototypeData,
      }}
    >
      {children}
    </VerteContext.Provider>
  );
};

export const useVerte = (): VerteContextValue => {
  const ctx = useContext(VerteContext);
  if (!ctx) throw new Error('useVerte must be used within VerteProvider');
  return ctx;
};
