import React, { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, Printer } from 'lucide-react';
import { useVerte } from '../context/VerteContext';
import { VerteLogo } from '../components/VerteLogo';
import { StatusBadge } from '../components/StatusBadge';

type ReportType =
  | 'farm-growth'
  | 'individual-animal'
  | 'weight-estimation'
  | 'ai-scanning'
  | 'abnormal-growth'
  | 'monthly-performance';

const REPORT_TYPES: { id: ReportType; title: string; desc: string }[] = [
  { id: 'farm-growth', title: 'Farm Growth Report', desc: 'Complete herd weight & growth status summary' },
  { id: 'individual-animal', title: 'Individual Animal Report', desc: 'Detailed scan history & measurements for one animal' },
  { id: 'weight-estimation', title: 'Weight Estimation Report', desc: 'Latest 2D RGB weight & uncertainty estimates' },
  { id: 'ai-scanning', title: 'AI Scanning Report', desc: 'Recent computer vision scan log & confidence' },
  { id: 'abnormal-growth', title: 'Abnormal Growth Report', desc: 'Slow growth & weight-loss watchlist' },
  { id: 'monthly-performance', title: 'Monthly Performance Report', desc: 'Species & breed monthly productivity' },
];

export const ReportsPage: React.FC = () => {
  const { animals, alerts, settings } = useVerte();
  const [reportType, setReportType] = useState<ReportType>('farm-growth');
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>(animals[0]?.id || 'VRT-C101');
  const [startDate, setStartDate] = useState('2026-10-01');
  const [endDate, setEndDate] = useState('2026-12-02');

  const selectedAnimal = animals.find((a) => a.id === selectedAnimalId) || animals[0];

  const reportRows = useMemo(() => {
    if (reportType === 'individual-animal') {
      return selectedAnimal.scans.map((s) => ({
        col1: s.id,
        col2: s.timestamp.slice(0, 10),
        col3: `${s.estimatedWeightKg} kg (±${s.uncertaintyKg})`,
        col4: `${s.measurements.bodyLengthCm} / ${s.measurements.bodyHeightCm} / ${s.measurements.chestWidthCm} cm`,
        col5: `${Math.round(s.confidence * 100)}%`,
        status: selectedAnimal.growthStatus,
      }));
    }

    if (reportType === 'abnormal-growth') {
      return animals
        .filter((a) => a.growthStatus === 'Weight Loss' || a.growthStatus === 'Slow Growth')
        .map((a) => ({
          col1: a.id,
          col2: `${a.name} (${a.breed})`,
          col3: `${a.currentWeightKg} kg`,
          col4: a.penLocation,
          col5: a.lastScanDate,
          status: a.growthStatus,
        }));
    }

    if (reportType === 'ai-scanning') {
      return animals
        .flatMap((a) =>
          a.scans.map((s) => ({
            col1: s.id,
            col2: `${a.id} (${a.name})`,
            col3: `${s.estimatedWeightKg} kg`,
            col4: s.cameraName,
            col5: `${Math.round(s.confidence * 100)}%`,
            status: s.timestamp.slice(0, 10),
          }))
        )
        .slice(0, 15);
    }

    return animals.map((a) => ({
      col1: a.id,
      col2: `${a.name} • ${a.species}`,
      col3: `${a.currentWeightKg} kg`,
      col4: `${a.breed} (${a.ageMonths} mo)`,
      col5: a.lastScanDate,
      status: a.growthStatus,
    }));
  }, [reportType, animals, selectedAnimal]);

  const exportCsv = () => {
    const headers = ['ID/Ref', 'Subject', 'Weight/Value', 'Details', 'Metric/Date', 'Status'];
    const csvLines = [
      headers.join(','),
      ...reportRows.map((r) =>
        [r.col1, r.col2, r.col3, r.col4, r.col5, r.status]
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(',')
      ),
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `VERTE-${reportType}-${endDate}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const activeMeta = REPORT_TYPES.find((r) => r.id === reportType)!;

  return (
    <div className="space-y-6">
      {/* Controls (hidden when printing) */}
      <div className="bg-white rounded-xl border border-[#E4DACB] p-5 space-y-4 no-print">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {REPORT_TYPES.map((rt) => (
            <button
              key={rt.id}
              onClick={() => setReportType(rt.id)}
              className={`text-left p-3.5 rounded-xl border transition ${
                reportType === rt.id
                  ? 'bg-[#23613F] text-[#FAF5EE] border-[#23613F]'
                  : 'bg-[#FAF5EE] text-[#1B3224] border-[#E4DACB] hover:border-[#23613F]'
              }`}
            >
              <div className="font-bold text-sm">{rt.title}</div>
              <div
                className={`text-xs mt-0.5 ${
                  reportType === rt.id ? 'text-[#D9EAD3]/85' : 'text-[#576B5E]'
                }`}
              >
                {rt.desc}
              </div>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EDE4D5]">
          <div className="flex flex-wrap items-center gap-3">
            {reportType === 'individual-animal' && (
              <select
                value={selectedAnimalId}
                onChange={(e) => setSelectedAnimalId(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-xs font-semibold"
              >
                {animals.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.id} — {a.name}
                  </option>
                ))}
              </select>
            )}
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-xs"
            />
            <span className="text-xs text-[#576B5E]">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-xs"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={exportCsv}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#E4DACB] hover:bg-[#FAF5EE] text-xs font-semibold text-[#1B3224]"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#23613F]" />
              Export CSV
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#4FBE74] hover:bg-[#3FA963] text-[#143622] text-xs font-semibold"
            >
              <Printer className="w-4 h-4" />
              Export / Print PDF
            </button>
          </div>
        </div>
      </div>

      {/* Branded VERTE Report Preview */}
      <div className="bg-white rounded-2xl border border-[#E4DACB] p-6 sm:p-8 shadow-sm print-only-container space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b-2 border-[#23613F]">
          <VerteLogo variant="dark" size="md" showTagline />
          <div className="sm:text-right text-xs text-[#576B5E]">
            <div className="font-bold text-sm text-[#1B3224]">{settings.farmName}</div>
            <div>{settings.location} • Code: {settings.farmCode}</div>
            <div>
              Reporting Window: {startDate} to {endDate}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1B3224]">
              {activeMeta.title}
            </h2>
            <p className="text-xs text-[#576B5E]">{activeMeta.desc}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF5EE] border border-[#E4DACB] text-xs font-semibold text-[#23613F]">
            <Download className="w-3.5 h-3.5" />
            {reportRows.length} Records
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-lg bg-[#FAF5EE] border border-[#E4DACB]">
            <div className="text-[11px] text-[#576B5E]">Total Herd</div>
            <div className="text-lg font-bold text-[#1B3224]">{animals.length} Animals</div>
          </div>
          <div className="p-3 rounded-lg bg-[#FAF5EE] border border-[#E4DACB]">
            <div className="text-[11px] text-[#576B5E]">Avg Est. Weight</div>
            <div className="text-lg font-bold text-[#1B3224]">
              {(
                animals.reduce((s, a) => s + a.currentWeightKg, 0) / Math.max(1, animals.length)
              ).toFixed(1)}{' '}
              kg
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#FAF5EE] border border-[#E4DACB]">
            <div className="text-[11px] text-[#576B5E]">Unresolved Alerts</div>
            <div className="text-lg font-bold text-[#A82C21]">
              {alerts.filter((al) => !al.resolved).length}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#FAF5EE] border border-[#E4DACB]">
            <div className="text-[11px] text-[#576B5E]">Data Mode</div>
            <div className="text-lg font-bold text-[#23613F]">Simulated RGB</div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAF5EE] border-y border-[#E4DACB] text-[11px] uppercase text-[#576B5E]">
                <th className="py-2.5 px-3">ID / Ref</th>
                <th className="py-2.5 px-3">Subject</th>
                <th className="py-2.5 px-3">Est. Weight</th>
                <th className="py-2.5 px-3">Details / Measurements</th>
                <th className="py-2.5 px-3">Date / Confidence</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE4D5]">
              {reportRows.map((row, idx) => (
                <tr key={idx}>
                  <td className="py-2.5 px-3 font-bold text-[#23613F]">{row.col1}</td>
                  <td className="py-2.5 px-3 font-medium text-[#1B3224]">{row.col2}</td>
                  <td className="py-2.5 px-3 font-bold tabular-nums">{row.col3}</td>
                  <td className="py-2.5 px-3 text-[#576B5E]">{row.col4}</td>
                  <td className="py-2.5 px-3 text-[#576B5E] tabular-nums">{row.col5}</td>
                  <td className="py-2.5 px-3">
                    <StatusBadge label={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pt-4 border-t border-[#EDE4D5] text-[11px] text-[#576B5E] flex flex-wrap justify-between gap-2">
          <span>Generated by VERTE Smart Livestock Platform (Prototype Simulation)</span>
          <span>Prepared for {settings.managerName}</span>
        </div>
      </div>
    </div>
  );
};
