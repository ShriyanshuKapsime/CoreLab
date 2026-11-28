import React from 'react';
import { 
  Cpu, 
  LayoutDashboard, 
  BookOpen, 
  PlayCircle, 
  Sliders, 
  HelpCircle,
  Menu,
  X
} from 'lucide-react';
import { useSimulatorStore } from '../../store/simulatorStore';
import type { NavigationPage } from '../../store/simulatorStore';

export const Navbar: React.FC = () => {
  const { currentPage, navigateTo } = useSimulatorStore();
  const [navMousePos, setNavMousePos] = React.useState<{ x: number; y: number } | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const handleNavMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setNavMousePos({ x, y });
    }
  };

  const navItems: { id: NavigationPage; label: string; icon: React.ReactNode; isUpcoming?: boolean }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'learn', label: 'Learn', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'basic-simulator', label: 'Basic Simulator', icon: <PlayCircle className="w-4 h-4" /> },
    { id: 'advanced-simulator', label: 'Advanced Simulator', icon: <Sliders className="w-4 h-4" /> },
    { id: 'knowledge-check', label: 'Knowledge Check', icon: <HelpCircle className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#1F2937]/95 border-b border-[#374151] shadow-md backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Logo & Branding */}
          <div 
            onClick={() => navigateTo('dashboard')}
            onMouseMove={handleNavMouseMove}
            onMouseLeave={() => setNavMousePos(null)}
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <div className="w-8 h-8 rounded-lg bg-[#18202F] flex items-center justify-center text-white border border-[#334155] shadow-sm transition-transform group-hover:scale-105">
              <Cpu className="w-4.5 h-4.5 text-slate-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span 
                  className="font-bold text-base tracking-tight select-none dark-metallic-text inline-block"
                  style={{
                    '--mouse-sheen-shift': navMousePos ? `${(navMousePos.x - 50) * 2}%` : '0%',
                    '--metallic-angle': navMousePos ? `${90 + (navMousePos.y - 50) * 0.5}deg` : '90deg',
                  } as React.CSSProperties}
                >
                  CoreLab
                </span>
              </div>
              <p className="text-[10px] text-slate-400 hidden md:block">Interactive Computer Organisation Platform</p>
            </div>
          </div>

          {/* Navigation Links - Sleek, Uncluttered Tabs (Desktop) */}
          <nav className="hidden md:flex items-center space-x-1 sm:space-x-1.5">
            {navItems.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-slate-800 text-slate-100 border border-slate-700 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                  }`}
                >
                  <span className={isActive ? 'text-slate-200' : 'text-slate-500'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                  {item.isUpcoming && (
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500 ml-0.5" title="Coming in Phase 2" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Mobile Menu Hamburger Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition-colors cursor-pointer shrink-0"
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5 text-slate-200" />
            ) : (
              <Menu className="w-5 h-5 text-slate-300" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-[#374151] bg-[#1F2937] px-4 py-3 space-y-1.5 shadow-2xl animate-in slide-in-from-top-2 duration-150">
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  navigateTo(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-slate-800 text-slate-100 border border-slate-700 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={isActive ? 'text-slate-200' : 'text-slate-500'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
