import React, { useState } from 'react';
import {
  LayoutDashboard,
  ScanLine,
  Database,
  TrendingUp,
  Sparkles,
  Bell,
  Camera,
  FileText,
  Settings,
  Menu,
  X,
  Search,
  ChevronRight,
  Cpu,
} from 'lucide-react';
import { useVerte } from '../context/VerteContext';
import { PageRoute } from '../types/verte';
import { VerteLogo } from './VerteLogo';

interface NavItem {
  id: PageRoute;
  label: string;
  icon: React.FC<{ className?: string }>;
  group: 'Monitor' | 'Intelligence' | 'Operations';
  badge?: number;
}

const PAGE_TITLES: Record<PageRoute, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Overview Dashboard',
    subtitle: 'Farm-wide RGB monitoring, weight estimates, and herd health summary',
  },
  'ai-analysis': {
    title: 'AI Weight Estimation & Live Analysis',
    subtitle: 'Single fixed Feeding Gate RGB camera pipeline for non-contact weight estimation',
  },
  livestock: {
    title: 'Livestock Management',
    subtitle: 'Registered herd database, ear-tag records, and observation status',
  },
  'animal-profile': {
    title: 'Individual Animal Profile',
    subtitle: 'Longitudinal weight trajectory, RGB scan history, and body measurements',
  },
  analytics: {
    title: 'Growth Analytics',
    subtitle: 'Herd-level daily, weekly, and monthly weight gain comparisons',
  },
  insights: {
    title: 'AI Insights & Predictions',
    subtitle: 'Simulated growth forecasts, anomaly detection, and market readiness',
  },
  alerts: {
    title: 'Alerts & Notifications',
    subtitle: 'Actionable livestock monitoring alerts and scan notifications',
  },
  cameras: {
    title: 'Camera & Monitoring',
    subtitle: 'Primary fixed RGB camera permanently mounted above the Feeding Gate',
  },
  reports: {
    title: 'Reports & Export',
    subtitle: 'Branded VERTE farm, animal, and scanning reports in PDF & CSV',
  },
  settings: {
    title: 'Settings & Model Information',
    subtitle: 'Farm configuration, prototype AI model cards, and user preferences',
  },
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentPage, navigate, alerts, animals, settings } = useVerte();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');

  const unresolvedCount = alerts.filter((a) => !a.resolved).length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Overview Dashboard', icon: LayoutDashboard, group: 'Monitor' },
    { id: 'ai-analysis', label: 'AI Weight Estimation', icon: ScanLine, group: 'Monitor' },
    { id: 'livestock', label: 'Livestock Database', icon: Database, group: 'Monitor' },
    { id: 'analytics', label: 'Growth Analytics', icon: TrendingUp, group: 'Intelligence' },
    { id: 'insights', label: 'AI Insights & Predictions', icon: Sparkles, group: 'Intelligence' },
    { id: 'alerts', label: 'Alerts & Notifications', icon: Bell, group: 'Intelligence', badge: unresolvedCount },
    { id: 'cameras', label: 'Camera & Monitoring', icon: Camera, group: 'Operations' },
    { id: 'reports', label: 'Reports & Export', icon: FileText, group: 'Operations' },
    { id: 'settings', label: 'Settings & Models', icon: Settings, group: 'Operations' },
  ];

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickSearch.trim().toUpperCase();
    if (!q) return;
    const match = animals.find(
      (a) => a.id.toUpperCase() === q || a.name.toUpperCase().includes(q)
    );
    if (match) {
      navigate('animal-profile', match.id);
      setQuickSearch('');
    } else {
      navigate('livestock');
    }
  };

  const pageMeta = PAGE_TITLES[currentPage];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#23613F] text-[#FAF5EE] select-none">
      {/* Brand Header */}
      <div className="px-5 pt-6 pb-5 border-b border-white/10 flex items-center justify-between">
        <button
          onClick={() => {
            navigate('dashboard');
            setMobileOpen(false);
          }}
          className="text-left focus:outline-none"
        >
          <VerteLogo variant="light" size="md" showTagline />
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#D9EAD3] hover:bg-white/10"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Farm Pill */}
      <div className="px-4 pt-4 pb-2">
        <div className="bg-[#1A4B30] border border-white/10 rounded-xl px-3.5 py-2.5">
          <div className="text-[11px] uppercase tracking-wider text-[#D9EAD3]/75 font-semibold">
            Active Farm
          </div>
          <div className="text-sm font-semibold text-[#FAF5EE] truncate mt-0.5">
            {settings.farmName}
          </div>
          <div className="text-[11px] text-[#D9EAD3]/80 flex items-center justify-between mt-1">
            <span>{animals.length} Animals</span>
            <span className="inline-flex items-center gap-1 text-[#4FBE74] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4FBE74]" />
              RGB Ready
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        {(['Monitor', 'Intelligence', 'Operations'] as const).map((group) => (
          <div key={group}>
            <div className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#D9EAD3]/65">
              {group}
            </div>
            <div className="space-y-1">
              {navItems
                .filter((item) => item.group === group)
                .map((item) => {
                  const Icon = item.icon;
                  const active =
                    currentPage === item.id ||
                    (currentPage === 'animal-profile' && item.id === 'livestock');
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        navigate(item.id);
                        setMobileOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                        active
                          ? 'bg-[#4FBE74] text-[#143622] font-semibold shadow-sm'
                          : 'text-[#EBF4E8]/90 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon
                          className={`w-4 h-4 flex-shrink-0 ${
                            active ? 'text-[#143622]' : 'text-[#D9EAD3]'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {typeof item.badge === 'number' && item.badge > 0 && (
                        <span
                          className={`ml-2 px-1.5 py-0.5 text-[11px] font-bold rounded-full ${
                            active
                              ? 'bg-[#143622] text-[#FAF5EE]'
                              : 'bg-[#FDECEB] text-[#A82C21]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </nav>

      {/* Prototype Simulation Disclaimer */}
      <div className="p-4 border-t border-white/10">
        <div className="bg-[#1A4B30]/90 border border-white/10 rounded-xl p-3 text-xs text-[#D9EAD3]/90">
          <div className="flex items-center gap-2 font-semibold text-[#FAF5EE] mb-1">
            <Cpu className="w-3.5 h-3.5 text-[#4FBE74]" />
            Prototype Simulation
          </div>
          <p className="leading-relaxed text-[11px] text-[#D9EAD3]/80">
            RGB vision, weight regression, and predictions are simulated for demonstration.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAF5EE] text-[#1B3224]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 w-[272px] flex-shrink-0 sticky top-0 h-screen no-print">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="relative flex-1 flex flex-col min-w-0 overflow-x-hidden">
        {/* Transparent VERTE Logo Picture Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none fixed inset-0 lg:left-[272px] z-0 flex items-center justify-center overflow-hidden no-print"
        >
          <img
            src="/verte-logo.png"
            alt=""
            className="w-[540px] max-w-[80vw] opacity-[0.06] object-contain"
          />
        </div>

        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-[#FAF5EE]/90 backdrop-blur border-b border-[#E4DACB] px-4 sm:px-7 py-3.5 no-print">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-[#E4DACB] bg-white text-[#1B3224] hover:bg-[#F2E9DC]"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-[#576B5E] font-medium">
                  <span>VERTE Platform</span>
                  <ChevronRight className="w-3 h-3" />
                  <span className="text-[#23613F] font-semibold truncate">
                    {pageMeta.title}
                  </span>
                </div>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-[#1B3224] truncate">
                  {pageMeta.title}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Quick Animal ID Search */}
              <form onSubmit={handleQuickSearchSubmit} className="hidden md:block relative">
                <Search className="w-4 h-4 text-[#576B5E] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Jump to ID (e.g. VRT-C101)..."
                  className="pl-9 pr-3 py-2 w-56 rounded-lg bg-white border border-[#E4DACB] text-sm text-[#1B3224] placeholder:text-[#8A9A90] focus:outline-none focus:border-[#23613F]"
                />
              </form>

              {/* Alerts Bell */}
              <button
                onClick={() => navigate('alerts')}
                className="relative p-2.5 rounded-lg bg-white border border-[#E4DACB] text-[#1B3224] hover:bg-[#F2E9DC] transition"
                title="View Alerts & Notifications"
              >
                <Bell className="w-4 h-4" />
                {unresolvedCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#C93B2E] text-white text-[10px] font-bold flex items-center justify-center">
                    {unresolvedCount}
                  </span>
                )}
              </button>

              {/* Primary CTA */}
              <button
                onClick={() => navigate('ai-analysis')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#4FBE74] hover:bg-[#3FA963] text-[#143622] font-semibold text-sm shadow-sm transition whitespace-nowrap"
              >
                <ScanLine className="w-4 h-4" />
                <span className="hidden sm:inline">New AI Scan</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="relative z-10 flex-1 px-4 sm:px-7 py-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
