import React from 'react';
import type { ComponentCategory } from '../../data/componentExplorerData';
import { COMPONENT_CATEGORIES } from '../../data/componentExplorerData';

interface ComponentExplorerNavProps {
  selectedCategory: ComponentCategory | 'all';
  onSelectCategory: (cat: ComponentCategory | 'all') => void;
  totalCount: number;
}

export const ComponentExplorerNav: React.FC<ComponentExplorerNavProps> = ({
  selectedCategory,
  onSelectCategory,
  totalCount
}) => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
      {/* "All" Tab */}
      <button
        onClick={() => onSelectCategory('all')}
        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
          selectedCategory === 'all'
            ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-950/40 font-bold'
            : 'bg-[#161F2E] hover:bg-[#1E293B] text-slate-300 border border-[#334155]'
        }`}
      >
        All Components ({totalCount})
      </button>

      {/* Category Tabs */}
      {COMPONENT_CATEGORIES.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onSelectCategory(cat.id)}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
            selectedCategory === cat.id
              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-950/40 font-bold'
              : 'bg-[#161F2E] hover:bg-[#1E293B] text-slate-300 border border-[#334155]'
          }`}
        >
          {cat.name} ({cat.count})
        </button>
      ))}
    </div>
  );
};
