import React, { useMemo, useState } from 'react';
import {
  Grid,
  List,
  Plus,
  Search,
  X,
  ArrowUpRight,
  Filter,
} from 'lucide-react';
import { useVerte } from '../context/VerteContext';
import { Animal, Species } from '../types/verte';
import { AnimalAvatar } from '../components/AnimalAvatar';
import { StatusBadge } from '../components/StatusBadge';

export const LivestockPage: React.FC = () => {
  const { animals, addAnimal, navigate, settings } = useVerte();

  const [searchQuery, setSearchQuery] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState<string>('ALL');
  const [breedFilter, setBreedFilter] = useState<string>('ALL');
  const [ageFilter, setAgeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({
    name: '',
    species: 'Cattle' as Species,
    breed: 'Black Angus',
    ageMonths: 14,
    gender: 'Female' as 'Male' | 'Female',
    penLocation: 'Barn A - Pen 01',
    currentWeightKg: 380,
    targetMarketWeightKg: 560,
    notes: '',
  });

  const uniqueBreeds = useMemo(() => {
    const set = new Set(animals.map((a) => a.breed));
    return Array.from(set).sort();
  }, [animals]);

  const filteredAnimals = useMemo(() => {
    return animals.filter((a) => {
      const q = searchQuery.trim().toLowerCase();
      if (
        q &&
        !a.id.toLowerCase().includes(q) &&
        !a.name.toLowerCase().includes(q) &&
        !a.breed.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (speciesFilter !== 'ALL' && a.species !== speciesFilter) return false;
      if (breedFilter !== 'ALL' && a.breed !== breedFilter) return false;
      if (statusFilter !== 'ALL' && a.growthStatus !== statusFilter && a.healthStatus !== statusFilter)
        return false;
      if (ageFilter === 'YOUNG' && a.ageMonths > 12) return false;
      if (ageFilter === 'MID' && (a.ageMonths <= 12 || a.ageMonths > 18)) return false;
      if (ageFilter === 'MATURE' && a.ageMonths <= 18) return false;
      return true;
    });
  }, [animals, searchQuery, speciesFilter, breedFilter, ageFilter, statusFilter]);

  const handleAddAnimal = (e: React.FormEvent) => {
    e.preventDefault();
    const prefix = form.species === 'Cattle' ? 'C' : form.species === 'Sheep' ? 'S' : 'G';
    const nextNum = 100 + animals.length + 1;
    const newId = `VRT-${prefix}${nextNum}`;
    const today = new Date().toISOString().slice(0, 10);

    const newAnimal: Animal = {
      id: newId,
      name: form.name.trim() || `Livestock ${nextNum}`,
      species: form.species,
      breed: form.breed,
      ageMonths: Number(form.ageMonths),
      gender: form.gender,
      registrationDate: today,
      penLocation: form.penLocation,
      currentWeightKg: Number(form.currentWeightKg),
      targetMarketWeightKg: Number(form.targetMarketWeightKg),
      lastScanDate: today,
      growthStatus: 'Optimal',
      healthStatus: 'Normal',
      monitored: true,
      coatPattern:
        form.species === 'Cattle'
          ? 'black-angus'
          : form.species === 'Sheep'
          ? 'merino'
          : 'boer',
      notes: form.notes || 'Newly registered livestock record.',
      scans: [
        {
          id: `SCN-${Date.now().toString().slice(-6)}`,
          animalId: newId,
          timestamp: new Date().toISOString(),
          estimatedWeightKg: Number(form.currentWeightKg),
          uncertaintyKg: Number((Number(form.currentWeightKg) * 0.02).toFixed(1)),
          confidence: 0.92,
          measurements: {
            bodyLengthCm: form.species === 'Cattle' ? 148 : 82,
            bodyHeightCm: form.species === 'Cattle' ? 128 : 68,
            chestWidthCm: form.species === 'Cattle' ? 54 : 30,
            visualBodyIndex: 66,
          },
          cameraId: 'CAM-GATE-01',
          cameraName: 'Feeding Gate Overhead RGB',
          sourceType: 'RGB Camera',
          modelVersion: 'VERTE-RegNet v2.4 (Sim)',
          isSimulated: true,
        },
      ],
    };

    addAnimal(newAnimal);
    setShowAddModal(false);
    setForm({ ...form, name: '', notes: '' });
  };

  return (
    <div className="space-y-5">
      {/* Header & Controls Bar */}
      <div className="bg-white rounded-xl border border-[#E4DACB] p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1B3224]">
              Registered Herd ({filteredAnimals.length} of {animals.length})
            </h2>
            <p className="text-xs text-[#576B5E]">
              Search by ear-tag ID, filter by species, breed, age, or status, and open any profile
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="inline-flex rounded-lg bg-[#FAF5EE] border border-[#E4DACB] p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition ${
                  viewMode === 'grid'
                    ? 'bg-[#23613F] text-white'
                    : 'text-[#576B5E] hover:text-[#1B3224]'
                }`}
                title="Grid View"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-md transition ${
                  viewMode === 'table'
                    ? 'bg-[#23613F] text-white'
                    : 'text-[#576B5E] hover:text-[#1B3224]'
                }`}
                title="Table View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#4FBE74] hover:bg-[#3FA963] text-[#143622] font-semibold text-sm transition"
            >
              <Plus className="w-4 h-4" />
              Add New Animal
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#576B5E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ID, name, breed..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm focus:outline-none focus:border-[#23613F]"
            />
          </div>

          <select
            value={speciesFilter}
            onChange={(e) => setSpeciesFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm text-[#1B3224]"
          >
            <option value="ALL">All Species</option>
            <option value="Cattle">Cattle</option>
            <option value="Sheep">Sheep</option>
            <option value="Goat">Goat</option>
          </select>

          <select
            value={breedFilter}
            onChange={(e) => setBreedFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm text-[#1B3224]"
          >
            <option value="ALL">All Breeds</option>
            {uniqueBreeds.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            value={ageFilter}
            onChange={(e) => setAgeFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm text-[#1B3224]"
          >
            <option value="ALL">All Ages</option>
            <option value="YOUNG">&le; 12 months</option>
            <option value="MID">13–18 months</option>
            <option value="MATURE">&gt; 18 months</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm text-[#1B3224]"
          >
            <option value="ALL">All Statuses</option>
            <option value="Optimal">Optimal</option>
            <option value="Target Reached">Target Reached</option>
            <option value="Slow Growth">Slow Growth</option>
            <option value="Weight Loss">Weight Loss</option>
            <option value="Attention Required">Attention Required</option>
          </select>
        </div>
      </div>

      {/* Empty State */}
      {filteredAnimals.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E4DACB] p-12 text-center space-y-3">
          <Filter className="w-8 h-8 text-[#576B5E] mx-auto" />
          <h3 className="font-display text-lg font-bold text-[#1B3224]">
            No livestock match your current filters
          </h3>
          <p className="text-xs text-[#576B5E]">
            Try clearing the search query or resetting the species/status filters.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSpeciesFilter('ALL');
              setBreedFilter('ALL');
              setAgeFilter('ALL');
              setStatusFilter('ALL');
            }}
            className="px-4 py-2 rounded-lg bg-[#23613F] text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredAnimals.map((animal) => (
            <div
              key={animal.id}
              onClick={() => navigate('animal-profile', animal.id)}
              className="bg-white rounded-xl border border-[#E4DACB] overflow-hidden hover:border-[#23613F] hover:shadow-md transition cursor-pointer flex flex-col"
            >
              <div className="p-3 pb-0">
                <AnimalAvatar species={animal.species} coatPattern={animal.coatPattern} />
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#23613F] tracking-wide">
                      {animal.id}
                    </span>
                    <StatusBadge label={animal.growthStatus} />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#1B3224] mt-1">
                    {animal.name}
                  </h3>
                  <p className="text-xs text-[#576B5E]">
                    {animal.species} • {animal.breed} • {animal.gender}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#EDE4D5] text-xs">
                  <div>
                    <span className="text-[#576B5E] block text-[11px]">Est. Weight</span>
                    <span className="font-bold text-sm text-[#1B3224] tabular-nums">
                      {animal.currentWeightKg} {settings.unit}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#576B5E] block text-[11px]">Age</span>
                    <span className="font-semibold text-[#1B3224]">{animal.ageMonths} mo</span>
                  </div>
                  <div>
                    <span className="text-[#576B5E] block text-[11px]">Last Scan</span>
                    <span className="text-[#1B3224] tabular-nums">{animal.lastScanDate}</span>
                  </div>
                  <div>
                    <span className="text-[#576B5E] block text-[11px]">Health</span>
                    <span className="font-semibold text-[#1B3224]">{animal.healthStatus}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#EDE4D5] flex items-center justify-between text-[11px] text-[#576B5E]">
                  <span>Reg: {animal.registrationDate}</span>
                  <span className="font-semibold text-[#23613F] inline-flex items-center gap-0.5">
                    Open Profile <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="bg-white rounded-xl border border-[#E4DACB] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF5EE] border-b border-[#E4DACB] text-[11px] uppercase tracking-wider text-[#576B5E]">
                  <th className="py-3 px-4">Animal ID</th>
                  <th className="py-3 px-3">Species / Breed</th>
                  <th className="py-3 px-3">Age / Gender</th>
                  <th className="py-3 px-3">Est. Weight</th>
                  <th className="py-3 px-3">Growth Status</th>
                  <th className="py-3 px-3">Health</th>
                  <th className="py-3 px-3">Last Scan</th>
                  <th className="py-3 px-4 text-right">Registered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE4D5] text-sm">
                {filteredAnimals.map((a) => (
                  <tr
                    key={a.id}
                    onClick={() => navigate('animal-profile', a.id)}
                    className="hover:bg-[#FAF5EE] cursor-pointer transition"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <AnimalAvatar
                          species={a.species}
                          coatPattern={a.coatPattern}
                          size="sm"
                        />
                        <div>
                          <div className="font-bold text-[#23613F]">{a.id}</div>
                          <div className="text-xs text-[#1B3224] font-semibold">{a.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-medium text-[#1B3224]">{a.species}</div>
                      <div className="text-xs text-[#576B5E]">{a.breed}</div>
                    </td>
                    <td className="py-3 px-3 text-xs text-[#576B5E]">
                      {a.ageMonths} mo • {a.gender}
                    </td>
                    <td className="py-3 px-3 font-bold text-[#1B3224] tabular-nums">
                      {a.currentWeightKg} kg
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge label={a.growthStatus} />
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge label={a.healthStatus} />
                    </td>
                    <td className="py-3 px-3 text-xs text-[#576B5E] tabular-nums">
                      {a.lastScanDate}
                    </td>
                    <td className="py-3 px-4 text-right text-xs text-[#576B5E] tabular-nums">
                      {a.registrationDate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add New Animal Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddAnimal}
            className="bg-white rounded-2xl border border-[#E4DACB] max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#EDE4D5] pb-3">
              <h3 className="font-display text-xl font-bold text-[#1B3224]">
                Register New Livestock
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-[#576B5E] hover:bg-[#FAF5EE]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Clover II"
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">Species</label>
                <select
                  value={form.species}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      species: e.target.value as Species,
                      targetMarketWeightKg:
                        e.target.value === 'Cattle' ? 560 : e.target.value === 'Sheep' ? 72 : 65,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
                >
                  <option value="Cattle">Cattle</option>
                  <option value="Sheep">Sheep</option>
                  <option value="Goat">Goat</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">Breed</label>
                <input
                  type="text"
                  required
                  value={form.breed}
                  onChange={(e) => setForm({ ...form, breed: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                  Age (months)
                </label>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={form.ageMonths}
                  onChange={(e) => setForm({ ...form, ageMonths: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) =>
                    setForm({ ...form, gender: e.target.value as 'Male' | 'Female' })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                  Pen / Location
                </label>
                <input
                  type="text"
                  value={form.penLocation}
                  onChange={(e) => setForm({ ...form, penLocation: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                  Initial Est. Weight (kg)
                </label>
                <input
                  type="number"
                  min={5}
                  max={1500}
                  value={form.currentWeightKg}
                  onChange={(e) =>
                    setForm({ ...form, currentWeightKg: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                  Target Market Weight (kg)
                </label>
                <input
                  type="number"
                  min={10}
                  max={1500}
                  value={form.targetMarketWeightKg}
                  onChange={(e) =>
                    setForm({ ...form, targetMarketWeightKg: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#576B5E] mb-1">
                Initial Notes
              </label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Health observations, feeding group, etc."
                className="w-full px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-lg border border-[#E4DACB] text-sm font-semibold text-[#576B5E]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#4FBE74] hover:bg-[#3FA963] text-[#143622] text-sm font-semibold"
              >
                Register Animal
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
