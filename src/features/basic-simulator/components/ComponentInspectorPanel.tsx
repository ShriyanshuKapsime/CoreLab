import React, { useState } from 'react';
import { 
  Cpu, 
  X,
  Activity,
  AlertCircle,
  Lightbulb,
  Zap,
  Box
} from 'lucide-react';
import { useSimulatorStore } from '../../../store/simulatorStore';
import { getComponentDetails } from '../../../cpu/engine/componentInspectorData';
import type { ComponentId } from '../../../cpu/types/cpu.types';
import { Component3DInspectorModal } from '../../../components/modals/Component3DInspectorModal';

interface ComponentInspectorPanelProps {
  onClose?: () => void;
  activeComponentId?: ComponentId | null;
}

export const ComponentInspectorPanel: React.FC<ComponentInspectorPanelProps> = ({ 
  onClose, 
  activeComponentId 
}) => {
  const [show3DModal, setShow3DModal] = useState(false);
  const { 
    snapshot, 
    lastResult, 
    currentInstruction, 
    selectedComponent 
  } = useSimulatorStore();

  const targetId = activeComponentId || selectedComponent || (snapshot.activeComponents.find(c => c !== 'INTERNAL_BUS' && c !== 'CONTROL_UNIT') || 'ALU');
  const details = getComponentDetails(targetId, snapshot, lastResult, currentInstruction);

  return (
    <div className="bg-[#1F2937] rounded-xl flex flex-col h-full text-[#F9FAFB]">
      {/* Component Title & Status Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-[#374151]">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-lg ${
            details.status === 'ACTIVE' 
              ? 'bg-[#064E3B] text-[#34D399] border border-emerald-500/40 shadow-xs' 
              : 'bg-[#263342] text-[#9CA3AF] border border-[#3A4553]'
          }`}>
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-[#F9FAFB]">{details.fullName}</h3>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                details.status === 'ACTIVE'
                  ? 'bg-[#064E3B] text-[#34D399] animate-pulse border border-emerald-500/40'
                  : 'bg-[#263342] text-[#9CA3AF] border border-[#374151]'
              }`}>
                {details.status}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[11px] text-[#9CA3AF] font-medium">{details.category}</span>
              {details.chipModel && (
                <>
                  <span className="text-[#4B5563]">•</span>
                  <span className="text-[10px] font-mono font-semibold text-[#38BDF8] bg-[#111827] px-1.5 py-0.2 rounded border border-sky-500/30">
                    {details.chipModel}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button 
            onClick={() => setShow3DModal(true)}
            title="Inspect realistic 3D Hardware IC model"
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-[#263342] hover:bg-[#344252] text-[#34D399] border border-emerald-500/40 rounded-lg cursor-pointer transition-colors shadow-xs"
          >
            <Box className="w-3.5 h-3.5" />
            <span>3D Model</span>
          </button>

          {onClose && (
            <button 
              onClick={onClose}
              className="p-1.5 text-[#9CA3AF] hover:text-[#F9FAFB] rounded-lg hover:bg-[#2A3441] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Structured Educational Content */}
      <div className="space-y-3 pt-3 text-xs leading-relaxed overflow-y-auto max-h-[480px] pr-1">
        {/* Educational Takeaway Callout */}
        {details.educationalTakeaway && (
          <div className="bg-[#064E3B]/40 border border-emerald-500/40 rounded-lg p-3 text-[11px] text-[#D1FAE5] flex items-start gap-2 shadow-xs">
            <Lightbulb className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#34D399] block mb-0.5">Core Educational Concept:</span>
              <span>{details.educationalTakeaway}</span>
            </div>
          </div>
        )}

        {/* 1. What is it? */}
        <div className="bg-[#263342] border border-[#3A4553] rounded-lg p-3">
          <div className="flex items-center gap-1.5 font-bold text-[#F9FAFB] text-xs mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]"></span>
            <span>What is it?</span>
          </div>
          <p className="text-[#9CA3AF] text-[11px] leading-normal">{details.whatIsIt}</p>
        </div>

        {/* 2. Its Purpose */}
        <div className="bg-[#263342] border border-[#3A4553] rounded-lg p-3">
          <div className="flex items-center gap-1.5 font-bold text-[#F9FAFB] text-xs mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
            <span>Its Purpose in the Datapath</span>
          </div>
          <p className="text-[#9CA3AF] text-[11px] leading-normal">{details.purpose}</p>
        </div>

        {/* 3. Current Activity / Live State */}
        <div className={`rounded-lg p-3 border ${
          details.status === 'ACTIVE' 
            ? 'bg-[#2A3441] border-emerald-500/40 shadow-xs' 
            : 'bg-[#263342] border-[#3A4553]'
        }`}>
          <div className="flex items-center gap-1.5 font-bold text-[#F9FAFB] text-xs mb-1.5">
            <Activity className={`w-3.5 h-3.5 ${details.status === 'ACTIVE' ? 'text-[#34D399] animate-pulse' : 'text-[#6B7280]'}`} />
            <span>Current Activity</span>
          </div>
          <p className="text-[#D1D5DB] text-[11px] mb-2">{details.currentActivity.statusText}</p>

          {/* If idle, explain why */}
          {details.idleReason && (
            <div className="bg-amber-950/50 border border-amber-500/40 text-amber-200 rounded p-2 text-[10px] mb-2 flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-400" />
              <span>{details.idleReason}</span>
            </div>
          )}

          {/* Active Inputs / Outputs Grid if available */}
          {details.currentActivity.inputs && (
            <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-[#374151] text-[11px]">
              {details.currentActivity.inputs.map((inp, idx) => (
                <div key={idx} className="bg-[#18202F] p-1.5 rounded border border-[#374151]">
                  <span className="text-[10px] text-[#6B7280] font-medium">{inp.label}: </span>
                  <span className="font-mono font-bold text-[#F9FAFB]">{inp.value}</span>
                </div>
              ))}
              {details.currentActivity.output !== undefined && (
                <div className="bg-[#18202F] p-1.5 rounded border border-emerald-500/30 col-span-2 flex items-center justify-between">
                  <span className="text-[10px] text-[#9CA3AF] font-medium">
                    Output ({details.currentActivity.operation}):
                  </span>
                  <span className="font-mono font-bold text-[#34D399] text-xs">
                    {details.currentActivity.output}
                    {details.currentActivity.destination && ` -> ${details.currentActivity.destination}`}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Register value preview if applicable */}
          {details.currentActivity.hexValue && (
            <div className="flex items-center gap-2 mt-2 pt-2 border-t border-[#374151]">
              <div className="bg-[#18202F] px-2 py-1 rounded border border-[#374151] font-mono text-[11px]">
                <span className="text-[10px] text-[#6B7280] mr-1">HEX:</span>
                <span className="font-bold text-[#34D399]">{details.currentActivity.hexValue}</span>
              </div>
              {details.currentActivity.binaryValue && (
                <div className="bg-[#18202F] px-2 py-1 rounded border border-[#374151] font-mono text-[11px]">
                  <span className="text-[10px] text-[#6B7280] mr-1">BIN:</span>
                  <span className="font-semibold text-[#D1D5DB]">{details.currentActivity.binaryValue}</span>
                </div>
              )}
            </div>
          )}

          {/* Flags breakdown with all 4 status flags */}
          {details.currentActivity.flags && (
            <div className="space-y-1 mt-2.5 pt-2 border-t border-[#374151]">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-1">
                Status Flags Condition Evaluation
              </div>
              {details.currentActivity.flags.map((flg, idx) => (
                <div key={idx} className="flex items-center justify-between text-[10px] bg-[#18202F] px-2 py-1 rounded border border-[#374151]">
                  <span className="font-bold text-[#F9FAFB]">{flg.label}</span>
                  <span className={flg.value ? 'text-[#34D399] font-bold' : 'text-[#6B7280]'}>
                    {flg.reason}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Hardware Control Signals & Pins */}
        {details.hardwareSignals && details.hardwareSignals.length > 0 && (
          <div className="bg-[#263342] border border-[#3A4553] rounded-lg p-3">
            <div className="flex items-center gap-1.5 font-bold text-[#F9FAFB] text-xs mb-2">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Hardware Pins & Control Lines</span>
            </div>
            <div className="space-y-1">
              {details.hardwareSignals.map((sig, idx) => (
                <div key={idx} className="flex items-center justify-between bg-[#18202F] px-2 py-1 rounded text-[10px] border border-[#374151]">
                  <span className="font-mono font-bold text-amber-300">{sig.name}: {sig.state}</span>
                  <span className="text-[#9CA3AF]">{sig.description}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. What happened? */}
        <div className="bg-[#263342] border border-[#3A4553] rounded-lg p-3">
          <div className="flex items-center gap-1.5 font-bold text-[#F9FAFB] text-xs mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
            <span>What happened during this step?</span>
          </div>
          <p className="text-[#9CA3AF] text-[11px] leading-normal">{details.whatHappened}</p>
        </div>

        {/* 5. Related Concepts */}
        <div className="pt-2 border-t border-[#374151]">
          <div className="text-[11px] font-bold text-[#D1D5DB] uppercase tracking-wider mb-2">
            Related Architectural Concepts
          </div>
          <div className="space-y-1.5">
            {details.relatedConcepts.map((concept, idx) => (
              <div key={idx} className="p-2 bg-[#263342] rounded-lg border border-[#3A4553] text-[11px]">
                <div className="font-semibold text-[#F9FAFB]">{concept.title}</div>
                <div className="text-[#9CA3AF] text-[10px] mt-0.5 leading-relaxed">{concept.summary}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Realistic 3D Component Hardware Model */}
      <Component3DInspectorModal
        isOpen={show3DModal}
        onClose={() => setShow3DModal(false)}
        componentId={targetId}
        snapshot={snapshot}
        lastResult={lastResult}
        currentInstruction={currentInstruction}
      />
    </div>
  );
};
