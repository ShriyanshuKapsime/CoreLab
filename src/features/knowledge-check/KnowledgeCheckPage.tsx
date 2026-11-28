import React from 'react';
import { useAssessmentStore } from '../../store/assessmentStore';
import { KnowledgeCheckHub } from './components/KnowledgeCheckHub';
import { QuizSessionView } from './components/QuizSessionView';
import { QuizResultView } from './components/QuizResultView';

export const KnowledgeCheckPage: React.FC = () => {
  const { activeView } = useAssessmentStore();

  switch (activeView) {
    case 'quiz':
      return <QuizSessionView />;
    case 'result':
      return <QuizResultView />;
    case 'hub':
    default:
      return <KnowledgeCheckHub />;
  }
};
