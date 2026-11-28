import React from 'react';
import { SimulatorHeader } from '../components/SimulatorHeader';
import { ExecutionControls } from '../components/ExecutionControls';
import { CPUArchitectureView } from '../components/CPUArchitectureView';
import { EducationalExplanationPanel } from '../components/EducationalExplanationPanel';
import { SupportingWorkbench } from '../components/SupportingWorkbench';
import { usePageTour } from '../../onboarding';

export const BasicSimulatorPage: React.FC = () => {
  usePageTour('basic-simulator');

  return (
    <div className="space-y-3 pb-6">
      {/* 1. Compact Experiment Header & Live Stats */}
      <SimulatorHeader />

      {/* 2. Execution Controls (Step Micro-Op, Next Instruction, Autoplay, Mode, Speed) */}
      <ExecutionControls />

      {/* 3. Integrated Central Workspace: Datapath + Explanation (Left) & Tabbed Workbench (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
        {/* Left Column (Central Datapath & Structured Educational Explanations) */}
        <div className="lg:col-span-7 xl:col-span-7 space-y-3">
          <CPUArchitectureView />
          <EducationalExplanationPanel />
        </div>

        {/* Right Column (Integrated Supporting Workbench with Inspector, Regs, RAM Dump, Code, History, Explainer) */}
        <div className="lg:col-span-5 xl:col-span-5 sticky top-16">
          <SupportingWorkbench />
        </div>
      </div>
    </div>
  );
};
