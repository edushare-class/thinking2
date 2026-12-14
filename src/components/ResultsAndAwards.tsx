import { useState } from 'react';
import { Trophy, Gift, Download, RotateCcw, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { LEVEL_CONFIGS } from '../game/data';
import {
  buildMonkSummaryComment,
  exportGameSummaryText,
  getOverallChampionTeamIds,
  getProphetWinners,
} from '../game/rules';
import { ASSETS, GameStateSnapshot } from '../game/types';
import { ConfettiLayer } from './ConfettiLayer';
import { CrownIcon, TeamAvatar } from './TeamAvatars';

interface LevelSummaryProps {
  state: GameStateSnapshot;
  onContinue: () => void;
}

export function LevelSummaryScreen({ state, onContinue }: LevelSummaryProps) {
  const levelId = state.activeLevel;
  const cfg = LEVEL_CONFIGS[levelId];
  const winnerIds = state.levelWinnerIds[levelId] ?? [];
  const winnerSet = new Set(winnerIds);
  const monkComment = buildMonkSummaryComment(state.teams, levelId, winnerIds);

  const sortedByLevel = [...state.teams].sort(
    (a, b) => b.levelScores[levelId] - a.levelScores[levelId]
  );

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0B1026] flex flex-col">
      <ConfettiLayer active />
      <img
        src={levelId === 2 ? ASSETS.bachCotDong : ASSETS.hoaQuaSon}
        alt="Tổng kết cửa ải"
        className="absolute inset-0 w-full h-full object-cover opacity-30"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#070B1F]/88 via-[#0B1026]/86 to-[#070B1F]/96" />

      <main className="relative z-30 flex-1 overflow-y-auto scroll-thin px-6 py-5 max-w-6xl w-full mx-auto flex flex-col gap-5">
        <header className="text-center">
          <p className="text-amber-300 text-sm md:text-base font-bold tracking-widest">
            TỔNG KẾT CỬA ẢI {levelId} / 2
          </p>
          <h1 className="font-display font-black text-3xl md:text-5xl text-amber-200 text-shadow-hero mt-1">
            {cfg.title}
          </h1>
        </header>

        {/* Winner Spotlight + Sư Cụ commentary */}
        <section className="rounded-2xl border-2 border-amber-300/80 bg-[#1B1410]/90 p-5 flex flex-col md:flex-row items-center gap-5 shadow-[0_12px_36px_rgba(245,158,11,0.22)]">
          <img
            src={ASSETS.grandTrophy}
            alt="Cúp vô địch cửa ải"
            className="w-24 h-24 md:w-28 md:h-28 rounded-2xl object-cover border-2 border-amber-300 shrink-0"
            referrerPolicy="no-referrer"
          />
          <div className="flex-1 text-center md:text-left">
            <div className="text-amber-300 text-sm font-bold flex items-center justify-center md:justify-start gap-2">
              <CrownIcon size={20} />
              ĐỘI CHIẾN THẮNG {cfg.shortName.toUpperCase()}
            </div>
            <h2 className="font-display font-black text-2xl md:text-4xl text-white mt-1">
              {state.teams
                .filter((t) => winnerSet.has(t.id))
                .map((t) => t.name)
                .join(' & ')}
            </h2>
            <p className="mt-2 text-amber-100/95 text-base md:text-lg italic">
              Sư Cụ: “{monkComment}”
            </p>
          </div>
        </section>

        {/* Scores Breakdown Table */}
        <section className="rounded-2xl border border-amber-300/35 bg-[#101530]/92 overflow-hidden">
          <div className="px-5 py-3 border-b border-white/10 font-bold text-amber-300 text-lg">
            Bảng điểm chi tiết
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-300">
                  <th className="py-3 px-4">Đội thi</th>
                  <th className="py-3 px-3 text-right">Điểm ải {levelId}</th>
                  <th className="py-3 px-3 text-right">Thưởng NSHV</th>
                  <th className="py-3 px-3 text-right">Điểm trừ</th>
                  <th className="py-3 px-4 text-right">Tổng tích lũy</th>
                </tr>
              </thead>
              <tbody>
                {sortedByLevel.map((team) => {
                  const isWin = winnerSet.has(team.id);
                  return (
                    <tr
                      key={team.id}
                      className={`border-b border-white/5 ${isWin ? 'bg-amber-400/12' : ''}`}
                    >
                      <td className="py-3 px-4 flex items-center gap-3 font-bold text-white">
                        <TeamAvatar avatarId={team.avatarId} size={36} />
                        <span>{team.name}</span>
                        {isWin && <CrownIcon size={18} />}
                      </td>
                      <td className="py-3 px-3 text-right font-black text-amber-200 tabular-nums text-lg">
                        {team.levelScores[levelId]} đ
                      </td>
                      <td className="py-3 px-3 text-right text-emerald-300 font-bold tabular-nums">
                        +{team.levelBonus[levelId]}
                      </td>
                      <td className="py-3 px-3 text-right text-rose-300 font-bold tabular-nums">
                        {team.levelPenalty[levelId]}
                      </td>
                      <td className="py-3 px-4 text-right font-black text-white tabular-nums text-lg">
                        {team.totalScore} đ
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Audience Predictions */}
        <section className="rounded-2xl border border-amber-300/35 bg-[#101530]/92 p-4">
          <h3 className="font-bold text-amber-300 text-lg mb-3">
            Kết quả dự đoán của Quân sư Thiên Đình
          </h3>
          {state.audience.length === 0 ? (
            <p className="text-slate-300 text-sm">Không có khán giả tham gia dự đoán ở lượt này.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {state.audience.map((m) => {
                const picked = state.teams.find((t) => t.id === m.votes[levelId])?.name ?? 'Chưa chọn';
                const right = Boolean(m.correctByLevel[levelId]);
                return (
                  <div
                    key={m.id}
                    className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                      right
                        ? 'border-emerald-400/55 bg-emerald-950/40'
                        : 'border-white/15 bg-white/5'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">{m.name}</div>
                      <div className="text-xs text-slate-300 truncate">Chọn: {picked}</div>
                    </div>
                    <div className="flex items-center gap-1.5 font-bold text-sm tabular-nums shrink-0">
                      {right ? (
                        <span className="text-emerald-300 flex items-center gap-1">
                          <CheckCircle2 size={16} /> +1 ({m.score}/2)
                        </span>
                      ) : (
                        <span className="text-slate-300 flex items-center gap-1">
                          <XCircle size={16} /> 0 ({m.score}/2)
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <div className="mt-auto pt-2 flex justify-end">
          <button
            type="button"
            onClick={onContinue}
            className="px-8 py-3.5 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-[#3B0A0A] font-black text-lg hover:brightness-105 cursor-pointer flex items-center gap-2 whitespace-nowrap"
          >
            {levelId === 1 ? 'Tiếp tục sang Level 2 – Bạch Cốt Động' : 'Vinh danh Quân Sư Tiên Tri & Chung cuộc'}
            <ArrowRight size={20} />
          </button>
        </div>
      </main>
    </div>
  );
}

interface FinalAwardsProps {
  state: GameStateSnapshot;
  onReplay: () => void;
  onBackToMap: () => void;
}

export function FinalAwardsScreen({ state, onReplay, onBackToMap }: FinalAwardsProps) {
  const [giftsOpened, setGiftsOpened] = useState(false);
  const [confirmReplay, setConfirmReplay] = useState(false);

  const prophets = getProphetWinners(state.audience);
  const champIds = getOverallChampionTeamIds(state.teams);
  const champNames = state.teams
    .filter((t) => champIds.includes(t.id))
    .map((t) => t.name)
    .join(' & ');
  const sortedFinal = [...state.teams].sort((a, b) => b.totalScore - a.totalScore);

  const handleExport = () => {
    const content = exportGameSummaryText(state);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ket-qua-dai-hoi-thinh-kinh.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0B1026] flex flex-col">
      <ConfettiLayer active />
      <img
        src={ASSETS.openingSky}
        alt="Lễ vinh danh Đại Hội Thỉnh Kinh"
        className="absolute inset-0 w-full h-full object-cover opacity-35"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#070B1F]/86 via-[#120D28]/88 to-[#070B1F]/96" />

      <main className="relative z-30 flex-1 overflow-y-auto scroll-thin px-6 py-5 max-w-6xl w-full mx-auto flex flex-col gap-5">
        <header className="text-center">
          <p className="text-amber-300 font-bold tracking-widest text-sm">
            ĐẠI HỘI THỈNH KINH · LỄ TRAO CHÂN KINH
          </p>
          <h1 className="font-display font-black text-3xl md:text-5xl text-amber-200 text-shadow-hero mt-1">
            AI LÀ QUÂN SƯ TIÊN TRI?
          </h1>
        </header>

        {/* Prophet Winners Gift Box Section */}
        <section className="rounded-2xl border-2 border-amber-300/85 bg-[#1B1412]/92 p-6 text-center shadow-[0_14px_40px_rgba(245,158,11,0.25)]">
          {prophets.length === 0 ? (
            <div className="py-4">
              <Gift size={48} className="mx-auto text-amber-300/70 mb-3" />
              <p className="text-xl md:text-2xl font-black text-amber-200">
                “Thiên cơ bất khả lộ! Hôm nay chưa có vị quân sư nào đoán trúng cả hai cửa ải!”
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <button
                type="button"
                onClick={() => setGiftsOpened(true)}
                className="px-7 py-3 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-[#3B0A0A] font-black text-lg flex items-center gap-2 cursor-pointer hover:scale-105 transition-transform"
              >
                <Gift size={22} />
                {giftsOpened ? 'Đã mở hộp quà Tiên Tri!' : 'Mở hộp quà trao thưởng (2/2 điểm)'}
              </button>

              <div className="flex flex-wrap items-center justify-center gap-3 w-full max-w-4xl">
                {prophets.map((p) => (
                  <div
                    key={p.id}
                    className={`rounded-xl border-2 px-6 py-3 flex items-center justify-center gap-2 font-black text-lg min-w-[200px] ${
                      giftsOpened
                        ? 'border-amber-200 bg-amber-400/25 text-amber-100 animate-zoom-enter'
                        : 'border-amber-300/45 bg-white/5 text-amber-200'
                    }`}
                  >
                    <Trophy size={20} className="text-amber-300" />
                    <span>{p.name}</span>
                    <span className="text-sm font-bold text-emerald-300 tabular-nums">(2/2)</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Grand Champion Team Podium */}
        <section className="rounded-2xl border border-amber-300/45 bg-[#101530]/92 p-5 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-5 items-center">
          <img
            src={ASSETS.grandTrophy}
            alt="Cúp vô địch chung cuộc"
            className="w-44 h-44 mx-auto rounded-2xl object-cover border-2 border-amber-300"
            referrerPolicy="no-referrer"
          />
          <div>
            <p className="text-amber-300 text-sm font-bold flex items-center gap-2">
              <CrownIcon size={20} /> QUÁN QUÂN CHUNG CUỘC
            </p>
            <h2 className="font-display font-black text-3xl md:text-4xl text-white mt-1">
              {champNames}
            </h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {sortedFinal.map((t, idx) => (
                <div
                  key={t.id}
                  className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                    champIds.includes(t.id)
                      ? 'border-amber-300/80 bg-amber-400/15'
                      : 'border-white/15 bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-black text-amber-300 tabular-nums w-5">#{idx + 1}</span>
                    <TeamAvatar avatarId={t.avatarId} size={32} />
                    <span className="font-bold text-white truncate">{t.name}</span>
                  </div>
                  <span className="font-black text-amber-200 tabular-nums text-lg">
                    {t.totalScore} đ
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Actions: Replay / Export / Back to Map */}
        <footer className="mt-auto pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleExport}
              className="px-4 py-2.5 rounded-xl border border-amber-300/45 bg-[#0B1026]/85 text-amber-100 font-semibold text-sm hover:bg-amber-400/20 cursor-pointer flex items-center gap-2"
            >
              <Download size={16} />
              Xuất kết quả (.txt)
            </button>
            <button
              type="button"
              onClick={onBackToMap}
              className="px-4 py-2.5 rounded-xl border border-white/25 text-slate-200 font-semibold text-sm hover:bg-white/10 cursor-pointer"
            >
              Về Bản đồ
            </button>
          </div>

          {!confirmReplay ? (
            <button
              type="button"
              onClick={() => setConfirmReplay(true)}
              className="px-7 py-3 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-[#3B0A0A] font-black text-lg hover:brightness-105 cursor-pointer flex items-center gap-2"
            >
              <RotateCcw size={20} />
              Chơi lại từ đầu
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-sm text-amber-200 font-semibold">Xác nhận đặt lại điểm?</span>
              <button
                type="button"
                onClick={() => {
                  setConfirmReplay(false);
                  onReplay();
                }}
                className="px-4 py-2.5 rounded-xl bg-rose-500 text-white font-bold text-sm cursor-pointer"
              >
                Đồng ý chơi lại
              </button>
              <button
                type="button"
                onClick={() => setConfirmReplay(false)}
                className="px-3 py-2.5 rounded-xl border border-white/25 text-slate-200 text-sm cursor-pointer"
              >
                Hủy
              </button>
            </div>
          )}
        </footer>
      </main>
    </div>
  );
}
