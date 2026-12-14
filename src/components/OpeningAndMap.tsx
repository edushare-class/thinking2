import { useState } from 'react';
import { Pencil, Check, Volume2, VolumeX, Settings, ArrowRight, RotateCcw } from 'lucide-react';
import { LEVEL_CONFIGS, OPENING_MONK_LINES } from '../game/data';
import { validateTeamName } from '../game/rules';
import { ASSETS, GameStateSnapshot, LevelId } from '../game/types';
import { MonkDialog } from './MonkDialog';
import { TeamAvatar } from './TeamAvatars';

interface OpeningProps {
  state: GameStateSnapshot;
  onStartJourney: () => void;
  onNextIntroLine: () => void;
  onOpenAdmin: () => void;
  onToggleSound: () => void;
}

export function OpeningScreen({
  state,
  onStartJourney,
  onNextIntroLine,
  onOpenAdmin,
  onToggleSound,
}: OpeningProps) {
  const [showDialogue, setShowDialogue] = useState(state.introDialogueIndex > 0);
  const isLastLine = state.introDialogueIndex >= OPENING_MONK_LINES.length - 1;

  const handlePrimaryStart = () => {
    if (!showDialogue) {
      setShowDialogue(true);
      return;
    }
    onStartJourney();
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0B1026] select-none">
      {/* Full-bleed painterly sky backdrop */}
      <img
        src={ASSETS.openingSky}
        alt="Bầu trời cổ trang Đại Hội Thỉnh Kinh"
        className="absolute inset-0 w-full h-full object-cover animate-cloud-drift scale-110"
        referrerPolicy="no-referrer"
      />
      {/* Measured scrim for crisp contrast */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#070B1F]/70 via-[#0B1026]/40 to-[#070B1F]/88" />

      {/* Minimal utility controls top-right */}
      <div className="relative z-20 flex items-center justify-end gap-2 px-5 pt-4">
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={state.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          className="h-10 w-10 rounded-lg border border-amber-300/40 bg-[#0B1026]/75 text-amber-200 flex items-center justify-center hover:bg-amber-400/20 cursor-pointer"
        >
          {state.soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
        <button
          type="button"
          onClick={onOpenAdmin}
          className="h-10 px-4 rounded-lg border border-amber-300/45 bg-[#0B1026]/80 text-amber-100 text-sm font-semibold flex items-center gap-2 hover:bg-amber-400/20 cursor-pointer whitespace-nowrap"
        >
          <Settings size={16} />
          Quản trị
        </button>
      </div>

      {/* Main focal composition */}
      <main className="relative z-10 flex flex-col items-center justify-between h-[calc(100vh-56px)] px-6 pb-8 pt-2">
        <div className="flex flex-col items-center text-center max-w-5xl mt-4 md:mt-8">
          <div className="flex items-center gap-3 text-amber-200/90 text-sm md:text-base font-semibold tracking-wider mb-3">
            <span className="h-px w-10 bg-amber-300/70" aria-hidden="true" />
            <span>Hành Trình Chinh Phục Chân Kinh</span>
            <span className="h-px w-10 bg-amber-300/70" aria-hidden="true" />
          </div>

          {/* Custom bespoke imperial SVG plaque lockup */}
          <h1
            className="font-display font-black tracking-wide text-amber-300 text-shadow-hero leading-[1.08]"
            style={{ fontSize: 'clamp(2.6rem, 6.2vw, 5.2rem)', textWrap: 'balance' }}
          >
            ĐẠI HỘI THỈNH KINH
          </h1>

          <p className="mt-4 text-lg md:text-2xl text-amber-50 font-semibold text-shadow-gold max-w-3xl">
            “Hai cửa ải – Một chân kinh – Ai mới là cao thủ?”
          </p>

          {!showDialogue && (
            <button
              type="button"
              data-start="true"
              onClick={handlePrimaryStart}
              className="mt-9 px-10 py-4 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 text-[#3B0A0A] font-black text-xl md:text-2xl border-2 border-amber-100 shadow-[0_12px_36px_rgba(245,158,11,0.45)] hover:scale-[1.03] active:scale-[0.98] transition-transform cursor-pointer flex items-center gap-3 whitespace-nowrap"
            >
              BẮT ĐẦU HÀNH TRÌNH
              <ArrowRight size={24} />
            </button>
          )}
        </div>

        {/* Sư Cụ Narrator always featured */}
        {showDialogue ? (
          <div className="w-full flex flex-col items-center animate-zoom-enter">
            <MonkDialog
              lines={OPENING_MONK_LINES}
              currentIndex={state.introDialogueIndex}
              onNext={isLastLine ? onStartJourney : onNextIntroLine}
              nextLabel={isLastLine ? 'Vào Bản Đồ Hành Trình' : 'Tiếp tục'}
            />
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-amber-300/45 bg-[#0B1026]/82 px-5 py-3 max-w-3xl">
            <img
              src={ASSETS.masterMonk}
              alt="Sư Cụ"
              className="w-16 h-16 rounded-full border-2 border-amber-300 object-cover shrink-0"
              referrerPolicy="no-referrer"
            />
            <div className="text-center sm:text-left">
              <p className="text-amber-300 text-sm font-bold">Sư Cụ dẫn chương trình</p>
              <p className="text-amber-50 text-base">
                “A di đà phật! Bấm nút phía trên để nghe bần tăng phổ biến thể lệ rồi lên đường nhé!”
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

interface MapProps {
  state: GameStateSnapshot;
  onSelectLevel: (levelId: LevelId) => void;
  onRenameTeam: (teamId: string, name: string) => void;
  onResetGame: () => void;
  onOpenAdmin: () => void;
  onToggleSound: () => void;
}

export function JourneyMapScreen({
  state,
  onSelectLevel,
  onRenameTeam,
  onResetGame,
  onOpenAdmin,
  onToggleSound,
}: MapProps) {
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);

  const l1Done = state.completedLevels.includes(1);
  const l2Done = state.completedLevels.includes(2);
  const level2Unlocked = l1Done;

  const beginEdit = (teamId: string, current: string) => {
    setEditingTeamId(teamId);
    setDraftName(current);
    setNameError(null);
  };

  const commitEdit = (teamId: string) => {
    const res = validateTeamName(draftName, teamId, state.teams);
    if (!res.ok) {
      setNameError(res.error);
      return;
    }
    onRenameTeam(teamId, res.normalized);
    setEditingTeamId(null);
    setNameError(null);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0B1026] flex flex-col">
      <img
        src={ASSETS.journeyMap}
        alt="Bản đồ hành trình hai cửa ải"
        className="absolute inset-0 w-full h-full object-cover"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#070B1F]/78 via-[#070B1F]/48 to-[#070B1F]/90" />

      {/* Clean single-row top bar */}
      <header className="relative z-10 flex items-center justify-between gap-4 px-6 py-4 border-b border-amber-300/25 bg-[#0B1026]/65">
        <span className="font-display font-black text-xl md:text-2xl text-amber-300 whitespace-nowrap shrink-0">
          Bản Đồ Hành Trình
        </span>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onResetGame}
            className="h-10 px-3.5 rounded-lg border border-rose-300/45 bg-[#0B1026]/85 text-rose-100 text-sm font-semibold flex items-center gap-1.5 hover:bg-rose-500/20 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw size={15} />
            Chơi lại từ đầu
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={state.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            className="h-10 w-10 rounded-lg border border-amber-300/35 bg-[#0B1026]/80 text-amber-200 flex items-center justify-center hover:bg-amber-400/20 cursor-pointer"
          >
            {state.soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="h-10 px-4 rounded-lg border border-amber-300/45 bg-[#0B1026]/85 text-amber-100 text-sm font-semibold flex items-center gap-2 hover:bg-amber-400/20 cursor-pointer whitespace-nowrap"
          >
            <Settings size={16} />
            Quản trị
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col justify-between px-6 py-5 max-w-7xl w-full mx-auto overflow-y-auto scroll-thin">
        {/* Two-level Journey Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch my-auto py-2">
          {/* Level 1 */}
          <article className="rounded-2xl border-2 border-amber-400/80 bg-[#1B110D]/88 p-6 flex flex-col justify-between shadow-[0_16px_40px_rgba(0,0,0,0.55)]">
            <div>
              <div className="flex items-center justify-between gap-2 text-amber-300 text-sm font-bold mb-2">
                <span>Cửa ải 1 / 2</span>
                <span>{l1Done ? 'Đã hoàn thành' : 'Sẵn sàng mở ải'}</span>
              </div>
              <h2 className="font-display font-black text-2xl md:text-4xl text-amber-200">
                {LEVEL_CONFIGS[1].title}
              </h2>
              <p className="mt-2 text-amber-50/90 text-base md:text-lg">
                {LEVEL_CONFIGS[1].subtitle}
              </p>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-amber-100/85 tabular-nums">
                <span>5 câu hỏi trắc nghiệm</span>
                <span aria-hidden="true">·</span>
                <span>Thời gian tự do</span>
                <span aria-hidden="true">·</span>
                <span>Có Ngôi Sao Hy Vọng</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectLevel(1)}
              className="mt-6 w-full py-3.5 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-[#3B0A0A] font-black text-lg hover:brightness-105 cursor-pointer flex items-center justify-center gap-2"
            >
              {l1Done ? 'Chơi lại Cửa ải 1' : 'Bắt đầu Cửa ải 1'}
              <ArrowRight size={20} />
            </button>
          </article>

          {/* Level 2 */}
          <article
            className={`rounded-2xl border-2 p-6 flex flex-col justify-between shadow-[0_16px_40px_rgba(0,0,0,0.55)] ${
              level2Unlocked
                ? 'border-violet-300/85 bg-[#151232]/90'
                : 'border-slate-500/50 bg-[#0D1128]/82'
            }`}
          >
            <div>
              <div
                className={`flex items-center justify-between gap-2 text-sm font-bold mb-2 ${
                  level2Unlocked ? 'text-violet-200' : 'text-slate-300'
                }`}
              >
                <span>Cửa ải 2 / 2</span>
                <span>
                  {l2Done
                    ? 'Đã hoàn thành'
                    : level2Unlocked
                      ? 'Đã mở khóa'
                      : 'Hoàn thành Cửa ải 1 để mở'}
                </span>
              </div>
              <h2
                className={`font-display font-black text-2xl md:text-4xl ${
                  level2Unlocked ? 'text-violet-100' : 'text-slate-300'
                }`}
              >
                {LEVEL_CONFIGS[2].title}
              </h2>
              <p className="mt-2 text-slate-100/90 text-base md:text-lg">
                {LEVEL_CONFIGS[2].subtitle}
              </p>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-violet-100/85 tabular-nums">
                <span>5 câu hỏi kèm sơ đồ sao</span>
                <span aria-hidden="true">·</span>
                <span>Thời gian tự do</span>
                <span aria-hidden="true">·</span>
                <span>Có Ngôi Sao Hy Vọng</span>
              </div>
            </div>

            <button
              type="button"
              disabled={!level2Unlocked}
              onClick={() => onSelectLevel(2)}
              className={`mt-6 w-full py-3.5 rounded-xl font-black text-lg flex items-center justify-center gap-2 ${
                level2Unlocked
                  ? 'bg-gradient-to-b from-violet-200 to-violet-400 text-[#1E1038] hover:brightness-105 cursor-pointer'
                  : 'bg-slate-700/70 text-slate-300 cursor-not-allowed'
              }`}
            >
              {l2Done
                ? 'Vào lại Cửa ải 2'
                : level2Unlocked
                  ? 'Tiến vào Cửa ải 2'
                  : 'Chưa mở khóa'}
              {level2Unlocked && <ArrowRight size={20} />}
            </button>
          </article>
        </section>

        {/* Editable 4-team setup strip */}
        <section className="mt-4 rounded-2xl border border-amber-300/40 bg-[#0B1026]/88 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-base md:text-lg font-bold text-amber-300">
              4 Đội Tham Gia (bấm biểu tượng bút để tự đặt tên đội)
            </h3>
            {nameError && <span className="text-sm font-semibold text-rose-300">{nameError}</span>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {state.teams.map((team) => {
              const isEditing = editingTeamId === team.id;
              return (
                <div
                  key={team.id}
                  className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5"
                >
                  <TeamAvatar avatarId={team.avatarId} size={42} />
                  <div className="flex-1 min-w-0">
                    {isEditing ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={draftName}
                          onChange={(e) => setDraftName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEdit(team.id);
                            if (e.key === 'Escape') setEditingTeamId(null);
                          }}
                          aria-label={`Nhập tên mới cho ${team.name}`}
                          className="w-full min-w-0 rounded-md bg-slate-950 border border-amber-300 px-2 py-1 text-sm text-white focus:outline-none"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => commitEdit(team.id)}
                          aria-label="Lưu tên đội"
                          className="p-1.5 rounded-md bg-amber-400 text-slate-950 cursor-pointer shrink-0"
                        >
                          <Check size={15} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-white truncate text-base">{team.name}</span>
                        <button
                          type="button"
                          onClick={() => beginEdit(team.id, team.name)}
                          aria-label={`Đổi tên ${team.name}`}
                          className="p-1.5 rounded-md text-amber-200 hover:bg-white/10 cursor-pointer shrink-0"
                        >
                          <Pencil size={15} />
                        </button>
                      </div>
                    )}
                    <div className="text-xs text-amber-200/80 tabular-nums mt-0.5">
                      Tổng điểm: {team.totalScore} đ
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
