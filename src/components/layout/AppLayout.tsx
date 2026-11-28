import React from 'react';
import { Navbar } from '../navigation/Navbar';
import { TourGuideOverlay } from '../../features/onboarding';

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#111827] text-[#F9FAFB] flex flex-col font-sans max-w-full overflow-x-clip">
      <Navbar />
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-5 lg:px-6 py-3 sm:py-4 min-w-0">
        {children}
      </main>
      <footer className="w-full bg-[#1F2937] border-t border-[#374151] py-4 mt-6 sm:mt-8 text-center text-xs text-[#9CA3AF]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 sm:gap-2">
            <span className="font-semibold text-[#F9FAFB]">CoreLab Platform</span>
            <span className="text-[#4B5563] hidden xs:inline">—</span>
            <span className="text-[#9CA3AF] text-center sm:text-left">8-bit Harvard Architecture Simulation Engine</span>
          </div>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1 text-[11px] text-[#6B7280]">
            <span>256B Data RAM</span>
            <span>•</span>
            <span>Micro-ops (T0-T4)</span>
            <span>•</span>
            <span>Deterministic Overflow</span>
          </div>
        </div>
      </footer>
      <TourGuideOverlay />
    </div>
  );
};
