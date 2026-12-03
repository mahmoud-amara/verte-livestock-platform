import React, { useMemo, useState } from 'react';
import { Bell, CheckCheck, CheckCircle2, RotateCcw } from 'lucide-react';
import { useVerte } from '../context/VerteContext';
import { StatusBadge } from '../components/StatusBadge';

export const AlertsPage: React.FC = () => {
  const { alerts, toggleResolveAlert, resolveAllAlerts, navigate } = useVerte();

  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'UNRESOLVED' | 'RESOLVED'>('ALL');
  const [dateFilter, setDateFilter] = useState('');

  const filtered = useMemo(() => {
    return alerts.filter((al) => {
      if (categoryFilter !== 'ALL' && al.category !== categoryFilter) return false;
      if (severityFilter !== 'ALL' && al.severity !== severityFilter) return false;
      if (statusFilter === 'UNRESOLVED' && al.resolved) return false;
      if (statusFilter === 'RESOLVED' && !al.resolved) return false;
      if (dateFilter && !al.timestamp.startsWith(dateFilter)) return false;
      return true;
    });
  }, [alerts, categoryFilter, severityFilter, statusFilter, dateFilter]);

  const unresolvedCount = alerts.filter((a) => !a.resolved).length;
  const criticalCount = alerts.filter((a) => !a.resolved && a.severity === 'Critical').length;

  return (
    <div className="space-y-5">
      {/* Top Summary & Bulk Resolve */}
      <div className="bg-white rounded-xl border border-[#E4DACB] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-lg bg-[#E6F4EA] text-[#23613F]">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-[#576B5E]">Active Unresolved</div>
              <div className="text-xl font-bold text-[#1B3224]">{unresolvedCount} Alerts</div>
            </div>
          </div>
          <div className="h-8 w-px bg-[#E4DACB] hidden sm:block" />
          <div>
            <div className="text-xs text-[#576B5E]">Critical Priority</div>
            <div className="text-xl font-bold text-[#A82C21]">{criticalCount}</div>
          </div>
        </div>

        <button
          onClick={resolveAllAlerts}
          disabled={unresolvedCount === 0}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#23613F] hover:bg-[#1A4B30] disabled:opacity-50 text-white text-xs font-semibold transition"
        >
          <CheckCheck className="w-4 h-4" />
          Mark All as Resolved
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-[#E4DACB] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
        >
          <option value="ALL">All Alert Categories</option>
          <option value="Abnormal Weight Loss">Abnormal Weight Loss</option>
          <option value="Slow Growth">Slow Growth</option>
          <option value="Unusual Weight Change">Unusual Weight Change</option>
          <option value="Missing Scheduled Scan">Missing Scheduled Scan</option>
          <option value="Attention Required">Attention Required</option>
          <option value="AI Analysis Completed">AI Analysis Completed</option>
        </select>

        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
        >
          <option value="ALL">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="Warning">Warning</option>
          <option value="Info">Info</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'UNRESOLVED' | 'RESOLVED')}
          className="px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
        >
          <option value="ALL">All Statuses</option>
          <option value="UNRESOLVED">Unresolved Only</option>
          <option value="RESOLVED">Resolved Only</option>
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-sm"
        />
      </div>

      {/* Alerts List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#E4DACB] p-10 text-center text-sm text-[#576B5E]">
            No alerts match the selected filters.
          </div>
        ) : (
          filtered.map((al) => (
            <div
              key={al.id}
              className={`bg-white rounded-xl border p-4 sm:p-5 transition ${
                al.resolved ? 'border-[#E4DACB] opacity-75' : 'border-[#D5C9B6] shadow-sm'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => navigate('animal-profile', al.animalId)}
                      className="px-2.5 py-0.5 rounded bg-[#23613F] text-white text-xs font-bold hover:bg-[#1A4B30]"
                    >
                      {al.animalId}
                    </button>
                    <span className="text-sm font-bold text-[#1B3224]">{al.category}</span>
                    <StatusBadge label={al.resolved ? 'Resolved' : al.severity} />
                    <span className="text-xs text-[#576B5E] tabular-nums">
                      {al.timestamp.replace('T', ' ').slice(0, 16)} UTC
                    </span>
                  </div>
                  <p className="text-sm text-[#1B3224]">{al.description}</p>
                  <p className="text-xs text-[#576B5E]">
                    <strong>Recommended Next Action:</strong> {al.recommendedAction}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => navigate('animal-profile', al.animalId)}
                    className="px-3 py-2 rounded-lg bg-[#FAF5EE] border border-[#E4DACB] text-xs font-semibold text-[#1B3224] hover:bg-[#F2E9DC]"
                  >
                    View Animal
                  </button>
                  <button
                    onClick={() => toggleResolveAlert(al.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                      al.resolved
                        ? 'bg-[#EFE9DF] text-[#4E5F54] hover:bg-[#E4DACB]'
                        : 'bg-[#4FBE74] hover:bg-[#3FA963] text-[#143622]'
                    }`}
                  >
                    {al.resolved ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" /> Reopen
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mark as Resolved
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
