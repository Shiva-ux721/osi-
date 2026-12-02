import React, { useMemo, useState } from 'react';
import { QUIZ_QUESTIONS } from '../data/quizzes';
import { OSI_LAYERS } from '../data/osiLayers';
import { LanguageMode, QuizAttemptRecord, QuizDifficulty, QuizQuestion } from '../types/osi';
import { BilingualBlock } from './BilingualBlock';
import { CheckCircle2, XCircle, RotateCcw, Award } from 'lucide-react';

interface QuizAssessmentViewProps {
  language: LanguageMode;
  onAttemptCompleted: (record: QuizAttemptRecord) => void;
}

export const QuizAssessmentView: React.FC<QuizAssessmentViewProps> = ({
  language,
  onAttemptCompleted,
}) => {
  const [difficultyFilter, setDifficultyFilter] = useState<QuizDifficulty | 'all'>('all');
  const [layerFilter, setLayerFilter] = useState<number | 'all'>('all');
  const [started, setStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [selectedChoice, setSelectedChoice] = useState<string>('');
  const [blankInput, setBlankInput] = useState<string>('');
  const [matchSelections, setMatchSelections] = useState<Record<string, string>>({});
  const [submittedCurrent, setSubmittedCurrent] = useState(false);
  const [finished, setFinished] = useState(false);

  const filteredQuestions = useMemo(() => {
    return QUIZ_QUESTIONS.filter((q) => {
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      if (layerFilter !== 'all' && q.layer !== layerFilter) return false;
      return true;
    });
  }, [difficultyFilter, layerFilter]);

  const currentQuestion: QuizQuestion | undefined = filteredQuestions[currentIdx];

  const resetCurrentInputs = () => {
    setSelectedChoice('');
    setBlankInput('');
    setMatchSelections({});
    setSubmittedCurrent(false);
  };

  const startQuiz = () => {
    setStarted(true);
    setFinished(false);
    setCurrentIdx(0);
    setAnswers({});
    resetCurrentInputs();
  };

  const evaluateCurrent = () => {
    if (!currentQuestion || submittedCurrent) return;
    let correct = false;

    if (currentQuestion.type === 'fill_blank') {
      const normalized = blankInput.trim().toLowerCase();
      const accepted = [
        currentQuestion.correctAnswer.toLowerCase(),
        ...(currentQuestion.acceptableAnswers || []).map((a) => a.toLowerCase()),
      ];
      correct = accepted.includes(normalized);
    } else if (currentQuestion.type === 'match' && currentQuestion.matchPairs) {
      correct = currentQuestion.matchPairs.every(
        (pair) => matchSelections[pair.left] === pair.right
      );
    } else {
      correct = selectedChoice === currentQuestion.correctAnswer;
    }

    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: correct }));
    setSubmittedCurrent(true);
  };

  const goNext = () => {
    if (currentIdx + 1 >= filteredQuestions.length) {
      const layerAccuracy: Record<number, { correct: number; total: number }> = {};
      let totalCorrect = 0;
      filteredQuestions.forEach((q) => {
        if (!layerAccuracy[q.layer]) layerAccuracy[q.layer] = { correct: 0, total: 0 };
        layerAccuracy[q.layer].total += 1;
        if (answers[q.id]) {
          layerAccuracy[q.layer].correct += 1;
          totalCorrect += 1;
        }
      });
      onAttemptCompleted({
        id: `quiz-${Date.now()}`,
        date: new Date().toLocaleDateString(),
        score: totalCorrect,
        total: filteredQuestions.length,
        difficulty: difficultyFilter,
        layerAccuracy,
      });
      setFinished(true);
    } else {
      setCurrentIdx((i) => i + 1);
      resetCurrentInputs();
    }
  };

  const scoreCount = Object.values(answers).filter(Boolean).length;

  // Configuration / Landing View
  if (!started) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-6 space-y-5">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              OSI Model Examination &amp; Assessment Center
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Test your mastery across all seven OSI layers with MCQs, True/False, Fill in the
              Blanks, Match the Following, Identify-the-Layer, Scenario, and Troubleshooting
              questions.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                Difficulty Level
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'beginner', 'intermediate', 'advanced', 'expert'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficultyFilter(d)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      difficultyFilter === d
                        ? 'bg-cyan-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">
                OSI Layer Filter
              </label>
              <select
                value={layerFilter}
                onChange={(e) =>
                  setLayerFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
              >
                <option value="all">All Seven Layers (L7 – L1)</option>
                {OSI_LAYERS.map((l) => (
                  <option key={l.id} value={l.id}>
                    Layer {l.id} — {l.shortName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="text-xs font-mono text-slate-500 tabular-nums">
              Selected Bank: {filteredQuestions.length} Questions
            </div>
            <button
              type="button"
              disabled={filteredQuestions.length === 0}
              onClick={startQuiz}
              className="px-5 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white text-sm font-semibold cursor-pointer"
            >
              Start Assessment
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Final Score & Performance Analysis
  if (finished) {
    const pct = Math.round((scoreCount / Math.max(1, filteredQuestions.length)) * 100);
    return (
      <div className="max-w-3xl mx-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-6 space-y-5">
        <div className="flex items-center gap-3">
          <Award className="w-8 h-8 text-emerald-500" />
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Assessment Complete — {pct}%
            </h2>
            <p className="text-sm text-slate-500 font-mono tabular-nums">
              Score: {scoreCount} / {filteredQuestions.length} Correct · Difficulty:{' '}
              {difficultyFilter}
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 pt-2">
          {OSI_LAYERS.map((layer) => {
            const qs = filteredQuestions.filter((q) => q.layer === layer.id);
            if (qs.length === 0) return null;
            const right = qs.filter((q) => answers[q.id]).length;
            return (
              <div
                key={layer.id}
                className="rounded-lg p-3 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-between text-xs"
              >
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  L{layer.id} {layer.shortName}
                </span>
                <span className="font-mono font-semibold tabular-nums" style={{ color: layer.color }}>
                  {right}/{qs.length}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={startQuiz}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Retake Assessment
          </button>
          <button
            type="button"
            onClick={() => setStarted(false)}
            className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
          >
            Change Difficulty / Filters
          </button>
        </div>
      </div>
    );
  }

  if (!currentQuestion) return null;

  const isCorrect = answers[currentQuestion.id];
  const canSubmit =
    currentQuestion.type === 'fill_blank'
      ? blankInput.trim().length > 0
      : currentQuestion.type === 'match'
        ? (currentQuestion.matchPairs || []).every((p) => Boolean(matchSelections[p.left]))
        : Boolean(selectedChoice);

  const matchRightOptions = currentQuestion.matchPairs
    ? [...currentQuestion.matchPairs.map((p) => p.right)].sort()
    : [];

  return (
    <div className="max-w-3xl mx-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1322] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-500 tabular-nums">
        <span>
          Question {currentIdx + 1} / {filteredQuestions.length} · Layer {currentQuestion.layer} ·{' '}
          {currentQuestion.difficulty} · {currentQuestion.type.replace('_', ' ')}
        </span>
        <span>Score: {scoreCount}</span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-cyan-500 transition-all"
          style={{ width: `${((currentIdx + 1) / filteredQuestions.length) * 100}%` }}
        />
      </div>

      <BilingualBlock
        text={currentQuestion.prompt}
        language={language}
        className="font-display text-lg font-semibold text-slate-900 dark:text-white leading-snug"
        hiClassName="text-sm text-slate-600 dark:text-slate-300 mt-1.5"
      />

      {/* Question Input Area by Type */}
      {currentQuestion.type === 'fill_blank' ? (
        <div className="space-y-2">
          <input
            value={blankInput}
            disabled={submittedCurrent}
            onChange={(e) => setBlankInput(e.target.value)}
            placeholder="Type your exact answer here..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm font-mono text-slate-900 dark:text-white"
          />
        </div>
      ) : currentQuestion.type === 'match' && currentQuestion.matchPairs ? (
        <div className="space-y-2.5">
          {currentQuestion.matchPairs.map((pair) => (
            <div
              key={pair.left}
              className="grid sm:grid-cols-2 gap-2 items-center p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            >
              <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                {pair.left}
              </div>
              <select
                disabled={submittedCurrent}
                value={matchSelections[pair.left] || ''}
                onChange={(e) =>
                  setMatchSelections((prev) => ({ ...prev, [pair.left]: e.target.value }))
                }
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
              >
                <option value="">Select matching layer...</option>
                {matchRightOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {(currentQuestion.options || []).map((opt) => {
            const picked = selectedChoice === opt;
            const showRight = submittedCurrent && opt === currentQuestion.correctAnswer;
            const showWrong = submittedCurrent && picked && !isCorrect;
            return (
              <button
                key={opt}
                type="button"
                disabled={submittedCurrent}
                onClick={() => setSelectedChoice(opt)}
                className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors cursor-pointer ${
                  showRight
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold'
                    : showWrong
                      ? 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      : picked
                        ? 'border-cyan-500 bg-cyan-500/10 text-slate-900 dark:text-white font-medium'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}

      {/* Instant Feedback & Explanation */}
      {submittedCurrent && (
        <div
          className={`rounded-lg p-4 border space-y-1.5 ${
            isCorrect
              ? 'border-emerald-500/40 bg-emerald-500/10'
              : 'border-rose-500/40 bg-rose-500/10'
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-semibold">
            {isCorrect ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">Correct Answer!</span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4 text-rose-500" />
                <span className="text-rose-600 dark:text-rose-400">
                  Incorrect
                  {currentQuestion.type !== 'match'
                    ? ` — Correct Answer: ${currentQuestion.correctAnswer}`
                    : ''}
                </span>
              </>
            )}
          </div>
          <BilingualBlock
            text={currentQuestion.explanation}
            language={language}
            className="text-xs leading-relaxed text-slate-700 dark:text-slate-200"
            hiClassName="text-xs leading-relaxed text-slate-500 dark:text-slate-400 mt-1"
          />
        </div>
      )}

      {/* Action Footer */}
      <div className="flex justify-end gap-2 pt-2">
        {!submittedCurrent ? (
          <button
            type="button"
            disabled={!canSubmit}
            onClick={evaluateCurrent}
            className="px-5 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white text-sm font-semibold cursor-pointer"
          >
            Submit Answer
          </button>
        ) : (
          <button
            type="button"
            onClick={goNext}
            className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
          >
            {currentIdx + 1 >= filteredQuestions.length ? 'View Final Results' : 'Next Question'}
          </button>
        )}
      </div>
    </div>
  );
};
