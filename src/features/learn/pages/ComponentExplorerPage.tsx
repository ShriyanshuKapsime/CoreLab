import React, { useState } from 'react';
import { useLearnStore } from '../../../store/learnStore';
import {
  getAllExplorerComponents,
  getExplorerComponentById,
  type ComponentCategory
} from '../data/componentExplorerData';
import { ComponentExplorerNav } from '../components/explorer/ComponentExplorerNav';
import { ComponentCard } from '../components/explorer/ComponentCard';
import { ComponentDetailedView } from '../components/explorer/ComponentDetailedView';
import { TourReplayButton, usePageTour } from '../../onboarding';

export const ComponentExplorerPage: React.FC = () => {
  usePageTour('component-explorer');
  const { selectedExplorerComponentId, setSelectedExplorerComponent, setActiveArea } =
    useLearnStore();

  const allComponents = getAllExplorerComponents();
  const [selectedCategory, setSelectedCategory] = useState<ComponentCategory | 'all'>('all');

  const selectedComponent = selectedExplorerComponentId
    ? getExplorerComponentById(selectedExplorerComponentId)
    : null;

  const filteredComponents =
    selectedCategory === 'all'
      ? allComponents
      : allComponents.filter((c) => c.category === selectedCategory);

  return (
    <div className="min-h-screen bg-[#0A0D14] text-slate-100 flex flex-col">
      {/* Top Breadcrumb & Action Bar */}
      <header className="sticky top-0 z-20 bg-[#0F141F]/90 backdrop-blur-md border-b border-[#1F2937] px-3.5 sm:px-4 py-2 sm:py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-slate-400 min-w-0 flex-1">
            <button
              onClick={() => setActiveArea('landing')}
              className="flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded bg-[#161F2E] hover:bg-[#1E293B] text-slate-200 transition-colors font-medium shrink-0 cursor-pointer"
            >
              <span>←</span>
              <span className="hidden sm:inline">Learn Hub</span>
              <span className="sm:hidden">Hub</span>
            </button>
            <span className="text-slate-600 shrink-0">/</span>
            <button
              onClick={() => setSelectedExplorerComponent(null)}
              className="font-semibold text-slate-300 hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <span className="hidden sm:inline">Component Explorer</span>
              <span className="sm:hidden">Explorer</span>
            </button>
            {selectedComponent && (
              <>
                <span className="text-slate-600 shrink-0">/</span>
                <span className="text-emerald-400 font-semibold truncate text-[11px] sm:text-xs">
                  {selectedComponent.name}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <TourReplayButton tourId="component-explorer" label="Explorer Tour" />
            <span className="text-xs text-slate-400 hidden md:inline">
              3D Hardware Inspection Lab
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto w-full p-4 sm:p-8 flex-1">
        {selectedComponent ? (
          /* Detailed 3D Component View */
          <ComponentDetailedView
            component={selectedComponent}
            onBack={() => setSelectedExplorerComponent(null)}
            onSelectComponent={(comp) => setSelectedExplorerComponent(comp.id)}
            allComponents={allComponents}
          />
        ) : (
          /* Catalog Grid View */
          <div>
            {/* Header Title */}
            <div className="mb-6" data-tour="explorer-3d-hint">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 text-xs font-bold uppercase rounded bg-emerald-950 border border-emerald-500/40 text-emerald-300">
                  Hardware Laboratory
                </span>
                <span className="text-xs text-slate-400">15 Dedicated CPU Units</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Component Explorer
              </h1>
              <p className="text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
                Explore the physical integrated circuits, internal CPU registers, memory subsystems, and datapath buses of the CoreLab 8-bit architecture in high-definition interactive 3D.
              </p>
            </div>

            {/* Category Filter Nav */}
            <div className="mb-6" data-tour="explorer-nav">
              <ComponentExplorerNav
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                totalCount={allComponents.length}
              />
            </div>

            {/* Component Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6" data-tour="explorer-grid">
              {filteredComponents.map((item) => (
                <ComponentCard
                  key={item.id}
                  item={item}
                  onSelect={(c) => setSelectedExplorerComponent(c.id)}
                />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
