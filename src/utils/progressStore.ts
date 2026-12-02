import { useState, useEffect, useCallback } from 'react';
import {
  LanguageMode,
  LearningMode,
  LearningProgress,
  QuizAttemptRecord,
  ThemeMode,
  TopologyPreset,
} from '../types/osi';

const PROGRESS_KEY = 'osi_3d_lab_progress_v1';
const SETTINGS_KEY = 'osi_3d_lab_settings_v1';

const DEFAULT_PROGRESS: LearningProgress = {
  exploredLayers: [7],
  completedExperiments: [],
  encapsulationRuns: 0,
  topologiesTested: [],
  solvedTroubleshootingIds: [],
  quizHistory: [],
};

interface AppSettings {
  language: LanguageMode;
  theme: ThemeMode;
  learningMode: LearningMode;
}

const DEFAULT_SETTINGS: AppSettings = {
  language: 'both',
  theme: 'dark',
  learningMode: 'beginner',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

export function useLabState() {
  const [progress, setProgress] = useState<LearningProgress>(() =>
    safeRead<LearningProgress>(PROGRESS_KEY, DEFAULT_PROGRESS)
  );
  const [settings, setSettings] = useState<AppSettings>(() =>
    safeRead<AppSettings>(SETTINGS_KEY, DEFAULT_SETTINGS)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage quota errors
    }
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings]);

  const setLanguage = useCallback((language: LanguageMode) => {
    setSettings((s) => ({ ...s, language }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setSettings((s) => ({ ...s, theme }));
  }, []);

  const setLearningMode = useCallback((learningMode: LearningMode) => {
    setSettings((s) => ({ ...s, learningMode }));
  }, []);

  const markLayerExplored = useCallback((layerId: number) => {
    setProgress((p) =>
      p.exploredLayers.includes(layerId)
        ? p
        : { ...p, exploredLayers: [...p.exploredLayers, layerId].sort((a, b) => b - a) }
    );
  }, []);

  const markExperimentCompleted = useCallback((layerId: number) => {
    setProgress((p) =>
      p.completedExperiments.includes(layerId)
        ? p
        : {
            ...p,
            completedExperiments: [...p.completedExperiments, layerId].sort((a, b) => b - a),
          }
    );
  }, []);

  const incrementEncapsulationRuns = useCallback(() => {
    setProgress((p) => ({ ...p, encapsulationRuns: p.encapsulationRuns + 1 }));
  }, []);

  const markTopologyTested = useCallback((preset: TopologyPreset) => {
    setProgress((p) =>
      p.topologiesTested.includes(preset)
        ? p
        : { ...p, topologiesTested: [...p.topologiesTested, preset] }
    );
  }, []);

  const markTroubleshootingSolved = useCallback((scenarioId: string) => {
    setProgress((p) =>
      p.solvedTroubleshootingIds.includes(scenarioId)
        ? p
        : { ...p, solvedTroubleshootingIds: [...p.solvedTroubleshootingIds, scenarioId] }
    );
  }, []);

  const recordQuizAttempt = useCallback((attempt: QuizAttemptRecord) => {
    setProgress((p) => ({
      ...p,
      quizHistory: [attempt, ...p.quizHistory].slice(0, 25),
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  return {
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
  };
}
