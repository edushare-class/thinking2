import { ChangeEvent, useState } from 'react';
import { X, Upload, Trash2, RotateCcw, Download } from 'lucide-react';
import { QUESTION_FONT_SIZES, QUESTIONS } from '../game/data';
import { exportGameSummaryText, validateTeamName } from '../game/rules';
import { CustomImages, GameStateSnapshot, OptionKey } from '../game/types';

interface AdminDrawerProps {
  open: boolean;
  state: GameStateSnapshot;
  onClose: () => void;
  onRenameTeam: (teamId: string, name: string) => void;
  onSetAnswer: (questionId: number, ans: OptionKey) => void;
  onSetExplanation: (questionId: number, text: string) => void;
  onSetCustomImage: (slot: keyof CustomImages, dataUrl: string | null) => void;
  onChangeFontSize: (size: number) => void;
  onResetGame: () => void;
}

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

export function AdminDrawer({
  open,
  state,
  onClose,
  onRenameTeam,
  onSetAnswer,
  onSetExplanation,
  onSetCustomImage,
  onChangeFontSize,
  onResetGame,
}: AdminDrawerProps) {
  const [tab, setTab] = useState<'teams' | 'answers' | 'images'>('teams');
  const [resetStep, setResetStep] = useState<0 | 1 | 2>(0);
  const [teamDrafts, setTeamDrafts] = useState<Record<string, string>>({});
  const [teamMsg, setTeamMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleFileUpload = (slot: keyof CustomImages, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSetCustomImage(slot, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveTeam = (teamId: string, fallback: string) => {
    const nextVal = teamDrafts[teamId] ?? fallback;
    const res = validateTeamName(nextVal, teamId, state.teams);
    if (!res.ok) {
      setTeamMsg(res.error);
      return;
    }
    onRenameTeam(teamId, res.normalized);
    setTeamMsg(`Đã cập nhật tên: ${res.normalized}`);
  };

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
    <div className="fixed inset-0 z-50 bg-black/75 flex justify-end" role="dialog" aria-modal="true" aria-label="Bảng quản trị trò chơi">
      <div className="w-full max-w-2xl h-full bg-[#0E132B] border-l border-amber-300/40 flex flex-col">
        <header className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div>
            <h2 className="font-display font-black text-xl text-amber-300">
              Quản trị trò chơi
            </h2>
            <p className="text-xs text-slate-300">
              Chỉ dành cho người quản trò – không hiển thị đáp án cho khán giả khi đang chơi
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng quản trị"
            className="h-9 w-9 rounded-lg border border-white/20 text-white flex items-center justify-center hover:bg-white/10 cursor-pointer"
          >
            <X size={18} />
          </button>
        </header>

        {/* Tabs */}
        <nav className="flex gap-1 px-5 py-2.5 border-b border-white/10 bg-slate-950/50">
          {[
            { id: 'teams', label: 'Đội & Cỡ chữ' },
            { id: 'answers', label: 'Đáp án (10 câu)' },
            { id: 'images', label: 'Hình minh họa (C6, 7, 10)' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as 'teams' | 'answers' | 'images')}
              className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer whitespace-nowrap ${
                tab === t.id
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:bg-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="flex-1 overflow-y-auto scroll-thin p-5 space-y-5">
          {tab === 'teams' && (
            <>
              <section className="space-y-3">
                <h3 className="font-bold text-amber-200 text-base">Đổi tên 4 đội</h3>
                {teamMsg && <p className="text-sm text-amber-300">{teamMsg}</p>}
                {state.teams.map((team) => (
                  <div key={team.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={teamDrafts[team.id] ?? team.name}
                      onChange={(e) =>
                        setTeamDrafts((prev) => ({ ...prev, [team.id]: e.target.value }))
                      }
                      aria-label={`Tên đội ${team.name}`}
                      className="flex-1 rounded-lg bg-slate-950 border border-white/20 px-3 py-2 text-white text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveTeam(team.id, team.name)}
                      className="px-4 py-2 rounded-lg bg-amber-400 text-slate-950 font-bold text-sm cursor-pointer whitespace-nowrap"
                    >
                      Lưu
                    </button>
                  </div>
                ))}
              </section>

              <section className="pt-4 border-t border-white/10">
                <h3 className="font-bold text-amber-200 text-base mb-2">
                  Cỡ chữ câu hỏi (trình chiếu máy chiếu)
                </h3>
                <div className="flex gap-2">
                  {QUESTION_FONT_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => onChangeFontSize(sz)}
                      className={`px-5 py-2 rounded-lg font-bold text-sm tabular-nums cursor-pointer ${
                        state.questionFontSize === sz
                          ? 'bg-amber-400 text-slate-950'
                          : 'border border-white/20 text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {sz}px
                    </button>
                  ))}
                </div>
              </section>

              <section className="pt-4 border-t border-white/10 space-y-3">
                <h3 className="font-bold text-amber-200 text-base">Xuất kết quả & Bắt đầu lại</h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="px-4 py-2 rounded-lg border border-amber-300/45 text-amber-100 text-sm font-semibold flex items-center gap-2 hover:bg-amber-400/15 cursor-pointer"
                  >
                    <Download size={16} /> Xuất báo cáo (.txt)
                  </button>

                  {resetStep === 0 && (
                    <button
                      type="button"
                      onClick={() => setResetStep(1)}
                      className="px-4 py-2 rounded-lg border border-rose-400/50 text-rose-200 text-sm font-semibold flex items-center gap-2 hover:bg-rose-500/15 cursor-pointer"
                    >
                      <RotateCcw size={16} /> Bắt đầu lại trò chơi
                    </button>
                  )}
                </div>

                {resetStep === 1 && (
                  <div className="rounded-xl border border-rose-400/60 bg-rose-950/50 p-3 space-y-2">
                    <p className="text-sm text-rose-100 font-semibold">
                      Xác nhận lần 1: Bạn chắc chắn muốn xóa toàn bộ điểm và tiến trình hiện tại?
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setResetStep(2)}
                        className="px-3 py-1.5 rounded-lg bg-rose-500 text-white text-sm font-bold cursor-pointer"
                      >
                        Tiếp tục xác nhận
                      </button>
                      <button
                        type="button"
                        onClick={() => setResetStep(0)}
                        className="px-3 py-1.5 rounded-lg border border-white/25 text-slate-200 text-sm cursor-pointer"
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                )}

                {resetStep === 2 && (
                  <div className="rounded-xl border border-rose-400 bg-rose-950/80 p-3 space-y-2">
                    <p className="text-sm text-rose-100 font-bold">
                      Xác nhận lần 2 (Cuối cùng): Đặt lại trò chơi về đầu ngay bây giờ?
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setResetStep(0);
                          onResetGame();
                          onClose();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-sm font-bold cursor-pointer"
                      >
                        Xóa & Chơi lại
                      </button>
                      <button
                        type="button"
                        onClick={() => setResetStep(0)}
                        className="px-3 py-1.5 rounded-lg border border-white/25 text-slate-200 text-sm cursor-pointer"
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </>
          )}

          {tab === 'answers' && (
            <div className="space-y-4">
              {QUESTIONS.map((q) => {
                const cur = state.answerConfig[q.id];
                return (
                  <article
                    key={q.id}
                    className="rounded-xl border border-white/15 bg-white/5 p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-bold text-amber-200">
                        L{q.levelId} · Câu {q.id}: <span className="text-white font-medium">{q.text}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-300">Đáp án đúng:</span>
                      {OPTION_KEYS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => onSetAnswer(q.id, opt)}
                          className={`h-8 w-10 rounded-md font-bold text-sm cursor-pointer ${
                            cur === opt
                              ? 'bg-emerald-400 text-slate-950'
                              : 'border border-white/20 text-slate-200 hover:bg-white/10'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={state.explanationConfig[q.id] ?? ''}
                      onChange={(e) => onSetExplanation(q.id, e.target.value)}
                      placeholder="Giải thích ngắn sau khi công bố đáp án..."
                      className="w-full rounded-lg bg-slate-950 border border-white/15 px-3 py-1.5 text-xs text-slate-100"
                    />
                  </article>
                );
              })}
            </div>
          )}

          {tab === 'images' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-300">
                Mặc định ứng dụng hiển thị sơ đồ SVG chòm sao chuẩn (chỉ dùng chữ Latin: Alpha, Beta, Gamma, Delta, Epsilon, Zeta, Eta). Bạn có thể tải ảnh JPG/PNG riêng từ sách giáo khoa để thay thế:
              </p>
              {(
                [
                  { slot: 'shared', label: 'Hình chung (dùng cho Câu 6, 7, 10 nếu không có ảnh riêng)' },
                  { slot: 'q6', label: 'Hình riêng cho Câu 6 (Chòm sao Gấu Lớn)' },
                  { slot: 'q7', label: 'Hình riêng cho Câu 7 (Chòm sao Gấu Bé)' },
                  { slot: 'q10', label: 'Hình riêng cho Câu 10 (Cả hai chòm sao)' },
                ] as { slot: keyof CustomImages; label: string }[]
              ).map(({ slot, label }) => {
                const src = state.customImages[slot];
                return (
                  <div key={slot} className="rounded-xl border border-white/15 bg-white/5 p-3.5 space-y-2.5">
                    <div className="text-sm font-bold text-amber-200">{label}</div>
                    {src && (
                      <div className="relative h-32 rounded-lg overflow-hidden bg-slate-950 flex items-center justify-center border border-white/10">
                        <img src={src} alt={label} className="max-h-full max-w-full object-contain" />
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <label className="px-3.5 py-2 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer">
                        <Upload size={14} />
                        {src ? 'Thay ảnh' : 'Tải ảnh lên'}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => handleFileUpload(slot, e)}
                          className="sr-only"
                        />
                      </label>
                      {src && (
                        <button
                          type="button"
                          onClick={() => onSetCustomImage(slot, null)}
                          className="px-3 py-2 rounded-lg border border-rose-400/50 text-rose-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 size={14} /> Xóa ảnh
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
