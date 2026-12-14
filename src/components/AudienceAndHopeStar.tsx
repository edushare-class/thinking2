import { useState } from 'react';
import { Trash2, UserPlus, Eye, EyeOff, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { LEVEL_CONFIGS, MAX_AUDIENCE } from '../game/data';
import { validateAudienceName } from '../game/rules';
import { ASSETS, GameStateSnapshot, LevelId } from '../game/types';
import { HopeStarIcon, TeamAvatar } from './TeamAvatars';

interface AudienceSetupProps {
  state: GameStateSnapshot;
  onAddAudience: (name: string) => void;
  onRemoveAudience: (id: string) => void;
  onVoteAudience: (audienceId: string, levelId: LevelId, teamId: string) => void;
  onBack: () => void;
  onProceed: () => void;
}

export function AudienceSetupScreen({
  state,
  onAddAudience,
  onRemoveAudience,
  onVoteAudience,
  onBack,
  onProceed,
}: AudienceSetupProps) {
  const [nameInput, setNameInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const levelId = state.activeLevel;
  const isLevel2 = levelId === 2;

  const handleAdd = () => {
    const res = validateAudienceName(nameInput, state.audience);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onAddAudience(res.normalized);
    setNameInput('');
    setError(null);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0B1026] flex flex-col">
      <img
        src={isLevel2 ? ASSETS.bachCotDong : ASSETS.hoaQuaSon}
        alt="Bối cảnh Quân sư Thiên Đình"
        className="absolute inset-0 w-full h-full object-cover opacity-35"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#070B1F]/88 via-[#0B1026]/82 to-[#070B1F]/95" />

      <header className="relative z-10 flex items-center justify-between gap-4 px-6 py-4 border-b border-amber-300/25">
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 rounded-lg border border-white/20 text-amber-100 text-sm font-semibold hover:bg-white/10 cursor-pointer flex items-center gap-2 whitespace-nowrap"
        >
          <ArrowLeft size={16} />
          Quay lại
        </button>
        <div className="text-center min-w-0">
          <h1 className="font-display font-black text-xl md:text-3xl text-amber-300 truncate">
            QUÂN SƯ THIÊN ĐÌNH – DỰ ĐOÁN CAO THỦ
          </h1>
          <p className="text-xs md:text-sm text-amber-100/80">
            Dự đoán đội chiến thắng {LEVEL_CONFIGS[levelId].shortName} (tối đa {MAX_AUDIENCE} khán giả)
          </p>
        </div>
        <span className="text-sm font-bold text-amber-200 tabular-nums whitespace-nowrap">
          {state.audience.length}/{MAX_AUDIENCE} người
        </span>
      </header>

      <main className="relative z-10 flex-1 overflow-y-auto scroll-thin px-6 py-5 max-w-6xl w-full mx-auto flex flex-col gap-5">
        {/* Add audience member (allowed in L1 or if <6) */}
        <section className="rounded-2xl border border-amber-300/35 bg-[#111633]/90 p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1 min-w-0">
            <label htmlFor="audience-name-input" className="sr-only">
              Tên khán giả
            </label>
            <input
              id="audience-name-input"
              type="text"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                setError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAdd();
              }}
              placeholder={
                state.audience.length >= MAX_AUDIENCE
                  ? 'Đã đủ 6 khán giả tham gia dự đoán'
                  : 'Nhập tên khán giả dự đoán (ví dụ: Minh, Lan, An)...'
              }
              disabled={state.audience.length >= MAX_AUDIENCE}
              className="w-full rounded-xl bg-slate-950/90 border border-amber-300/45 px-4 py-3 text-white text-base placeholder:text-slate-400 focus:outline-none focus:border-amber-300"
            />
            {error && <p className="mt-1.5 text-sm font-semibold text-rose-300">{error}</p>}
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={state.audience.length >= MAX_AUDIENCE}
            className={`px-6 py-3 rounded-xl font-bold text-base flex items-center justify-center gap-2 whitespace-nowrap ${
              state.audience.length >= MAX_AUDIENCE
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                : 'bg-amber-400 text-slate-950 hover:bg-amber-300 cursor-pointer'
            }`}
          >
            <UserPlus size={18} />
            Thêm khán giả
          </button>
        </section>

        {/* Audience list and voting */}
        {state.audience.length === 0 ? (
          <div className="flex-1 min-h-[200px] rounded-2xl border border-dashed border-amber-300/35 bg-white/5 flex flex-col items-center justify-center text-center p-8">
            <p className="text-xl font-bold text-amber-200">
              Chưa có Quân sư nào đăng ký
            </p>
            <p className="mt-2 text-slate-300 max-w-md">
              Thêm tối đa 6 khán giả để dự đoán đội thắng ở cả 2 cửa ải. Người đoán trúng cả 2/2 sẽ nhận danh hiệu Quân sư tiên tri! (Có thể bỏ qua nếu chơi không cần khán giả.)
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.audience.map((member) => {
              const selectedTeamId = member.votes[levelId] ?? '';
              const locked = Boolean(member.voteLocked[levelId]);
              const prevTeam = state.teams.find((t) => t.id === member.votes[1])?.name;
              return (
                <article
                  key={member.id}
                  className="rounded-2xl border border-amber-300/35 bg-[#111633]/92 p-4 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-black text-amber-100">{member.name}</h2>
                      <p className="text-xs text-amber-200/80 tabular-nums mt-0.5">
                        Điểm hiện tại: {member.score}/2 đ
                        {isLevel2 && prevTeam ? ` · Ải 1: ${prevTeam}` : ''}
                      </p>
                    </div>
                    {!isLevel2 && (
                      <button
                        type="button"
                        onClick={() => onRemoveAudience(member.id)}
                        aria-label={`Xóa khán giả ${member.name}`}
                        className="p-2 rounded-lg text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {state.teams.map((team) => {
                      const active = selectedTeamId === team.id;
                      return (
                        <button
                          key={team.id}
                          type="button"
                          disabled={locked}
                          onClick={() => onVoteAudience(member.id, levelId, team.id)}
                          className={`px-2.5 py-2 rounded-xl text-sm font-bold border transition-colors text-left truncate cursor-pointer ${
                            active
                              ? 'border-amber-300 bg-amber-400/25 text-amber-100'
                              : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                          } ${locked ? 'cursor-not-allowed opacity-75' : ''}`}
                        >
                          {team.name}
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-xs text-slate-300">
                    {selectedTeamId
                      ? `Đã chọn: ${state.teams.find((t) => t.id === selectedTeamId)?.name ?? ''}`
                      : 'Chưa chọn đội dự đoán'}
                  </p>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-auto pt-3 flex items-center justify-end gap-4 border-t border-white/10">
          <button
            type="button"
            onClick={onProceed}
            className="px-8 py-3.5 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-[#3B0A0A] font-black text-lg hover:brightness-105 cursor-pointer flex items-center gap-2 whitespace-nowrap"
          >
            Khóa bình chọn & Chọn Ngôi Sao Hy Vọng
            <ArrowRight size={20} />
          </button>
        </div>
      </main>
    </div>
  );
}

interface HopeStarSetupProps {
  state: GameStateSnapshot;
  onToggleStar: (levelId: LevelId, teamId: string, questionOrder: number | null) => void;
  onConfirmTeamStar: (levelId: LevelId, teamId: string) => void;
  onLockAllAndStart: (levelId: LevelId) => void;
  onBack: () => void;
}

export function HopeStarSetupScreen({
  state,
  onToggleStar,
  onConfirmTeamStar,
  onLockAllAndStart,
  onBack,
}: HopeStarSetupProps) {
  const levelId = state.activeLevel;
  const cfg = state.hopeStars[levelId];
  const [hideChoices, setHideChoices] = useState(true);
  const [peekingTeamId, setPeekingTeamId] = useState<string | null>(null);

  const allConfirmed = state.teams.every((t) => cfg.confirmedByTeam[t.id]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0B1026] flex flex-col">
      <img
        src={levelId === 2 ? ASSETS.bachCotDong : ASSETS.hoaQuaSon}
        alt="Đặt cược Ngôi Sao Hy Vọng"
        className="absolute inset-0 w-full h-full object-cover opacity-35"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#070B1F]/90 via-[#0E1129]/84 to-[#070B1F]/95" />

      <header className="relative z-10 flex items-center justify-between gap-4 px-6 py-4 border-b border-amber-300/25">
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 rounded-lg border border-white/20 text-amber-100 text-sm font-semibold hover:bg-white/10 cursor-pointer flex items-center gap-2 whitespace-nowrap"
        >
          <ArrowLeft size={16} />
          Quay lại
        </button>

        <div className="text-center min-w-0">
          <h1 className="font-display font-black text-xl md:text-3xl text-amber-300 flex items-center justify-center gap-2">
            <HopeStarIcon size={28} />
            ĐẶT CƯỢC NGÔI SAO HY VỌNG
          </h1>
          <p className="text-xs md:text-sm text-amber-100/85">
            {LEVEL_CONFIGS[levelId].title} · Chọn tùy ý số câu (0–5 câu) · Đúng: +5 đ · Sai: -5 đ · Không trả lời: 0 đ
          </p>
        </div>

        <button
          type="button"
          onClick={() => setHideChoices((prev) => !prev)}
          className="px-3.5 py-2 rounded-lg border border-amber-300/40 bg-[#0B1026]/80 text-amber-100 text-sm font-semibold flex items-center gap-2 hover:bg-amber-400/20 cursor-pointer whitespace-nowrap"
        >
          {hideChoices ? <Eye size={16} /> : <EyeOff size={16} />}
          {hideChoices ? 'Hiện bí mật' : 'Ẩn bí mật'}
        </button>
      </header>

      <main className="relative z-10 flex-1 overflow-y-auto scroll-thin px-6 py-5 max-w-7xl w-full mx-auto flex flex-col gap-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.teams.map((team) => {
            const chosenList = Array.isArray(cfg.selections[team.id]) ? cfg.selections[team.id] : [];
            const confirmed = Boolean(cfg.confirmedByTeam[team.id]);
            const showValue = !hideChoices || peekingTeamId === team.id || !confirmed;

            return (
              <article
                key={team.id}
                className={`rounded-2xl border-2 p-5 flex flex-col gap-4 transition-colors ${
                  confirmed
                    ? 'border-amber-300/85 bg-[#1B1726]/92 shadow-[0_0_28px_rgba(245,158,11,0.18)]'
                    : 'border-white/20 bg-[#101530]/90'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <TeamAvatar avatarId={team.avatarId} size={48} />
                    <div className="min-w-0">
                      <h2 className="font-display font-black text-xl text-white truncate">
                        {team.name}
                      </h2>
                      <p className="text-xs text-amber-200/85 tabular-nums">
                        Điểm tích lũy: {team.totalScore} đ
                      </p>
                    </div>
                  </div>

                  {confirmed ? (
                    <span className="flex items-center gap-1.5 text-sm font-bold text-amber-300 whitespace-nowrap">
                      <CheckCircle2 size={18} />
                      Đã khóa
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-slate-300 whitespace-nowrap">
                      Chọn 0–5 câu
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  <button
                    type="button"
                    disabled={cfg.locked}
                    onClick={() => onToggleStar(levelId, team.id, null)}
                    className={`py-2.5 px-2 rounded-xl text-sm font-bold border cursor-pointer transition-colors ${
                      chosenList.length === 0 && showValue
                        ? 'border-amber-300 bg-amber-400/20 text-amber-100'
                        : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    Không
                  </button>
                  {[1, 2, 3, 4, 5].map((num) => {
                    const active = chosenList.includes(num);
                    return (
                      <button
                        key={num}
                        type="button"
                        disabled={cfg.locked}
                        aria-pressed={active}
                        onClick={() => onToggleStar(levelId, team.id, num)}
                        className={`py-2.5 px-2 rounded-xl text-sm font-black border cursor-pointer transition-transform active:scale-95 tabular-nums ${
                          active && showValue
                            ? 'border-amber-200 bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950'
                            : 'border-white/15 bg-white/5 text-slate-100 hover:bg-amber-400/15'
                        }`}
                      >
                        Câu {num}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10">
                  <div className="text-sm text-amber-100/90 flex items-center gap-2 min-w-0">
                    <HopeStarIcon size={18} active={chosenList.length > 0} />
                    <span className="truncate">
                      {confirmed && hideChoices && peekingTeamId !== team.id
                        ? 'Đã khóa bí mật'
                        : chosenList.length === 0
                          ? 'Không dùng Ngôi Sao Hy Vọng'
                          : `Đặt tại: Câu ${chosenList.join(', ')} (${chosenList.length} câu)`}
                    </span>
                    {confirmed && hideChoices && (
                      <button
                        type="button"
                        onClick={() =>
                          setPeekingTeamId((cur) => (cur === team.id ? null : team.id))
                        }
                        className="text-xs underline text-amber-300 cursor-pointer ml-1 shrink-0"
                      >
                        {peekingTeamId === team.id ? 'Ẩn' : 'Xem'}
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={cfg.locked}
                    onClick={() => onConfirmTeamStar(levelId, team.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer shrink-0 ${
                      confirmed
                        ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-300/50'
                        : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                    }`}
                  >
                    {confirmed ? 'Đã khóa Ngôi Sao Hy Vọng' : 'Khóa lựa chọn'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-auto pt-3 flex flex-wrap items-center justify-between gap-4 border-t border-white/10">
          <p className="text-sm text-amber-100/80">
            {allConfirmed
              ? 'Tất cả 4 đội đã xác nhận xong! Sẵn sàng bước vào cửa ải.'
              : 'Mỗi đội bấm chọn bao nhiêu câu tùy thích (hoặc Không) rồi bấm "Khóa lựa chọn".'}
          </p>
          <button
            type="button"
            disabled={!allConfirmed}
            onClick={() => onLockAllAndStart(levelId)}
            className={`px-8 py-3.5 rounded-xl font-black text-lg flex items-center gap-2 whitespace-nowrap ${
              allConfirmed
                ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#3B0A0A] hover:brightness-105 cursor-pointer shadow-[0_8px_28px_rgba(245,158,11,0.4)]'
                : 'bg-slate-700 text-slate-400 cursor-not-allowed'
            }`}
          >
            Xác nhận & Bắt đầu {LEVEL_CONFIGS[levelId].shortName}
            <ArrowRight size={20} />
          </button>
        </div>
      </main>
    </div>
  );
}
