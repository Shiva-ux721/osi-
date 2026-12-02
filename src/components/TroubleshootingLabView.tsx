import React, { useState } from 'react';
import { TROUBLESHOOTING_SCENARIOS } from '../data/troubleshooting';
import { getLayerById } from '../data/osiLayers';
import { LanguageMode } from '../types/osi';
import { TroubleshootingScene } from '../three/TroubleshootingScene';
import { BilingualBlock } from './BilingualBlock';
import { Terminal, Wrench, CheckCircle2, AlertTriangle, RotateCcw } from 'lucide-react';

interface TroubleshootingLabViewProps {
  language: LanguageMode;
  dark: boolean;
  solvedIds: string[];
  onScenarioSolved: (scenarioId: string) => void;
}

export const TroubleshootingLabView: React.FC<TroubleshootingLabViewProps> = ({
  language,
  dark,
  solvedIds,
  onScenarioSolved,
}) => {
  const [selectedId, setSelectedId] = useState(TROUBLESHOOTING_SCENARIOS[0].id);
  const [activeDiagIdx, setActiveDiagIdx] = useState(0);
  const [fixedFaultIds, setFixedFaultIds] = useState<Record<string, string[]>>({});
  const [layerGuess, setLayerGuess] = useState<number | null>(null);
  const [guessFeedback, setGuessFeedback] = useState<string | null>(null);

  const scenario =
    TROUBLESHOOTING_SCENARIOS.find((s) => s.id === selectedId) ||
    TROUBLESHOOTING_SCENARIOS[0];

  const currentFixed = fixedFaultIds[scenario.id] || [];
  const allFaultsFixed = scenario.faults.every((f) => currentFixed.includes(f.id));
  const diag = scenario.diagnostics[activeDiagIdx] || scenario.diagnostics[0];

  const selectScenario = (id: string) => {
    setSelectedId(id);
    setActiveDiagIdx(0);
    setLayerGuess(null);
    setGuessFeedback(null);
  };

  const applyFaultFix = (faultId: string) => {
    const next = currentFixed.includes(faultId)
      ? currentFixed
      : [...currentFixed, faultId];
    setFixedFaultIds((prev) => ({ ...prev, [scenario.id]: next }));
    if (scenario.faults.every((f) => next.includes(f.id))) {
      onScenarioSolved(scenario.id);
    }
  };

  const resetScenario = () => {
    setFixedFaultIds((prev) => ({ ...prev, [scenario.id]: [] }));
    setLayerGuess(null);
    setGuessFeedback(null);
  };

  const checkHypothesis = (layerNum: number) => {
    setLayerGuess(layerNum);
    const matching = scenario.faults.some((f) => f.layer === layerNum);
    if (matching) {
      setGuessFeedback(
        `Correct! Layer ${layerNum} (${getLayerById(layerNum).shortName}) is directly responsible for an active fault in this case.`
      );
    } else {
      setGuessFeedback(
        `Not Layer ${layerNum}. Inspect the diagnostic CLI output below to pinpoint the failing layer.`
      );
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-5 items-start">
      {/* Left Case List */}
      <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-3 space-y-2 max-h-[780px] overflow-y-auto">
        <div className="px-2 pb-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-display font-semibold text-sm text-slate-900 dark:text-white">
            Incident Tickets ({solvedIds.length}/{TROUBLESHOOTING_SCENARIOS.length})
          </h2>
        </div>

        {TROUBLESHOOTING_SCENARIOS.map((sc) => {
          const isSel = sc.id === scenario.id;
          const isSolved = solvedIds.includes(sc.id);
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => selectScenario(sc.id)}
              className={`w-full text-left p-3 rounded-lg transition-colors cursor-pointer ${
                isSel
                  ? 'bg-slate-900 dark:bg-slate-800 text-white'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="text-sm font-medium leading-snug">
                  {language === 'hi' ? sc.title.hi : sc.title.en}
                </div>
                {isSolved ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                )}
              </div>
              <div className="text-[11px] font-mono text-slate-400 mt-1">
                {sc.isMultiFault
                  ? `Advanced Multi-Fault (${sc.faults.map((f) => `L${f.layer}`).join(' + ')})`
                  : `Single Fault · ${sc.difficulty}`}
              </div>
            </button>
          );
        })}
      </div>

      {/* Right Investigation Workbench */}
      <div className="lg:col-span-8 space-y-4">
        <TroubleshootingScene
          faultType={scenario.visualFaultType}
          isFixed={allFaultsFixed}
          dark={dark}
        />

        {/* Symptom & Topology Brief */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {language === 'hi' ? scenario.title.hi : scenario.title.en}
            </h3>
            <button
              type="button"
              onClick={resetScenario}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-cyan-500 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Fault
            </button>
          </div>

          <div className="font-mono text-xs px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300">
            {scenario.networkSummary}
          </div>

          <BilingualBlock text={scenario.symptom} language={language} />
        </div>

        {/* Step 1: Diagnostic CLI Tools */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-display font-semibold text-slate-900 dark:text-white">
              <Terminal className="w-4 h-4 text-cyan-500" />
              <span>1. Run Network Diagnostics</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {scenario.diagnostics.map((d, idx) => (
                <button
                  key={d.command}
                  type="button"
                  onClick={() => setActiveDiagIdx(idx)}
                  className={`px-3 py-1 rounded-md text-xs font-mono cursor-pointer ${
                    activeDiagIdx === idx
                      ? 'bg-cyan-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg p-3.5 bg-slate-950 font-mono text-xs space-y-2">
            <div className="text-slate-400">$ {diag.command}</div>
            <pre
              className={`whitespace-pre-wrap leading-relaxed ${
                allFaultsFixed ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {allFaultsFixed ? diag.fixedOutput : diag.brokenOutput}
            </pre>
          </div>
        </div>

        {/* Step 2: Identify Faulty OSI Layer */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-5 space-y-3">
          <div className="text-sm font-display font-semibold text-slate-900 dark:text-white">
            2. Identify the Associated OSI Layer(s)
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {[7, 6, 5, 4, 3, 2, 1].map((lNum) => (
              <button
                key={lNum}
                type="button"
                onClick={() => checkHypothesis(lNum)}
                className={`py-2 rounded-lg font-mono text-xs font-bold cursor-pointer transition-colors ${
                  layerGuess === lNum
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                L{lNum}
              </button>
            ))}
          </div>
          {guessFeedback && (
            <p className="text-xs font-medium text-cyan-600 dark:text-cyan-400">{guessFeedback}</p>
          )}
        </div>

        {/* Step 3: Apply Fix & Inspect Root Cause */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-display font-semibold text-slate-900 dark:text-white">
            <Wrench className="w-4 h-4 text-emerald-500" />
            <span>3. Apply Repair &amp; Verify Network Recovery</span>
          </div>

          <div className="space-y-3">
            {scenario.faults.map((f) => {
              const fixed = currentFixed.includes(f.id);
              const layerInfo = getLayerById(f.layer);
              return (
                <div
                  key={f.id}
                  className="rounded-lg p-4 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-mono">
                      <span style={{ color: layerInfo.color }} className="font-bold">
                        OSI Layer {f.layer} ({layerInfo.shortName})
                      </span>
                      <span className="text-slate-400"> · {f.faultType}</span>
                    </div>
                    <button
                      type="button"
                      disabled={fixed}
                      onClick={() => applyFaultFix(f.id)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        fixed
                          ? 'bg-emerald-600/20 text-emerald-500 cursor-default'
                          : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      }`}
                    >
                      {fixed
                        ? 'Fixed & Verified'
                        : language === 'hi'
                          ? f.fixActionLabel.hi
                          : f.fixActionLabel.en}
                    </button>
                  </div>

                  <BilingualBlock
                    text={fixed ? f.solutionExplanation : f.cause}
                    language={language}
                    className="text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                    hiClassName="text-xs leading-relaxed text-slate-500 dark:text-slate-400 mt-1"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
