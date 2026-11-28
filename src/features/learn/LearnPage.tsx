import React from 'react';
import { useLearnStore } from '../../store/learnStore';
import { LearnLandingPage } from './pages/LearnLandingPage';
import { ConceptAcademyPage } from './pages/ConceptAcademyPage';
import { ComponentExplorerPage } from './pages/ComponentExplorerPage';

export const LearnPage: React.FC = () => {
  const { activeArea } = useLearnStore();

  switch (activeArea) {
    case 'landing':
      return <LearnLandingPage />;
    case 'academy':
      return <ConceptAcademyPage />;
    case 'explorer':
      return <ComponentExplorerPage />;
    default:
      return <LearnLandingPage />;
  }
};
