import { CustomImages } from '../game/types';

interface Props {
  questionId: number;
  diagramType: 'ursa_major' | 'ursa_minor' | 'both';
  customImages: CustomImages;
  compact?: boolean;
}

function getUploadedSrc(questionId: number, customImages: CustomImages): string | null {
  if (questionId === 6 && customImages.q6) return customImages.q6;
  if (questionId === 7 && customImages.q7) return customImages.q7;
  if (questionId === 10 && customImages.q10) return customImages.q10;
  if (customImages.shared) return customImages.shared;
  return null;
}

function UrsaMajorSvg() {
  // Textbook layout: Bowl (Alpha, Beta, Gamma, Delta) + Tail extending to Epsilon, Zeta, Eta
  const pts = [
    { name: 'Beta', x: 105, y: 122, lx: 82, ly: 142 },
    { name: 'Alpha', x: 112, y: 58, lx: 92, ly: 42 },
    { name: 'Delta', x: 192, y: 74, lx: 182, ly: 54 },
    { name: 'Gamma', x: 186, y: 132, lx: 170, ly: 155 },
    { name: 'Epsilon', x: 248, y: 66, lx: 235, ly: 45 },
    { name: 'Zeta', x: 306, y: 56, lx: 294, ly: 36 },
    { name: 'Eta', x: 362, y: 92, lx: 356, ly: 72 },
  ];
  const lines = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [2, 4],
    [4, 5],
    [5, 6],
  ];
  return (
    <svg viewBox="0 0 420 185" className="w-full h-full" role="img" aria-label="Sơ đồ chòm sao Gấu Lớn">
      <rect width="420" height="185" rx="14" fill="#0B132B" />
      {/* Subtle star field */}
      {[
        [34, 28], [62, 160], [148, 26], [260, 150], [385, 32], [322, 144], [52, 85], [220, 165],
      ].map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="1.4" fill="rgba(226,232,240,0.45)" />
      ))}
      <text x="20" y="24" fill="#FDE68A" fontSize="14" fontWeight="700">
        Chòm sao Gấu Lớn
      </text>
      {lines.map(([a, b], idx) => (
        <line
          key={idx}
          x1={pts[a].x}
          y1={pts[a].y}
          x2={pts[b].x}
          y2={pts[b].y}
          stroke="#93C5FD"
          strokeWidth="2.4"
          strokeOpacity="0.85"
        />
      ))}
      {pts.map((p) => (
        <g key={p.name}>
          <circle cx={p.x} cy={p.y} r="9" fill="rgba(251,191,36,0.2)" />
          <circle cx={p.x} cy={p.y} r="4.8" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
          <text
            x={p.lx}
            y={p.ly}
            fill="#F8FAFC"
            fontSize="13"
            fontWeight="700"
          >
            {p.name}
          </text>
        </g>
      ))}
    </svg>
  );
}

function UrsaMinorSvg() {
  // Little Dipper: Tail end is Alpha (Sao Bắc Cực)
  const pts = [
    { name: 'Alpha (Bắc Cực)', x: 64, y: 118, lx: 22, ly: 146, highlight: true },
    { name: 'Delta', x: 132, y: 98, lx: 116, ly: 82 },
    { name: 'Epsilon', x: 192, y: 88, lx: 174, ly: 70 },
    { name: 'Zeta', x: 250, y: 74, lx: 240, ly: 56 },
    { name: 'Eta', x: 298, y: 92, lx: 290, ly: 74 },
    { name: 'Beta', x: 356, y: 108, lx: 342, ly: 90 },
    { name: 'Gamma', x: 312, y: 144, lx: 294, ly: 165 },
  ];
  const lines = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 6],
    [6, 3],
  ];
  return (
    <svg viewBox="0 0 420 185" className="w-full h-full" role="img" aria-label="Sơ đồ chòm sao Gấu Bé">
      <rect width="420" height="185" rx="14" fill="#101534" />
      {[
        [40, 38], [92, 160], [160, 28], [220, 152], [385, 36], [388, 158], [28, 72],
      ].map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="1.4" fill="rgba(226,232,240,0.45)" />
      ))}
      <text x="20" y="24" fill="#C4B5FD" fontSize="14" fontWeight="700">
        Chòm sao Gấu Bé
      </text>
      {lines.map(([a, b], idx) => (
        <line
          key={idx}
          x1={pts[a].x}
          y1={pts[a].y}
          x2={pts[b].x}
          y2={pts[b].y}
          stroke="#C4B5FD"
          strokeWidth="2.4"
          strokeOpacity="0.88"
        />
      ))}
      {pts.map((p) => (
        <g key={p.name}>
          <circle
            cx={p.x}
            cy={p.y}
            r={p.highlight ? '12' : '8'}
            fill={p.highlight ? 'rgba(251,191,36,0.32)' : 'rgba(167,139,250,0.2)'}
          />
          <circle
            cx={p.x}
            cy={p.y}
            r={p.highlight ? '5.6' : '4.4'}
            fill={p.highlight ? '#FDE047' : '#F1F5F9'}
            stroke={p.highlight ? '#F59E0B' : '#A78BFA'}
            strokeWidth="1.6"
          />
          <text
            x={p.lx}
            y={p.ly}
            fill={p.highlight ? '#FDE68A' : '#F8FAFC'}
            fontSize="13"
            fontWeight="700"
          >
            {p.name}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function ConstellationDiagram({
  questionId,
  diagramType,
  customImages,
  compact = false,
}: Props) {
  const uploaded = getUploadedSrc(questionId, customImages);

  if (uploaded) {
    return (
      <div
        className={`relative rounded-xl border border-violet-300/40 bg-slate-950/90 overflow-hidden flex items-center justify-center ${
          compact ? 'h-36 md:h-40' : 'h-48 md:h-56'
        }`}
      >
        <img
          src={uploaded}
          alt={`Hình minh họa cho câu ${questionId}`}
          className="max-h-full max-w-full object-contain"
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 w-full">
      <div
        className={`grid gap-2.5 w-full ${
          diagramType === 'both' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {(diagramType === 'ursa_major' || diagramType === 'both') && (
          <div
            className={`rounded-xl border border-amber-300/45 overflow-hidden bg-[#0B132B] ${
              compact ? 'h-36 md:h-44 xl:h-48' : 'h-56 md:h-64'
            }`}
          >
            <UrsaMajorSvg />
          </div>
        )}
        {(diagramType === 'ursa_minor' || diagramType === 'both') && (
          <div
            className={`rounded-xl border border-violet-300/45 overflow-hidden bg-[#101534] ${
              compact ? 'h-36 md:h-44 xl:h-48' : 'h-56 md:h-64'
            }`}
          >
            <UrsaMinorSvg />
          </div>
        )}
      </div>
      <p className="text-xs text-amber-100/80 text-center leading-tight">
        Sơ đồ minh họa mặc định (có thể thay ảnh riêng trong Quản trị)
      </p>
    </div>
  );
}
