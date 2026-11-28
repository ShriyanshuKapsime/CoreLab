import React from 'react';
import { 
  Search, 
  Binary, 
  Database, 
  Code, 
  History,
  BookOpen
} from 'lucide-react';
import { useSimulatorStore } from '../../../store/simulatorStore';
import type { SupportingTab } from '../../../store/simulatorStore';
import { ComponentInspectorPanel } from './ComponentInspectorPanel';
import { RegisterPanel } from './RegisterPanel';
import { MemoryPanel } from './MemoryPanel';
import { InstructionPanel } from './InstructionPanel';
import { ExecutionHistoryPanel } from './ExecutionHistoryPanel';
import { EducationalExplanationPanel } from './EducationalExplanationPanel';

export const SupportingWorkbench: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    selectedComponent, 
    cpuEngine
  } = useSimulatorStore();

  const historyLength = (cpuEngine as any).history?.getLength() || 0;

  const tabs: { id: SupportingTab; label: string; icon: React.ReactNode; badge?: string | number }[] = [
    { 
      id: 'inspector', 
      label: 'Inspector', 
      icon: <Search className="w-3.5 h-3.5" />,
      badge: selectedComponent ? String(selectedComponent) : undefined
    },
    { 
      id: 'registers', 
      label: 'Registers', 
      icon: <Binary className="w-3.5 h-3.5" /> 
    },
    { 
      id: 'memory', 
      label: 'Data RAM', 
      icon: <Database className="w-3.5 h-3.5" /> 
    },
    { 
      id: 'code', 
      label: 'Code', 
      icon: <Code className="w-3.5 h-3.5" /> 
    },
    { 
      id: 'history', 
      label: 'History', 
      icon: <History className="w-3.5 h-3.5" />,
      badge: historyLength > 0 ? historyLength : undefined
    },
    { 
      id: 'explainer', 
      label: 'Explainer', 
      icon: <BookOpen className="w-3.5 h-3.5" /> 
    },
  ];

  return (
    <div className="bg-[#1F2937] border border-[#374151] rounded-xl shadow-md flex flex-col h-full min-h-[460px] lg:min-h-[580px] p-3.5 text-[#F9FAFB]" data-tour="registers-panel">
      {/* Tab Navigation Header */}
      <div className="flex items-center space-x-1 border-b border-[#374151] pb-2 mb-3 overflow-x-auto scrollbar-none pb-1.5">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#3A4553] text-[#34D399] border border-[#4B5563] shadow-xs'
                  : 'text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#2A3441]'
              }`}
            >
              <span className={isActive ? 'text-[#34D399]' : 'text-[#6B7280]'}>
                {tab.icon}
              </span>
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded-full ${
                  isActive ? 'bg-[#064E3B] text-[#34D399] border border-emerald-500/40' : 'bg-[#111827] text-[#9CA3AF]'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content Display */}
      <div className="flex-1 flex flex-col">
        {activeTab === 'inspector' && (
          <ComponentInspectorPanel 
            onClose={() => setActiveTab('registers')}
          />
        )}
        {activeTab === 'registers' && <RegisterPanel />}
        {activeTab === 'memory' && <MemoryPanel />}
        {activeTab === 'code' && <InstructionPanel />}
        {activeTab === 'history' && <ExecutionHistoryPanel />}
        {activeTab === 'explainer' && <EducationalExplanationPanel compact={true} />}
      </div>
    </div>
  );
};
