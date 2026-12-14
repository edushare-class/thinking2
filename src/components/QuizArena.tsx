import {
  Volume2,
  VolumeX,
  Settings,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { LEVEL_CONFIGS, QUESTION_FONT_SIZES } from '../game/data';
import { getCurrentQuestion, getTeamsWithHopeStarOnQuestion } from '../game/rules';
import { ASSETS, GameStateSnapshot, OptionKey } from '../game/types';
import { ConstellationDiagram } from './ConstellationDiagram';
import { MonkDialog } from './MonkDialog';
import { HopeStarIcon, TeamAvatar } from './TeamAvatars';

interface LevelIntroProps {
  state: GameStateSnapshot;
  onEnterQuestions: () => void;
}

export function LevelIntroScreen({ state, onEnterQuestions }: LevelIntroProps) {
  const cfg = LEVEL_CONFIGS[state.activeLevel];
  const isLevel2 = state.activeLevel === 2;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0B1026] flex flex-col items-center justify-between px-6 py-10">
      <img
        src={isLevel2 ? ASSETS.bachCotDong : ASSETS.hoaQuaSon}
        alt={cfg.title}
        className="absolute inset-0 w-full h-full object-cover animate-zoom-enter"
        referrerPolicy="no-referrer"
      />
      <div
        className={`absolute inset-0 ${
          isLevel2
            ? 'bg-gradient-to-b from-[#0C0A24]/72 via-[#1A103D]/52 to-[#09081B]/90'
            : 'bg-gradient-to-b from-[#1A0D09]/70 via-[#0B1026]/42 to-[#070B1F]/88'
        }`}
      />

      <div className="relative z-10 text-center mt-8 animate-zoom-enter">
        <p
          className={`text-base md:text-xl font-bold tracking-widest mb-3 ${
            isLevel2 ? 'text-violet-200' : 'text-amber-300'
          }`}
        >
          CỬA ẢI {state.activeLevel} / 2 · THỜI GIAN TỰ DO
        </p>
        <h1
          className={`font-display font-black tracking-wide leading-tight ${
            isLevel2 ? 'text-violet-100' : 'text-amber-300'
          } text-shadow-hero`}
          style={{ fontSize: 'clamp(2.4rem, 5.4vw, 4.6rem)' }}
        >
          {cfg.title}
        </h1>
        <p className="mt-4 text-xl md:text-3xl font-bold text-white text-shadow-gold">
          {cfg.subtitle}
        </p>
      </div>

      <div className="relative z-10 w-full flex justify-center">
        <MonkDialog
          lines={cfg.monkIntroLines}
          currentIndex={0}
          onNext={onEnterQuestions}
          nextLabel="Mở câu hỏi đầu tiên"
          tone={isLevel2 ? 'moon' : 'gold'}
          compact
        />
      </div>
    </div>
  );
}

interface QuizArenaProps {
  state: GameStateSnapshot;
  fastestSelection: string[];
  onRecordAnswer: (teamId: string, option: OptionKey) => void;
  onToggleFastest: (teamId: string) => void;
  onToggleRevealHopeStar: () => void;
  onGradeQuestion: () => void;
  onNextQuestion: () => void;
  onFinishLevel: () => void;
  onChangeFontSize: (size: number) => void;
  onToggleSound: () => void;
  onResetGame: () => void;
  onOpenAdmin: () => void;
}

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

