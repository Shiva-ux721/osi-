import React, { useState } from 'react';
import { LanguageMode, LearningMode, NavSection } from './types/osi';
import { useLabState } from './utils/progressStore';
import { HomeDashboard } from './components/HomeDashboard';
import { OsiExplorerView } from './components/OsiExplorerView';
import { LayerLearningCentre } from './components/LayerLearningCentre';
import { TransmissionSimulator } from './components/TransmissionSimulator';
import { TopologyLabView } from './components/TopologyLabView';
import { ComparisonView } from './components/ComparisonView';
import { TroubleshootingLabView } from './components/TroubleshootingLabView';
import { QuizAssessmentView } from './components/QuizAssessmentView';
import { ProgressDashboardView } from './components/ProgressDashboardView';
import { Sun, Moon, Globe } from 'lucide-react';

const ALL_SECTIONS: { id: NavSection; label: string }[] = [
  { id: 'home', label: 'Dashboard' },
  { id: 'explorer', label: '3D Explorer' },
  { id: 'layers', label: '7 Layers' },
  { id: 'transmission', label: 'Encapsulation' },
  { id: 'topology', label: 'Topology Lab' },
  { id: 'comparison', label: 'OSI vs TCP/IP' },
  { id: 'troubleshooting', label: 'Troubleshooting' },
  { id: 'quiz', label: 'Quiz & Exam' },
  { id: 'progress', label: 'Progress' },
];

export default function App() {
  const {
    progress,
    settings,
    setLanguage,
    setTheme,
    setLearningMode,
    markLayerExplored,
    markExperimentCompleted,
    incrementEncapsulationRuns,
    markTopologyTested,
    markTroubleshootingSolved,
    recordQuizAttempt,
    resetProgress,
  } = useLabState();

  const [section, setSection] = useState<NavSection>('home');
  const [selectedLayer, setSelectedLayer] = useState<number>(7);

  const dark = settings.theme === 'dark';

  const handleNavigate = (next: NavSection, layerId?: number) => {
    if (layerId) setSelectedLayer(layerId);
    setSection(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectLayer = (layerId: number) => {
    setSelectedLayer(layerId);
    markLayerExplored(layerId);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800/90 bg-white/95 dark:bg-[#070B14]/95">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            OSI 3D Lab
          </button>

          {/* Zone 2: 5 concise single-line primary navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            {(
              [
                ['explorer', '3D Explorer'],
                ['layers', '7 Layers'],
                ['transmission', 'Encapsulation'],
                ['topology', 'Topology Lab'],
                ['troubleshooting', 'Troubleshooting'],
              ] as [NavSection, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => handleNavigate(id)}
                className={`whitespace-nowrap shrink-0 pb-0.5 border-b-2 transition-colors cursor-pointer ${
                  section === id
                    ? 'border-cyan-500 text-slate-900 dark:text-white'
                    : 'border-transparent hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate(section === 'quiz' ? 'explorer' : 'quiz')}
              className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {section === 'quiz' ? 'Open 3D Explorer' : 'Start Assessment'}
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Sub-Toolbar: Full 9-Section Switcher + Language + Learning Mode + Theme */}
      <div className="border-b border-slate-200 dark:border-slate-800/80 bg-slate-100/80 dark:bg-[#0A101D]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3">
          {/* Complete 9-section lab navigation strip */}
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0">
            {ALL_SECTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  section === item.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Learning Mode, Language & Theme Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <select
              value={settings.learningMode}
              onChange={(e) => setLearningMode(e.target.value as LearningMode)}
              aria-label="Learning mode"
              className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <option value="beginner">Beginner Mode</option>
              <option value="technical">Technical Mode</option>
              <option value="visual">Visual 3D Mode</option>
              <option value="practical">Practical Lab Mode</option>
              <option value="exam">Exam Prep Mode</option>
            </select>

            <div className="inline-flex items-center rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
              <Globe className="w-3.5 h-3.5 text-slate-400 mx-1.5" aria-hidden="true" />
              {(
                [
                  ['en', 'EN'],
                  ['hi', 'हिन्दी'],
                  ['both', 'EN+HI'],
                ] as [LanguageMode, string][]
              ).map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLanguage(code)}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    settings.language === code
                      ? 'bg-cyan-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setTheme(dark ? 'light' : 'dark')}
              aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
              title={dark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="p-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:text-cyan-500 transition-colors cursor-pointer"
            >
              {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6">
        {section === 'home' && (
          <HomeDashboard
            selectedLayer={selectedLayer}
            onSelectLayer={handleSelectLayer}
            language={settings.language}
            learningMode={settings.learningMode}
            onSetLearningMode={setLearningMode}
            progress={progress}
            dark={dark}
            onNavigate={handleNavigate}
          />
        )}

        {section === 'explorer' && (
          <OsiExplorerView
            selectedLayer={selectedLayer}
            onSelectLayer={handleSelectLayer}
            language={settings.language}
            dark={dark}
            onNavigate={handleNavigate}
          />
        )}

        {section === 'layers' && (
          <LayerLearningCentre
            selectedLayer={selectedLayer}
            onSelectLayer={handleSelectLayer}
            language={settings.language}
            learningMode={settings.learningMode}
            dark={dark}
            onLayerExplored={markLayerExplored}
            onExperimentCompleted={markExperimentCompleted}
          />
        )}

        {section === 'transmission' && (
          <TransmissionSimulator
            language={settings.language}
            dark={dark}
            onRunCompleted={incrementEncapsulationRuns}
          />
        )}

        {section === 'topology' && (
          <TopologyLabView
            language={settings.language}
            dark={dark}
            onTopologyTested={markTopologyTested}
          />
        )}

        {section === 'comparison' && (
          <ComparisonView language={settings.language} dark={dark} />
        )}

        {section === 'troubleshooting' && (
          <TroubleshootingLabView
            language={settings.language}
            dark={dark}
            solvedIds={progress.solvedTroubleshootingIds}
            onScenarioSolved={markTroubleshootingSolved}
          />
        )}

        {section === 'quiz' && (
          <QuizAssessmentView
            language={settings.language}
            onAttemptCompleted={recordQuizAttempt}
          />
        )}

        {section === 'progress' && (
          <ProgressDashboardView
            progress={progress}
            onResetProgress={resetProgress}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      {/* Quiet Educational Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#070B14] py-4 mt-8">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            OSI 3D Lab — Interactive Computer Networking Educational Simulator (Simulated Local
            Packets for Learning)
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('comparison')}
              className="hover:text-cyan-500 cursor-pointer"
            >
              OSI vs TCP/IP
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('quiz')}
              className="hover:text-cyan-500 cursor-pointer"
            >
              Assessment
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('progress')}
              className="hover:text-cyan-500 cursor-pointer"
            >
              Progress
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
