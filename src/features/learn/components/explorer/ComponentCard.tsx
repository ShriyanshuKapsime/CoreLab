import React from 'react';
import type { ComponentExplorerItem } from '../../data/componentExplorerData';

interface ComponentCardProps {
  item: ComponentExplorerItem;
  onSelect: (item: ComponentExplorerItem) => void;
}

export const ComponentCard: React.FC<ComponentCardProps> = ({ item, onSelect }) => {
  return (
    <div
      onClick={() => onSelect(item)}
      className="group bg-[#111827] border border-[#1F2937] hover:border-emerald-500/60 rounded-xl p-5 cursor-pointer transition-all hover:shadow-lg hover:shadow-emerald-950/20 flex flex-col justify-between"
    >
      <div>
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-[#161F2E] text-slate-400 border border-[#334155]">
            {item.categoryName}
          </span>
          <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-emerald-950/70 border border-emerald-500/40 text-emerald-300">
            {item.badge}
          </span>
        </div>

        {/* Title & Physical Package */}
        <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors tracking-tight">
          {item.name}
        </h3>
        <p className="text-xs text-slate-400 font-mono mt-1 mb-2">
          {item.physicalPackage}
        </p>

        {/* Tagline */}
        <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
          {item.tagline}
        </p>
      </div>

      {/* Footer Specs & Action */}
      <div className="mt-4 pt-3 border-t border-[#1F2937] flex items-center justify-between">
        <span className="text-[11px] text-slate-500 font-medium">
          {item.logicalVsPhysical}
        </span>
        <span className="text-xs font-bold text-emerald-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
          <span>Inspect 3D</span>
          <span>→</span>
        </span>
      </div>
    </div>
  );
};