export function QuizArenaScreen({
  state,
  fastestSelection,
  onRecordAnswer,
  onToggleFastest,
  onToggleRevealHopeStar,
  onGradeQuestion,
  onNextQuestion,
  onFinishLevel,
  onChangeFontSize,
  onToggleSound,
  onResetGame,
  onOpenAdmin,
}: QuizArenaProps) {
  const question = getCurrentQuestion(state);
  if (!question) return null;

  const cfg = LEVEL_CONFIGS[state.activeLevel];
  const isLevel2 = state.activeLevel === 2;
  const round = state.rounds[question.id] ?? {
    questionId: question.id,
    answers: {},
    fastestTeamIds: [],
    graded: false,
    outcomes: {},
    revealedAnswer: false,
  };

  const correctAnswer = state.answerConfig[question.id];
  const hopeStarTeamIds = getTeamsWithHopeStarOnQuestion(state, question);
  const explanation = state.explanationConfig[question.id] || question.defaultExplanation;
  const isLastQuestionInLevel = state.activeQuestionIndex >= 4;
  const allAnswered = state.teams.every((t) => Boolean(round.answers[t.id]));

  // Respect user's requested 63px projector scale cleanly without clipping on 1440x900
  const hasDiagram = Boolean(question.diagramType);
  const qLen = question.text.length;
  const effectiveFontSizePx =
    state.questionFontSize === 63
      ? hasDiagram
        ? qLen > 105
          ? 34
          : 44
        : qLen > 100
          ? 44
          : qLen > 75
            ? 52
            : 63
      : hasDiagram
        ? Math.min(state.questionFontSize, 38)
        : state.questionFontSize;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0B1026] flex flex-col">
      <img
        src={isLevel2 ? ASSETS.bachCotDong : ASSETS.hoaQuaSon}
        alt={cfg.shortName}
        className="absolute inset-0 w-full h-full object-cover opacity-32"
        referrerPolicy="no-referrer"
      />
      <div
        className={`absolute inset-0 ${
          isLevel2
            ? 'bg-gradient-to-b from-[#0C0922]/86 via-[#120F2C]/84 to-[#080716]/95'
            : 'bg-gradient-to-b from-[#1A0D0A]/84 via-[#0B1026]/82 to-[#070B1F]/95'
        }`}
      />

      {/* Compact broadcast top HUD */}
      <header className="relative z-10 flex items-center justify-between gap-3 px-4 md:px-6 py-2.5 border-b border-amber-300/25 bg-[#0B1026]/78">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`font-display font-black text-base md:text-lg whitespace-nowrap ${
              isLevel2 ? 'text-violet-200' : 'text-amber-300'
            }`}
          >
            {cfg.shortName}
          </span>
          <span className="text-slate-400" aria-hidden="true">
            ·
          </span>
          <span className="text-white font-bold text-sm md:text-base tabular-nums whitespace-nowrap">
            Câu {question.orderInLevel}/5
          </span>
          {hopeStarTeamIds.length > 0 && (
            <button
              type="button"
              onClick={onToggleRevealHopeStar}
              className="ml-1 px-2.5 py-1 rounded-lg border border-amber-300/70 bg-amber-400/20 text-amber-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <HopeStarIcon size={14} />
              {state.revealHopeStarBanner || round.graded
                ? `${hopeStarTeamIds.length} đội dùng Ngôi Sao`
                : 'Công bố Ngôi Sao'}
            </button>
          )}
        </div>

        {/* Free time label */}
        <div
          className={`text-sm md:text-base font-bold whitespace-nowrap ${
            isLevel2 ? 'text-violet-200/90' : 'text-amber-200/90'
          }`}
        >
          Thời gian tự do
        </div>

        {/* Font size selector (includes 63px!) + Mute + Admin */}
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <div
            className="flex items-center rounded-lg border border-white/20 bg-slate-950/70 p-0.5"
            role="group"
            aria-label="Cỡ chữ câu hỏi"
          >
            {QUESTION_FONT_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => onChangeFontSize(sz)}
                className={`px-2 py-1 rounded-md text-xs font-bold tabular-nums cursor-pointer ${
                  state.questionFontSize === sz
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={state.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            className="h-9 w-9 rounded-lg border border-white/20 text-amber-200 flex items-center justify-center hover:bg-white/10 cursor-pointer"
          >
            {state.soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
          <button
            type="button"
            onClick={onResetGame}
            className="h-9 px-3 rounded-lg border border-rose-300/45 text-rose-100 text-xs font-bold flex items-center gap-1.5 hover:bg-rose-500/20 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw size={14} />
            Chơi lại từ đầu
          </button>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="h-9 px-3 rounded-lg border border-amber-300/45 text-amber-100 text-xs font-bold flex items-center gap-1.5 hover:bg-amber-400/20 cursor-pointer whitespace-nowrap"
          >
            <Settings size={15} />
            Quản trị
          </button>
        </div>
      </header>

      {/* Main Stage: Question + Diagram + 4 Big Options */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col justify-between px-4 md:px-6 py-3 gap-2.5 max-w-[1440px] w-full mx-auto">
        {/* Surprise Hope Star reveal banner */}
        {(state.revealHopeStarBanner || round.graded) && hopeStarTeamIds.length > 0 && (
          <div className="rounded-xl border border-amber-300/80 bg-amber-500/20 px-4 py-1.5 flex items-center justify-center gap-2 text-amber-200 font-bold text-sm md:text-base animate-zoom-enter">
            <Sparkles size={18} />
            Ngôi Sao Hy Vọng kích hoạt cho:{' '}
            {hopeStarTeamIds
              .map((id) => state.teams.find((t) => t.id === id)?.name)
              .filter(Boolean)
              .join(', ')}
            <HopeStarIcon size={18} />
          </div>
        )}

        {/* Question + Optional Constellation Diagram */}
        <section
          className={`flex-1 min-h-0 rounded-2xl border-2 px-5 py-3 flex ${
            hasDiagram
              ? 'flex-col lg:flex-row items-center gap-4'
              : 'flex-col items-center justify-center text-center'
          } ${
            isLevel2
              ? 'border-violet-300/60 bg-[#120F2D]/90'
              : 'border-amber-400/65 bg-[#1B120E]/88'
          }`}
        >
          <div className={`${hasDiagram ? 'flex-1 min-w-0' : 'w-full max-w-6xl'}`}>
            <h2
              className="font-display font-black text-amber-50 leading-[1.16] tracking-tight"
              style={{
                fontSize: `clamp(1.35rem, ${effectiveFontSizePx / 16}rem, ${effectiveFontSizePx}px)`,
                textWrap: 'balance',
              }}
            >
              {question.text}
            </h2>
          </div>

          {question.diagramType && (
            <div className="w-full lg:w-[44%] shrink-0">
              <ConstellationDiagram
                questionId={question.id}
                diagramType={question.diagramType}
                customImages={state.customImages}
                compact
              />
            </div>
          )}
        </section>

        {/* 4 Huge Answer Options */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-2.5 shrink-0">
          {OPTION_KEYS.map((key) => {
            const isCorrectOpt = round.revealedAnswer && correctAnswer === key;
            const pickedTeams = state.teams.filter((t) => round.answers[t.id]?.option === key);

            return (
              <div
                key={key}
                className={`rounded-xl border-2 px-4 py-2.5 flex items-center gap-3.5 transition-colors ${
                  isCorrectOpt
                    ? 'border-emerald-300 bg-emerald-900/75 text-white shadow-[0_0_24px_rgba(16,185,129,0.35)]'
                    : round.revealedAnswer
                      ? 'border-white/10 bg-[#0B1026]/70 text-slate-300'
                      : isLevel2
                        ? 'border-violet-300/40 bg-[#191538]/92 text-white'
                        : 'border-amber-300/45 bg-[#24160F]/92 text-amber-50'
                }`}
              >
                <span
                  className={`h-11 w-11 rounded-lg font-display font-black text-2xl flex items-center justify-center shrink-0 ${
                    isCorrectOpt
                      ? 'bg-emerald-300 text-slate-950'
                      : isLevel2
                        ? 'bg-violet-300 text-slate-950'
                        : 'bg-amber-400 text-slate-950'
                  }`}
                >
                  {key}
                </span>

                <div className="flex-1 min-w-0">
                  <div className="font-bold text-lg md:text-2xl leading-snug">
                    {question.options[key]}
                  </div>
                  {(isCorrectOpt || pickedTeams.length > 0) && (
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mt-0.5">
                      {isCorrectOpt && (
                        <span className="font-bold text-emerald-200 flex items-center gap-1">
                          <CheckCircle2 size={13} /> Đáp án đúng
                        </span>
                      )}
                      {pickedTeams.length > 0 && (
                        <span className="text-amber-200/90">
                          Chọn: {pickedTeams.map((t) => t.name).join(', ')}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </section>

        {/* Explanation strip after grading */}
        {round.graded && explanation && (
          <div className="rounded-xl border border-emerald-300/40 bg-emerald-950/65 px-4 py-1.5 text-sm text-emerald-100 text-center shrink-0">
            <strong>Giải thích:</strong> {explanation}
          </div>
        )}

        {/* Bottom Host Dock: 4 Teams quick answer locking + Score + Grade CTA */}
        <section className="rounded-2xl border border-amber-300/35 bg-[#090D1F]/92 p-2.5 shrink-0 flex flex-col gap-2">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {state.teams.map((team) => {
              const rec = round.answers[team.id];
              const outcome = round.outcomes[team.id];
              const hasStarRevealed =
                (state.revealHopeStarBanner || round.graded) && hopeStarTeamIds.includes(team.id);
              const isFastestChecked = fastestSelection.includes(team.id);

              return (
                <div
                  key={team.id}
                  className={`rounded-xl border px-2.5 py-2 flex flex-col gap-1.5 ${
                    round.graded && outcome
                      ? outcome.isCorrect
                        ? 'border-emerald-400/70 bg-emerald-950/45'
                        : outcome.starPenaltyDelta < 0
                          ? 'border-rose-400/80 bg-rose-950/55'
                          : 'border-white/15 bg-white/5'
                      : 'border-white/15 bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <TeamAvatar avatarId={team.avatarId} size={30} />
                      <span className="font-bold text-white text-sm truncate flex items-center gap-1">
                        {team.name}
                        {hasStarRevealed && <HopeStarIcon size={14} />}
                      </span>
                    </div>
                    <span className="font-display font-black text-lg text-amber-300 tabular-nums shrink-0">
                      {team.totalScore}đ
                    </span>
                  </div>

                  {!round.graded ? (
                    <div className="flex items-center gap-1">
                      {OPTION_KEYS.map((opt) => {
                        const selected = rec?.option === opt;
                        const lockedOut = Boolean(rec);
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={lockedOut}
                            aria-label={`${team.name} chọn ${opt}`}
                            onClick={() => onRecordAnswer(team.id, opt)}
                            className={`flex-1 py-1 rounded-md text-xs font-black border cursor-pointer transition-colors ${
                              selected
                                ? 'border-amber-200 bg-amber-400 text-slate-950'
                                : lockedOut
                                  ? 'border-white/10 bg-slate-900/60 text-slate-500 cursor-not-allowed'
                                  : 'border-white/20 bg-slate-800/80 text-white hover:bg-amber-400/25'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                      <span className="text-slate-200">
                        {outcome?.selectedOption ? `Chọn ${outcome.selectedOption}` : 'Không trả lời'}
                      </span>
                      <span
                        className={
                          (outcome?.totalDelta ?? 0) > 0
                            ? 'text-emerald-300'
                            : (outcome?.totalDelta ?? 0) < 0
                              ? 'text-rose-300'
                              : 'text-slate-300'
                        }
                      >
                        {(outcome?.totalDelta ?? 0) > 0
                          ? `+${outcome?.totalDelta} đ`
                          : `${outcome?.totalDelta ?? 0} đ`}
                        {outcome?.starBonusDelta ? ' (NSHV)' : ''}
                        {outcome?.starPenaltyDelta ? ' (NSHV)' : ''}
                      </span>
                    </div>
                  )}

                  {/* Keep height steady when selected before auto-grading */}
                  {!round.graded && rec && (
                    <span className="text-[11px] font-semibold text-amber-200/90">
                      Đã chọn: {rec.option}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-xs text-slate-300">
              {round.graded
                ? 'Đã tự động chấm điểm và khóa câu hỏi.'
                : allAnswered
                  ? 'Tất cả 4 đội đã chốt đáp án!'
                  : 'Chọn đủ đáp án cho 4 đội sẽ tự hiện đáp án và tự chấm điểm ngay.'}
            </span>

            <div className="flex items-center gap-2">
              {!round.graded ? (
                <button
                  type="button"
                  onClick={onGradeQuestion}
                  className="px-6 py-2 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-[#3B0A0A] font-black text-base hover:brightness-105 cursor-pointer whitespace-nowrap"
                >
                  CHẤM ĐIỂM
                </button>
              ) : isLastQuestionInLevel ? (
                <button
                  type="button"
                  onClick={onFinishLevel}
                  className="px-6 py-2 rounded-xl bg-gradient-to-b from-emerald-300 to-emerald-500 text-slate-950 font-black text-base hover:brightness-105 cursor-pointer flex items-center gap-2 whitespace-nowrap"
                >
                  XEM TỔNG KẾT {cfg.shortName.toUpperCase()}
                  <ArrowRight size={18} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onNextQuestion}
                  className="px-6 py-2 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-[#3B0A0A] font-black text-base hover:brightness-105 cursor-pointer flex items-center gap-2 whitespace-nowrap"
                >
                  CÂU TIẾP THEO
                  <ArrowRight size={18} />
                </button>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
