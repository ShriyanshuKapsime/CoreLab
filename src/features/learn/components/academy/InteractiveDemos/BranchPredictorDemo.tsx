import React, { useState } from 'react';

type PredictorState = 0 | 1 | 2 | 3;

export const BranchPredictorDemo: React.FC = () => {
  const [state, setState] = useState<PredictorState>(2); // Start at Weakly Taken (2)
  const [history, setHistory] = useState<{ step: number; actual: boolean; predicted: boolean; correct: boolean }[]>([]);
  const [correctCount, setCorrectCount] = useState<number>(0);

  const stateNames: Record<PredictorState, { name: string; prediction: boolean; binary: string; color: string }> = {
    0: { name: 'Strongly Not Taken', prediction: false, binary: '00', color: '#F43F5E' },
    1: { name: 'Weakly Not Taken', prediction: false, binary: '01', color: '#FB923C' },
    2: { name: 'Weakly Taken', prediction: true, binary: '10', color: '#38BDF8' },
    3: { name: 'Strongly Taken', prediction: true, binary: '11', color: '#34D399' }
  };

  const handleBranchOutcome = (taken: boolean) => {
    const currentPred = stateNames[state].prediction;
    const isCorrect = currentPred === taken;

    let nextState: PredictorState = state;
    if (taken) {
      nextState = Math.min(3, state + 1) as PredictorState;
    } else {
      nextState = Math.max(0, state - 1) as PredictorState;
    }

    setState(nextState);
    if (isCorrect) setCorrectCount((c) => c + 1);

    const newEntry = {
      step: history.length + 1,
      actual: taken,
      predicted: currentPred,
      correct: isCorrect
    };
    setHistory((prev) => [newEntry, ...prev.slice(0, 5)]);
  };

  const runLoopSequence = () => {
    // 5 taken branches, followed by 1 not-taken (loop exit)
    let s = state;
    let localCorrect = correctCount;
    const newLogs = [...history];

    const outcomes = [true, true, true, true, false];
    outcomes.forEach((outcome) => {
      const pred = stateNames[s].prediction;
      const isCorrect = pred === outcome;
      if (isCorrect) localCorrect++;
      if (outcome) {
        s = Math.min(3, s + 1) as PredictorState;
      } else {
        s = Math.max(0, s - 1) as PredictorState;
      }
      newLogs.unshift({
        step: newLogs.length + 1,
        actual: outcome,
        predicted: pred,
        correct: isCorrect
      });
    });

    setState(s);
    setCorrectCount(localCorrect);
    setHistory(newLogs.slice(0, 6));
  };

  const handleReset = () => {
    setState(2);
    setHistory([]);
    setCorrectCount(0);
  };

  const total = history.length;
  const accuracy = total > 0 ? ((correctCount / total) * 100).toFixed(1) : '100.0';

  return (
    <div className="bg-[#0B0F19] border border-[#1F2937] rounded-xl p-4 sm:p-5 my-2">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 border-b border-[#1E293B] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-pulse" />
            <h4 className="text-sm font-bold text-white tracking-wide">
              INTERACTIVE 2-BIT SATURATING COUNTER BRANCH PREDICTOR
            </h4>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Simulate hardware branch history state transitions: 00 (SNT) ↔ 01 (WNT) ↔ 10 (WT) ↔ 11 (ST).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={runLoopSequence}
            className="px-2.5 py-1 text-xs font-mono bg-[#161F2E] hover:bg-[#1E293B] text-sky-300 rounded border border-[#334155] cursor-pointer"
          >
            Simulate 5-Iteration Loop
          </button>
          <button
            onClick={handleReset}
            className="px-2.5 py-1 text-xs font-mono bg-[#161F2E] hover:bg-[#1E293B] text-slate-300 rounded border border-[#334155] cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        {/* 4 States State-Machine Visualizer */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-lg p-3 sm:p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400 font-mono block mb-3">
            Finite State Machine (FSM) States
          </span>

          <div className="grid grid-cols-2 gap-2 font-mono text-xs">
            {([0, 1, 2, 3] as const).map((sNum) => {
              const info = stateNames[sNum];
              const isCurrent = state === sNum;
              return (
                <div
                  key={sNum}
                  className={`p-3 rounded border text-center transition-all ${
                    isCurrent
                      ? 'bg-[#161F2E] ring-2 ring-sky-400 border-sky-400 font-bold shadow-md'
                      : 'bg-[#0B0F19] border-[#1E293B] text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] text-slate-500">State {info.binary}</span>
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${
                        info.prediction
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                          : 'bg-rose-950 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {info.prediction ? 'PREDICT TAKEN' : 'PREDICT NOT TAKEN'}
                    </span>
                  </div>
                  <span className="text-white font-bold block mt-1">{info.name}</span>
                  {isCurrent && (
                    <span className="text-[10px] text-sky-400 font-mono mt-1 block font-bold">
                      ← CURRENT STATE
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Action Trigger Buttons */}
          <div className="mt-4 pt-3 border-t border-[#1E293B] space-y-2">
            <span className="text-[10px] text-slate-400 font-mono block">Actual Hardware Branch Outcome:</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleBranchOutcome(true)}
                className="py-2 px-3 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold font-mono transition-colors cursor-pointer"
              >
                Branch TAKEN (+1)
              </button>
              <button
                onClick={() => handleBranchOutcome(false)}
                className="py-2 px-3 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold font-mono transition-colors cursor-pointer"
              >
                Branch NOT TAKEN (-1)
              </button>
            </div>
          </div>
        </div>

        {/* Prediction Accuracy & History */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-lg p-3 sm:p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 font-mono">
                Predictor Performance
              </span>
              <span className="text-xs font-mono text-white">
                Accuracy: <strong className="text-emerald-400">{accuracy}%</strong>
              </span>
            </div>

            {/* Current Prediction Callout */}
            <div className="bg-[#0B0F19] border border-[#1E293B] rounded p-3 text-center mb-3">
              <span className="text-[10px] text-slate-500 uppercase font-mono block mb-1">
                Next Instruction Fetch Prediction
              </span>
              <div
                className={`text-lg font-mono font-black ${
                  stateNames[state].prediction ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {stateNames[state].prediction ? 'FETCH TARGET ADDRESS (TAKEN)' : 'FETCH PC + 1 (NOT TAKEN)'}
              </div>
            </div>

            {/* Recent History */}
            <div className="space-y-1 font-mono text-xs">
              <span className="text-[10px] text-slate-500 uppercase block mb-1">Recent Branch Decisions:</span>
              {history.length === 0 ? (
                <div className="text-[11px] text-slate-600 italic">No branch outcomes recorded yet.</div>
              ) : (
                history.map((h) => (
                  <div
                    key={h.step}
                    className="flex items-center justify-between p-1.5 rounded bg-[#161F2E] border border-slate-800 text-[11px]"
                  >
                    <span>Event #{h.step}: Actual = {h.actual ? 'TAKEN' : 'NOT TAKEN'}</span>
                    <span className={h.correct ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                      {h.correct ? 'CORRECT PREDICTION' : 'MISPREDICTION (STALL)'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="text-[11px] text-slate-400 border-t border-[#1E293B] pt-2 mt-3 font-normal">
            A 2-bit counter requires TWO consecutive mispredictions before reversing its prediction, ignoring single loop exits!
          </div>
        </div>
      </div>
    </div>
  );
};
