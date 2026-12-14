import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminDrawer } from './components/AdminDrawer';
import { AudienceSetupScreen, HopeStarSetupScreen } from './components/AudienceAndHopeStar';
import { JourneyMapScreen, OpeningScreen } from './components/OpeningAndMap';
import { LevelIntroScreen, QuizArenaScreen } from './components/QuizArena';
import { FinalAwardsScreen, LevelSummaryScreen } from './components/ResultsAndAwards';
import { gameAudio } from './game/audio';
import {
  buildEmptyHopeStarConfig,
  createInitialGameState,
  LEVEL_CONFIGS,
  OPENING_MONK_LINES,
} from './game/data';
import {
  areAllAnswersConfigured,
  finalizeLevelResults,
  getCurrentQuestion,
  gradeCurrentQuestion,
} from './game/rules';
import { clearGameState, loadGameState } from './game/storage';
import { CustomImages, GameStateSnapshot, LevelId, OptionKey } from './game/types';

export default function App() {
  const [state, setState] = useState<GameStateSnapshot>(() => {
    const loaded = loadGameState();
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && loaded.screen === 'opening') {
      return { ...loaded, screen: 'map' };
    }
    return loaded;
  });

  const [adminOpen, setAdminOpen] = useState(false);
  const [adminWarning, setAdminWarning] = useState<string | null>(null);
  const [transitioningLabel, setTransitioningLabel] = useState<string | null>(null);

  // Per-question live tracking (free time — tracks elapsed ms silently for fastest-answer tie-breaking)
  const currentQuestion = getCurrentQuestion(state);
  const currentRound = currentQuestion ? state.rounds[currentQuestion.id] : undefined;

  const [fastestSelection, setFastestSelection] = useState<string[]>([]);
  const questionStartRef = useRef<number>(Date.now());

  // Sync audio enabled flag (no localStorage saving per user preference)
  useEffect(() => {
    gameAudio.setEnabled(state.soundEnabled);
  }, [state.soundEnabled]);

  // Mirror game state to document.body.dataset.state for accessibility/automation
  useEffect(() => {
    if (state.screen === 'opening' || state.screen === 'map') {
      document.body.dataset.state = 'title';
    } else if (state.screen === 'final_awards') {
      document.body.dataset.state = 'gameover';
    } else {
      document.body.dataset.state = 'playing';
    }
  }, [state.screen]);

  const currentQId = currentQuestion?.id ?? -1;
  const isCurrentGraded = Boolean(currentRound?.graded);

  useEffect(() => {
    if (state.screen !== 'playing' || !currentQuestion) return;
    setFastestSelection([]);
    questionStartRef.current = Date.now();
  }, [state.screen, currentQId]);

  const showWarning = useCallback((msg: string) => {
    setAdminWarning(msg);
    window.setTimeout(() => setAdminWarning(null), 4200);
  }, []);

  const triggerSceneTransition = useCallback((label: string, nextAction: () => void) => {
    gameAudio.unlock();
    gameAudio.playWarDrum();
    setTransitioningLabel(label);
    window.setTimeout(() => {
      nextAction();
    }, 320);
    window.setTimeout(() => {
      setTransitioningLabel(null);
    }, 850);
  }, []);

  // Handlers
  const handleToggleSound = () => {
    gameAudio.unlock();
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const handleNextIntroLine = () => {
    gameAudio.unlock();
    gameAudio.playClick();
    setState((prev) => ({
      ...prev,
      introDialogueIndex: Math.min(OPENING_MONK_LINES.length - 1, prev.introDialogueIndex + 1),
    }));
  };

  const handleGoToMap = () => {
    gameAudio.unlock();
    gameAudio.playLock();
    setState((prev) => ({ ...prev, screen: 'map' }));
  };

  const handleRenameTeam = (teamId: string, name: string) => {
    setState((prev) => ({
      ...prev,
      teams: prev.teams.map((t) => (t.id === teamId ? { ...t, name } : t)),
    }));
  };

  const handleSelectLevel = (levelId: LevelId) => {
    gameAudio.unlock();
    if (!areAllAnswersConfigured(state.answerConfig, levelId)) {
      showWarning('Còn câu hỏi chưa cấu hình đáp án đúng! Vui lòng mở mục Quản trị.');
      setAdminOpen(true);
      return;
    }
    gameAudio.playClick();
    setState((prev) => ({
      ...prev,
      activeLevel: levelId,
      activeQuestionIndex: 0,
      revealHopeStarBanner: false,
      screen: 'audience_setup',
    }));
  };

  const handleAddAudience = (name: string) => {
    gameAudio.unlock();
    gameAudio.playClick();
    setState((prev) => ({
      ...prev,
      audience: [
        ...prev.audience,
        {
          id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          name,
          score: 0,
          votes: {},
          voteLocked: {},
          correctByLevel: {},
        },
      ],
    }));
  };

  const handleRemoveAudience = (id: string) => {
    gameAudio.playClick();
    setState((prev) => ({
      ...prev,
      audience: prev.audience.filter((m) => m.id !== id),
    }));
  };

  const handleVoteAudience = (audienceId: string, levelId: LevelId, teamId: string) => {
    gameAudio.unlock();
    gameAudio.playClick();
    setState((prev) => ({
      ...prev,
      audience: prev.audience.map((m) => {
        if (m.id !== audienceId || m.voteLocked[levelId]) return m;
        return {
          ...m,
          votes: { ...m.votes, [levelId]: teamId },
        };
      }),
    }));
  };

  const handleProceedToHopeStar = () => {
    gameAudio.unlock();
    gameAudio.playLock();
    setState((prev) => {
      const lvl = prev.activeLevel;
      const lockedAudience = prev.audience.map((m) => ({
        ...m,
        voteLocked: { ...m.voteLocked, [lvl]: true },
      }));
      return {
        ...prev,
        audience: lockedAudience,
        screen: 'hope_star_setup',
      };
    });
  };

  const handleToggleHopeStar = (
    levelId: LevelId,
    teamId: string,
    questionOrder: number | null
  ) => {
    gameAudio.unlock();
    gameAudio.playClick();
    setState((prev) => {
      const cfg = prev.hopeStars[levelId];
      if (cfg.locked) return prev;
      const curList = Array.isArray(cfg.selections[teamId]) ? cfg.selections[teamId] : [];
      const nextList =
        questionOrder === null
          ? []
          : curList.includes(questionOrder)
            ? curList.filter((n) => n !== questionOrder)
            : [...curList, questionOrder].sort((a, b) => a - b);
      return {
        ...prev,
        hopeStars: {
          ...prev.hopeStars,
          [levelId]: {
            ...cfg,
            selections: { ...cfg.selections, [teamId]: nextList },
            confirmedByTeam: { ...cfg.confirmedByTeam, [teamId]: false },
          },
        },
      };
    });
  };

  const handleConfirmTeamStar = (levelId: LevelId, teamId: string) => {
    gameAudio.unlock();
    gameAudio.playHopeStar();
    setState((prev) => {
      const cfg = prev.hopeStars[levelId];
      return {
        ...prev,
        hopeStars: {
          ...prev.hopeStars,
          [levelId]: {
            ...cfg,
            confirmedByTeam: { ...cfg.confirmedByTeam, [teamId]: true },
          },
        },
      };
    });
  };

  const handleLockAllAndStartLevel = (levelId: LevelId) => {
    triggerSceneTransition(LEVEL_CONFIGS[levelId].title, () => {
      setState((prev) => ({
        ...prev,
        activeLevel: levelId,
        activeQuestionIndex: 0,
        revealHopeStarBanner: false,
        hopeStars: {
          ...prev.hopeStars,
          [levelId]: { ...prev.hopeStars[levelId], locked: true },
        },
        screen: 'level_intro',
      }));
    });
  };

  const handleEnterQuestions = () => {
    gameAudio.unlock();
    gameAudio.playWarDrum();
    setState((prev) => ({
      ...prev,
      activeQuestionIndex: 0,
      revealHopeStarBanner: false,
      screen: 'playing',
    }));
  };

  const handleRecordAnswer = (teamId: string, option: OptionKey) => {
    if (!currentQuestion || isCurrentGraded) return;
    gameAudio.unlock();
    gameAudio.playLock();
    const now = Date.now();
    const elapsed = Math.max(0.1, (now - questionStartRef.current) / 1000);
    setState((prev) => {
      const existing = prev.rounds[currentQuestion.id] ?? {
        questionId: currentQuestion.id,
        answers: {},
        fastestTeamIds: [],
        graded: false,
        outcomes: {},
        revealedAnswer: false,
      };
      // Prevent duplicate submission by same team
      if (existing.graded || existing.answers[teamId]) return prev;

      const updatedAnswers = {
        ...existing.answers,
        [teamId]: { option, submittedAtMs: now, elapsedSeconds: elapsed },
      };

      const withAnswer: GameStateSnapshot = {
        ...prev,
        rounds: {
          ...prev.rounds,
          [currentQuestion.id]: {
            ...existing,
            answers: updatedAnswers,
          },
        },
      };

      // Auto-reveal and auto-grade immediately once all 4 teams have locked their answer
      const allFourLocked = withAnswer.teams.every((t) => Boolean(updatedAnswers[t.id]));
      if (!allFourLocked) {
        return withAnswer;
      }

      const graded = gradeCurrentQuestion(withAnswer, fastestSelection);
      const outcomeVals = Object.values(graded.rounds[currentQuestion.id]?.outcomes ?? {});
      const anyCorrect = outcomeVals.some((o) => o.isCorrect);
      const anyStarPenalty = outcomeVals.some((o) => o.starPenaltyDelta < 0);
      if (anyStarPenalty && !anyCorrect) {
        gameAudio.playWrong();
      } else if (anyCorrect) {
        gameAudio.playCorrect();
      } else {
        gameAudio.playWrong();
      }
      return { ...graded, revealHopeStarBanner: true };
    });
  };

  const handleToggleFastest = (teamId: string) => {
    setFastestSelection((prev) =>
      prev.includes(teamId) ? prev.filter((id) => id !== teamId) : [...prev, teamId]
    );
  };

  const handleToggleRevealHopeStar = () => {
    gameAudio.unlock();
    gameAudio.playHopeStar();
    setState((prev) => ({ ...prev, revealHopeStarBanner: !prev.revealHopeStarBanner }));
  };

  const handleGradeQuestion = () => {
    if (!currentQuestion || isCurrentGraded) return;
    gameAudio.unlock();
    setState((prev) => {
      const next = gradeCurrentQuestion(prev, fastestSelection);
      const outcomeVals = Object.values(next.rounds[currentQuestion.id]?.outcomes ?? {});
      const anyCorrect = outcomeVals.some((o) => o.isCorrect);
      const anyStarPenalty = outcomeVals.some((o) => o.starPenaltyDelta < 0);
      if (anyStarPenalty && !anyCorrect) {
        gameAudio.playWrong();
      } else if (anyCorrect) {
        gameAudio.playCorrect();
      } else {
        gameAudio.playWrong();
      }
      return { ...next, revealHopeStarBanner: true };
    });
  };

  const handleNextQuestion = () => {
    gameAudio.unlock();
    gameAudio.playClick();
    setState((prev) => ({
      ...prev,
      activeQuestionIndex: Math.min(4, prev.activeQuestionIndex + 1),
      revealHopeStarBanner: false,
    }));
  };

  const handleFinishLevel = () => {
    gameAudio.unlock();
    gameAudio.playVictory();
    setState((prev) => finalizeLevelResults(prev, prev.activeLevel));
  };

  const handleContinueAfterSummary = () => {
    gameAudio.unlock();
    if (state.activeLevel === 1) {
      triggerSceneTransition(LEVEL_CONFIGS[2].title, () => {
        setState((prev) => ({
          ...prev,
          activeLevel: 2,
          activeQuestionIndex: 0,
          revealHopeStarBanner: false,
          hopeStars: {
            ...prev.hopeStars,
            2: buildEmptyHopeStarConfig(prev.teams),
          },
          screen: 'audience_setup',
        }));
      });
      return;
    }
    gameAudio.playVictory();
    setState((prev) => ({ ...prev, screen: 'final_awards' }));
  };

  const handleReplay = () => {
    gameAudio.unlock();
    gameAudio.playClick();
    setState((prev) => ({
      ...createInitialGameState(prev.teams, prev.customImages),
      questionFontSize: prev.questionFontSize,
      soundEnabled: prev.soundEnabled,
      screen: 'map',
    }));
  };

  const handleFullReset = () => {
    clearGameState();
    setState(createInitialGameState());
  };

  const handleSetAnswer = (questionId: number, ans: OptionKey) => {
    setState((prev) => ({
      ...prev,
      answerConfig: { ...prev.answerConfig, [questionId]: ans },
    }));
  };

  const handleSetExplanation = (questionId: number, text: string) => {
    setState((prev) => ({
      ...prev,
      explanationConfig: { ...prev.explanationConfig, [questionId]: text },
    }));
  };

  const handleSetCustomImage = (slot: keyof CustomImages, dataUrl: string | null) => {
    setState((prev) => ({
      ...prev,
      customImages: { ...prev.customImages, [slot]: dataUrl },
    }));
  };

  const handleChangeFontSize = (size: number) => {
    setState((prev) => ({ ...prev, questionFontSize: size }));
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0B1026]">
      {state.screen === 'opening' && (
        <OpeningScreen
          state={state}
          onStartJourney={handleGoToMap}
          onNextIntroLine={handleNextIntroLine}
          onOpenAdmin={() => setAdminOpen(true)}
          onToggleSound={handleToggleSound}
        />
      )}

      {state.screen === 'map' && (
        <JourneyMapScreen
          state={state}
          onSelectLevel={handleSelectLevel}
          onRenameTeam={handleRenameTeam}
          onResetGame={handleFullReset}
          onOpenAdmin={() => setAdminOpen(true)}
          onToggleSound={handleToggleSound}
        />
      )}

      {state.screen === 'audience_setup' && (
        <AudienceSetupScreen
          state={state}
          onAddAudience={handleAddAudience}
          onRemoveAudience={handleRemoveAudience}
          onVoteAudience={handleVoteAudience}
          onBack={handleGoToMap}
          onProceed={handleProceedToHopeStar}
        />
      )}

      {state.screen === 'hope_star_setup' && (
        <HopeStarSetupScreen
          state={state}
          onToggleStar={handleToggleHopeStar}
          onConfirmTeamStar={handleConfirmTeamStar}
          onLockAllAndStart={handleLockAllAndStartLevel}
          onBack={() => setState((prev) => ({ ...prev, screen: 'audience_setup' }))}
        />
      )}

      {state.screen === 'level_intro' && (
        <LevelIntroScreen state={state} onEnterQuestions={handleEnterQuestions} />
      )}

      {state.screen === 'playing' && (
        <QuizArenaScreen
          state={state}
          fastestSelection={fastestSelection}
          onRecordAnswer={handleRecordAnswer}
          onToggleFastest={handleToggleFastest}
          onToggleRevealHopeStar={handleToggleRevealHopeStar}
          onGradeQuestion={handleGradeQuestion}
          onNextQuestion={handleNextQuestion}
          onFinishLevel={handleFinishLevel}
          onChangeFontSize={handleChangeFontSize}
          onToggleSound={handleToggleSound}
          onResetGame={handleFullReset}
          onOpenAdmin={() => setAdminOpen(true)}
        />
      )}

      {state.screen === 'level_summary' && (
        <LevelSummaryScreen state={state} onContinue={handleContinueAfterSummary} />
      )}

      {state.screen === 'final_awards' && (
        <FinalAwardsScreen
          state={state}
          onReplay={handleReplay}
          onBackToMap={handleGoToMap}
        />
      )}

      {/* Scene Zoom Transition Overlay */}
      {transitioningLabel && (
        <div
          className="fixed inset-0 z-50 bg-[#070B1F]/92 flex items-center justify-center pointer-events-none animate-zoom-burst"
          aria-hidden="true"
        >
          <span className="font-display font-black text-4xl md:text-6xl text-amber-300 text-shadow-hero text-center px-6">
            {transitioningLabel}
          </span>
        </div>
      )}

      {/* Inline warning toast */}
      {adminWarning && (
        <div
          role="alert"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 rounded-xl border border-rose-300 bg-rose-950/95 px-5 py-3 text-rose-100 font-bold text-sm shadow-2xl"
        >
          {adminWarning}
        </div>
      )}

      {/* Host Admin Drawer */}
      <AdminDrawer
        open={adminOpen}
        state={state}
        onClose={() => setAdminOpen(false)}
        onRenameTeam={handleRenameTeam}
        onSetAnswer={handleSetAnswer}
        onSetExplanation={handleSetExplanation}
        onSetCustomImage={handleSetCustomImage}
        onChangeFontSize={handleChangeFontSize}
        onResetGame={handleFullReset}
      />
    </div>
  );
}
