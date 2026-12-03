import React from 'react';
import { VerteProvider, useVerte } from './context/VerteContext';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { AIAnalysisPage } from './pages/AIAnalysisPage';
import { LivestockPage } from './pages/LivestockPage';
import { AnimalProfilePage } from './pages/AnimalProfilePage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { InsightsPage } from './pages/InsightsPage';
import { AlertsPage } from './pages/AlertsPage';
import { CamerasPage } from './pages/CamerasPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';

const PageRouter: React.FC = () => {
  const { currentPage } = useVerte();

  switch (currentPage) {
    case 'dashboard':
      return <DashboardPage />;
    case 'ai-analysis':
      return <AIAnalysisPage />;
    case 'livestock':
      return <LivestockPage />;
    case 'animal-profile':
      return <AnimalProfilePage />;
    case 'analytics':
      return <AnalyticsPage />;
    case 'insights':
      return <InsightsPage />;
    case 'alerts':
      return <AlertsPage />;
    case 'cameras':
      return <CamerasPage />;
    case 'reports':
      return <ReportsPage />;
    case 'settings':
      return <SettingsPage />;
    default:
      return <DashboardPage />;
  }
};

export default function App() {
  return (
    <VerteProvider>
      <Layout>
        <PageRouter />
      </Layout>
    </VerteProvider>
  );
}
