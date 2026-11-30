import React from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Analytics } from '@vercel/analytics/react';
import { AppLayout } from './components/layout/AppLayout';
import { useSimulatorStore } from './store/simulatorStore';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { BasicSimulatorPage } from './features/basic-simulator/pages/BasicSimulatorPage';
import { LearnPage } from './features/learn/LearnPage';
import { AdvancedSimulatorPage } from './features/advanced-simulator/pages/AdvancedSimulatorPage';
import { KnowledgeCheckPage } from './features/knowledge-check/KnowledgeCheckPage';
import { usePageSeo } from './hooks/usePageSeo';

export const App: React.FC = () => {
  const { currentPage, navigateTo } = useSimulatorStore();

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pageParam = params.get('page');
    if (pageParam && ['dashboard', 'basic-simulator', 'learn', 'advanced-simulator', 'knowledge-check'].includes(pageParam)) {
      navigateTo(pageParam as any);
    }
    (window as any).navigateTo = navigateTo;
  }, [navigateTo]);

  const currentPath = currentPage === 'dashboard' ? '/' : `/${currentPage}`;

  // Update document title, meta description, canonical URL, and OG tags per page
  usePageSeo(currentPage);

  React.useEffect(() => {
    const targetSearch = currentPage === 'dashboard' ? '' : `?page=${currentPage}`;
    const currentSearch = window.location.search;
    if (currentSearch !== targetSearch && !(currentPage === 'dashboard' && currentSearch === '')) {
      const newUrl = targetSearch ? `${window.location.pathname}${targetSearch}` : window.location.pathname;
      window.history.replaceState({ page: currentPage }, '', newUrl);
    }
  }, [currentPage]);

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
      <SpeedInsights route={currentPath} />
      <Analytics route={currentPath} path={currentPath} />
    </>
  );
};

export default App;
