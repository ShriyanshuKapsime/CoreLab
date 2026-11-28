import React from 'react';
import { Navbar } from '../navigation/Navbar';

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#111827] text-[#F9FAFB] flex flex-col font-sans">
      <Navbar />
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-5 lg:px-6 py-4">
        {children}
      </main>
      <footer className="w-full bg-[#1F2937] border-t border-[#374151] py-4 mt-8 text-center text-xs text-[#9CA3AF]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#F9FAFB]">CoreLab Platform</span>
            <span className="text-[#4B5563]">—</span>
            <span className="text-[#9CA3AF]">8-bit Harvard Architecture Simulation Engine</span>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[#6B7280]">
            <span>256 Bytes Data RAM</span>
            <span>•</span>
            <span>Fetch-Decode-Execute Micro-ops</span>
            <span>•</span>
            <span>Deterministic 8-Bit Overflow</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
