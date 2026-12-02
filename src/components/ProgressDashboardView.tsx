import React from 'react';
import { OSI_LAYERS } from '../data/osiLayers';
import { TROUBLESHOOTING_SCENARIOS } from '../data/troubleshooting';
import { LearningProgress, NavSection } from '../types/osi';
import { RotateCcw, CheckCircle2, Circle } from 'lucide-react';

interface ProgressDashboardViewProps {
  progress: LearningProgress;
  onResetProgress: () => void;
  onNavigate: (section: NavSection, layerId?: number) => void;
}

export const ProgressDashboardView: React.FC<ProgressDashboardViewProps> = ({
  progress,
  onResetProgress,
  onNavigate,
}) => {
  const bestQuiz =
    progress.quizHistory.length > 0
      ? Math.max(
          ...progress.quizHistory.map((q) =>
            Math.round((q.score / Math.max(1, q.total)) * 100)
          )
        )
      : 0;

  const overallCompletion = Math.min(
    100,
    Math.round(
      ((progress.exploredLayers.length / 7) * 30 +
        (progress.completedExperiments.length / 7) * 25 +
        (Math.min(progress.encapsulationRuns, 1) / 1) * 15 +
        (progress.topologiesTested.length / 6) * 15 +
        (progress.solvedTroubleshootingIds.length / TROUBLESHOOTING_SCENARIOS.length) * 15)
    )
  );

  return (
    <div className="space-y-6">
      {/* Top KPI Summary Strip */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Overall Mastery', value: `${overallCompletion}%`, sub: 'Lab Completion' },
          { label: 'Layers Explored', value: `${progress.exploredLayers.length} / 7`, sub: 'OSI Curriculum' },
          { label: 'Practical Labs Run', value: `${progress.completedExperiments.length} / 7`, sub: 'Hands-On Experiments' },
          {
            label: 'Incidents Resolved',
            value: `${progress.solvedTroubleshootingIds.length} / ${TROUBLESHOOTING_SCENARIOS.length}`,
            sub: 'Troubleshooting Lab',
          },
          { label: 'Best Quiz Score', value: `${bestQuiz}%`, sub: `${progress.quizHistory.length} Attempts` },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-4"
          >
            <div className="text-xs text-slate-500">{kpi.label}</div>
            <div className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
              {kpi.value}
            </div>
            <div className="text-xs text-slate-400 mt-0.5">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Per-Layer Progress Checklist */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Seven Layer Curriculum &amp; Experiment Tracker
            </h3>
            <span className="text-xs font-mono text-slate-500">Click layer to study</span>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {OSI_LAYERS.map((layer) => {
              const studied = progress.exploredLayers.includes(layer.id);
              const practiced = progress.completedExperiments.includes(layer.id);
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => onNavigate('layers', layer.id)}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-900/50 px-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="font-mono text-xs font-bold w-8 text-center py-1 rounded text-slate-950"
                      style={{ backgroundColor: layer.color }}
                    >
                      L{layer.id}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {layer.name.en}
                      </div>
                      <div className="text-xs text-slate-500">{layer.pdu}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                      {studied ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-slate-400" />
                      )}
                      Studied
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                      {practiced ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-500" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-slate-400" />
                      )}
                      Lab Done
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quiz History & Lab Reset */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-5 space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Recent Assessment History
            </h3>
            {progress.quizHistory.length === 0 ? (
              <div className="text-sm text-slate-500 space-y-2">
                <p>No quizzes completed yet.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('quiz')}
                  className="px-3.5 py-1.5 rounded-lg bg-cyan-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Take Your First Quiz
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {progress.quizHistory.slice(0, 6).map((q) => (
                  <div
                    key={q.id}
                    className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono tabular-nums"
                  >
                    <span className="text-slate-500">
                      {q.date} · {q.difficulty}
                    </span>
                    <span className="font-semibold text-emerald-500">
                      {q.score}/{q.total} ({Math.round((q.score / Math.max(1, q.total)) * 100)}%)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-5 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Local Storage Progress
              </div>
              <div className="text-xs text-slate-500">
                Encapsulation runs: {progress.encapsulationRuns} · Topologies tested:{' '}
                {progress.topologiesTested.length}/6
              </div>
            </div>
            <button
              type="button"
              onClick={onResetProgress}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/40 text-rose-500 hover:bg-rose-500 hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Progress
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
