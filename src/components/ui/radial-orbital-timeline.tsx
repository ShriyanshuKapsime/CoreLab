import React, { useState, useEffect, useRef } from "react";
import { ArrowRight, Link, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface TimelineItem {
  id: number;
  title: string;
  date: string;
  content: string;
  category: string;
  icon: React.ElementType;
  relatedIds: number[];
  status: "completed" | "in-progress" | "pending";
  energy: number;
  actionLabel?: string;
  onAction?: () => void;
}

export interface RadialOrbitalTimelineProps {
  timelineData: TimelineItem[];
  className?: string;
}

export default function RadialOrbitalTimeline({
  timelineData,
  className = "w-full h-[420px] xs:h-[480px] sm:h-[580px]",
}: RadialOrbitalTimelineProps) {
  const [expandedItems, setExpandedItems] = useState<Record<number, boolean>>(
    {}
  );
  const [viewMode] = useState<"orbital">("orbital");
  const [rotationAngle, setRotationAngle] = useState<number>(0);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [pulseEffect, setPulseEffect] = useState<Record<number, boolean>>({});
  const [centerOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [activeNodeId, setActiveNodeId] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === containerRef.current || e.target === orbitRef.current) {
      setExpandedItems({});
      setActiveNodeId(null);
      setPulseEffect({});
      setAutoRotate(true);
    }
  };

  const toggleItem = (id: number) => {
    setExpandedItems((prev) => {
      const newState = { ...prev };
      Object.keys(newState).forEach((key) => {
        if (parseInt(key) !== id) {
          newState[parseInt(key)] = false;
        }
      });

      newState[id] = !prev[id];

      if (!prev[id]) {
        setActiveNodeId(id);
        setAutoRotate(false);

        const relatedItems = getRelatedItems(id);
        const newPulseEffect: Record<number, boolean> = {};
        relatedItems.forEach((relId) => {
          newPulseEffect[relId] = true;
        });
        setPulseEffect(newPulseEffect);

        centerViewOnNode(id);
      } else {
        setActiveNodeId(null);
        setAutoRotate(true);
        setPulseEffect({});
      }

      return newState;
    });
  };

  useEffect(() => {
    let rotationTimer: ReturnType<typeof setInterval>;

    if (autoRotate && viewMode === "orbital") {
      rotationTimer = setInterval(() => {
        setRotationAngle((prev) => {
          const newAngle = (prev + 0.3) % 360;
          return Number(newAngle.toFixed(3));
        });
      }, 50);
    }

    return () => {
      if (rotationTimer) {
        clearInterval(rotationTimer);
      }
    };
  }, [autoRotate, viewMode]);

  const centerViewOnNode = (nodeId: number) => {
    if (viewMode !== "orbital" || !nodeRefs.current[nodeId]) return;

    const nodeIndex = timelineData.findIndex((item) => item.id === nodeId);
    const totalNodes = timelineData.length;
    const targetAngle = (nodeIndex / totalNodes) * 360;

    setRotationAngle(270 - targetAngle);
  };

  const calculateNodePosition = (index: number, total: number) => {
    const angle = ((index / total) * 360 + rotationAngle) % 360;
    const radius = 185;
    const radian = (angle * Math.PI) / 180;

    const x = radius * Math.cos(radian) + centerOffset.x;
    const y = radius * Math.sin(radian) + centerOffset.y;

    const zIndex = Math.round(100 + 50 * Math.cos(radian));
    const opacity = Math.max(
      0.4,
      Math.min(1, 0.4 + 0.6 * ((1 + Math.sin(radian)) / 2))
    );

    return { x, y, angle, zIndex, opacity };
  };

  const getRelatedItems = (itemId: number): number[] => {
    const currentItem = timelineData.find((item) => item.id === itemId);
    return currentItem ? currentItem.relatedIds : [];
  };

  const isRelatedToActive = (itemId: number): boolean => {
    if (!activeNodeId) return false;
    const relatedItems = getRelatedItems(activeNodeId);
    return relatedItems.includes(itemId);
  };

  const getStatusStyles = (status: TimelineItem["status"]): string => {
    switch (status) {
      case "completed":
        return "text-emerald-400 bg-emerald-950/80 border-emerald-500/40";
      case "in-progress":
        return "text-teal-400 bg-teal-950/80 border-teal-500/40";
      case "pending":
        return "text-sky-400 bg-sky-950/80 border-sky-500/40";
      default:
        return "text-slate-300 bg-slate-900 border-slate-700";
    }
  };

  return (
    <div
      className={`relative flex flex-col items-center justify-center bg-[#090D16] border border-[#1F2937] rounded-2xl overflow-hidden select-none ${className}`}
      ref={containerRef}
      onClick={handleContainerClick}
    >
      {/* Background hint */}
      <div className="absolute top-3 sm:top-4 left-4 sm:left-5 z-20 pointer-events-none max-w-[85vw] truncate">
        <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-slate-500 block truncate">
          Interactive Orbital Navigation · Click any node to inspect &amp; launch
        </span>
      </div>

      <div className="relative w-full max-w-4xl h-full flex items-center justify-center transform scale-[0.60] xs:scale-[0.72] sm:scale-95 md:scale-100 origin-center transition-transform">
        <div
          className="absolute w-full h-full flex items-center justify-center"
          ref={orbitRef}
          style={{
            perspective: "1000px",
            transform: `translate(${centerOffset.x}px, ${centerOffset.y}px)`,
          }}
        >
          {/* Central Core in Steel / Platinum Metallic */}
          <div className="absolute w-16 h-16 rounded-full bg-gradient-to-br from-slate-600 via-slate-400 to-slate-200 animate-pulse flex items-center justify-center z-10 shadow-lg shadow-slate-300/15 border border-slate-400/40">
            <div className="absolute w-20 h-20 rounded-full border border-slate-400/20 animate-ping opacity-40"></div>
            <div
              className="absolute w-24 h-24 rounded-full border border-slate-300/10 animate-ping opacity-25"
              style={{ animationDelay: "0.5s" }}
            ></div>
            <div className="w-8 h-8 rounded-full bg-slate-950/90 backdrop-blur-md flex items-center justify-center text-[10px] font-black text-slate-200 font-mono tracking-wider">
              CORE
            </div>
          </div>

          {/* Orbit Line */}
          <div className="absolute w-[370px] h-[370px] rounded-full border border-slate-700/50 pointer-events-none"></div>
          <div className="absolute w-[220px] h-[220px] rounded-full border border-slate-800/40 pointer-events-none"></div>

          {timelineData.map((item, index) => {
            const position = calculateNodePosition(index, timelineData.length);
            const isExpanded = expandedItems[item.id];
            const isRelated = isRelatedToActive(item.id);
            const isPulsing = pulseEffect[item.id];
            const Icon = item.icon;

            const nodeStyle = {
              transform: `translate(${position.x}px, ${position.y}px)`,
              zIndex: isExpanded ? 200 : position.zIndex,
              opacity: isExpanded ? 1 : position.opacity,
            };

            return (
              <div
                key={item.id}
                ref={(el) => {
                  nodeRefs.current[item.id] = el;
                }}
                className="absolute transition-all duration-700 cursor-pointer"
                style={nodeStyle}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleItem(item.id);
                }}
              >
                <div
                  className={`absolute rounded-full -inset-1 ${
                    isPulsing ? "animate-pulse duration-1000" : ""
                  }`}
                  style={{
                    background: `radial-gradient(circle, rgba(203,213,225,0.2) 0%, rgba(148,163,184,0) 70%)`,
                    width: `${item.energy * 0.5 + 40}px`,
                    height: `${item.energy * 0.5 + 40}px`,
                    left: `-${(item.energy * 0.5 + 40 - 40) / 2}px`,
                    top: `-${(item.energy * 0.5 + 40 - 40) / 2}px`,
                  }}
                ></div>

                <div
                  className={`
                  w-10 h-10 rounded-full flex items-center justify-center
                  ${
                    isExpanded
                      ? "bg-slate-100 text-slate-950 shadow-lg shadow-white/10"
                      : isRelated
                      ? "bg-slate-800 text-slate-200 border-slate-400"
                      : "bg-[#111827] text-slate-300 hover:text-white hover:border-slate-400"
                  }
                  border-2 
                  ${
                    isExpanded
                      ? "border-slate-300"
                      : isRelated
                      ? "border-slate-400 animate-pulse"
                      : "border-slate-700"
                  }
                  transition-all duration-300 transform
                  ${isExpanded ? "scale-125" : ""}
                `}
                >
                  <Icon size={16} />
                </div>

                <div
                  className={`
                  absolute top-11 whitespace-nowrap sm:whitespace-nowrap text-center left-1/2 -translate-x-1/2
                  max-w-[85px] xs:max-w-[110px] sm:max-w-none truncate sm:overflow-visible
                  text-[10px] sm:text-xs font-semibold tracking-wider font-mono
                  transition-all duration-300
                  ${isExpanded ? "text-slate-100 scale-105 font-bold" : "text-slate-400"}
                `}
                >
                  {item.title}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating Centered Expanded Workspace Modal (Accessible on Both Mobile & Desktop) */}
      {activeNodeId !== null && (() => {
        const activeItem = timelineData.find((i) => i.id === activeNodeId);
        if (!activeItem) return null;
        return (
          <div 
            className="absolute inset-x-3 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 bottom-3 sm:bottom-auto z-50 flex justify-center pointer-events-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <Card className="w-full sm:w-80 max-w-sm bg-[#111827]/98 backdrop-blur-xl border border-slate-700 shadow-2xl shadow-black/95 z-50 animate-in fade-in zoom-in-95 duration-150">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <Badge
                    className={`px-2 text-[10px] font-mono ${getStatusStyles(
                      activeItem.status
                    )}`}
                  >
                    {activeItem.category.toUpperCase()}
                  </Badge>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-slate-400">
                      {activeItem.date}
                    </span>
                    <button
                      onClick={() => {
                        setActiveNodeId(null);
                        setExpandedItems({});
                        setAutoRotate(true);
                        setPulseEffect({});
                      }}
                      className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                      title="Close"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <CardTitle className="text-sm font-bold text-slate-100 mt-2">
                  {activeItem.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-slate-300 space-y-3">
                <p className="leading-relaxed text-slate-400">{activeItem.content}</p>

                {activeItem.onAction && (
                  <div className="pt-1">
                    <Button
                      variant="default"
                      size="sm"
                      className="w-full h-8 text-xs font-bold bg-slate-100 hover:bg-white text-slate-950 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        activeItem.onAction?.();
                      }}
                    >
                      <span>{activeItem.actionLabel || "Launch Environment"}</span>
                      <ArrowRight size={12} />
                    </Button>
                  </div>
                )}

                {activeItem.relatedIds.length > 0 && (
                  <div className="pt-2 border-t border-slate-800">
                    <div className="flex items-center mb-1.5">
                      <Link size={10} className="text-slate-400 mr-1" />
                      <h4 className="text-[10px] uppercase tracking-wider font-mono text-slate-400">
                        Connected Workspaces
                      </h4>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {activeItem.relatedIds.map((relatedId) => {
                        const relatedItem = timelineData.find(
                          (i) => i.id === relatedId
                        );
                        return (
                          <Button
                            key={relatedId}
                            variant="outline"
                            size="sm"
                            className="flex items-center h-6 px-2 py-0 text-[10px] rounded border-slate-700 bg-slate-900/60 hover:bg-slate-800 text-slate-300 hover:text-white transition-all cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleItem(relatedId);
                            }}
                          >
                            {relatedItem?.title}
                            <ArrowRight
                              size={8}
                              className="ml-1 text-slate-400"
                            />
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );
      })()}
    </div>
  );
}
