import React from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { AppLayout } from './components/layout/AppLayout';
import { useSimulatorStore } from './store/simulatorStore';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { BasicSimulatorPage } from './features/basic-simulator/pages/BasicSimulatorPage';
import { LearnPage } from './features/learn/LearnPage';
import { AdvancedSimulatorPage } from './features/advanced-simulator/pages/AdvancedSimulatorPage';
import { KnowledgeCheckPage } from './features/knowledge-check/KnowledgeCheckPage';

export const App: React.FC = () => {
  const { currentPage } = useSimulatorStore();

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'basic-simulator':
        return <BasicSimulatorPage />;
      case 'learn':
        return <LearnPage />;
      case 'advanced-simulator':
        return <AdvancedSimulatorPage />;
      case 'knowledge-check':
        return <KnowledgeCheckPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <>
      <AppLayout>
        {renderCurrentPage()}
      </AppLayout>
      <SpeedInsights />
    </>
  );
};

export default App;
