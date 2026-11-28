import React from 'react';

interface TourSpotlightProps {
  targetRect: DOMRect | null;
  padding?: number;
  onBackdropClick?: () => void;
}

export const TourSpotlight: React.FC<TourSpotlightProps> = ({
  targetRect,
  padding = 6,
  onBackdropClick,
}) => {
  if (!targetRect) {
    // If no target rect, show a soft dimming backdrop
    return (
      <div
        className="fixed inset-0 z-50 bg-[#080C14]/75 backdrop-blur-[1px] transition-opacity duration-300 pointer-events-auto"
        onClick={onBackdropClick}
      />
    );
  }

  const x = Math.max(0, targetRect.left - padding);
  const y = Math.max(0, targetRect.top - padding);
  const width = Math.min(window.innerWidth - x, targetRect.width + padding * 2);
  const height = Math.min(window.innerHeight - y, targetRect.height + padding * 2);

  return (
    <>
      {/* SVG Mask Cutout */}
      <svg
        className="fixed inset-0 z-50 w-full h-full pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <mask id="corelab-spotlight-mask">
            {/* White reveals the dark overlay everywhere */}
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {/* Black cuts out the highlighted area */}
            <rect
              x={x}
              y={y}
              width={width}
              height={height}
              rx="10"
              ry="10"
              fill="black"
            />
          </mask>
        </defs>

        {/* Masked Dark Backdrop */}
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(8, 12, 20, 0.78)"
          mask="url(#corelab-spotlight-mask)"
          className="pointer-events-auto cursor-default"
          onClick={onBackdropClick}
        />
      </svg>

      {/* Highlight Box Frame & Active Beacon */}
      <div
        style={{
          position: 'fixed',
          left: `${x}px`,
          top: `${y}px`,
          width: `${width}px`,
          height: `${height}px`,
          borderRadius: '10px',
        }}
        className="pointer-events-none border-2 border-slate-300 shadow-[0_0_24px_rgba(203,213,225,0.35)] transition-all duration-300 ease-out z-50"
      >
        {/* Subtle pulsing beacon pill */}
        <span className="absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-slate-100 shadow-sm" />
        </span>
      </div>
    </>
  );
};
