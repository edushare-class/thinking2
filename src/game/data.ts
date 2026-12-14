import { GameStateSnapshot, LevelConfig, LevelId, OptionKey, QuestionItem, Team } from './types';

export const STORAGE_KEY = 'dai_hoi_thinh_kinh_state_v2';
export const MAX_AUDIENCE = 6;
export const QUESTION_FONT_SIZES = [42, 52, 63] as const;
export const DEFAULT_QUESTION_FONT_SIZE = 63;

export const OPENING_MONK_LINES: string[] = [
  'Nam mô... A di đà phật! Ủa? Các thí chủ đã đến đông đủ hết rồi sao? Bần tăng cứ tưởng hôm nay chỉ có bốn thầy trò chúng ta thôi chứ!',
  'Chuyến đi thỉnh kinh lần này đường xa vạn dặm, yêu quái thì đông như kiến, mà kinh phí đoàn mình lại có hạn.',
  'Vì vậy, hôm nay bần tăng quyết định tổ chức một cuộc đại hội để tìm ra những cao thủ xứng đáng nhất mang chân kinh về!',
  'Các thí chủ đã sẵn sàng chưa? A di đà phật! Ai không vượt qua được cửa ải thì... ở lại gánh hành lý nhé!',
  'Đường thỉnh kinh hôm nay gồm hai cửa ải đầy thử thách: Hoa Quả Sơn và Bạch Cốt Động. Bắt đầu ngay thôi nào!',
];

export const LEVEL_CONFIGS: Record<LevelId, LevelConfig> = {
  1: {
    id: 1,
    title: 'LEVEL 1 – HOA QUẢ SƠN',
    shortName: 'Hoa Quả Sơn',
    subtitle: 'Khởi động – Ai nhanh hơn, ai thông minh hơn?',
    timeLimitSeconds: 12,
    monkIntroLines: [
      'A di đà phật! Cửa ải đầu tiên là Hoa Quả Sơn – quê hương của Đại Thánh nhà ta. Thời gian tự do, suy nghĩ thật kỹ rồi chốt đáp án nhanh nhé!',
    ],
  },
  2: {
    id: 2,
    title: 'LEVEL 2 – BẠCH CỐT ĐỘNG',
    shortName: 'Bạch Cốt Động',
    subtitle: 'Thử thách trí tuệ – Chậm một giây, mất cơ hội!',
    timeLimitSeconds: 20,
    monkIntroLines: [
      'Chúc mừng các thí chủ đã vượt qua Hoa Quả Sơn! Nhưng đừng vội mừng, phía trước còn có Bạch Cốt Động đang chờ. Lần này không chỉ cần nhanh, mà còn phải thật tinh mắt và hiểu biết. A di đà phật!',
    ],
  },
};

export const LEVEL_SUMMARY_COMMENTS: Record<string, string[]> = {
  solo: [
    'A di đà phật! {team} hôm nay quả nhiên không phụ danh tiếng cao thủ thỉnh kinh!',
    'Thiện tai thiện tai! {team} vừa tung một chiêu tuyệt kỹ khiến cả thiên đình phải ngỡ ngàng!',
    'Không thể tin được! {team} dẫn đầu cửa ải này nhẹ nhàng như ăn đào tiên vậy!',
  ],
  tie: [
    'Ái chà chà! {team} bất phân thắng bại! Đúng là kỳ phùng địch thủ, bần tăng đau đầu chọn người trao chân kinh rồi!',
    'Nam mô A di đà phật! {team} cùng nhau đứng đỉnh bảng, tình huynh đệ thắm thiết quá!',
  ],
  comeback: [
    'Không thể tin được! {team} vừa có một cú lật kèo ngoạn mục làm rung chuyển cả đại hội!',
  ],
};

export const DEFAULT_TEAMS: Team[] = [
  {
    id: 'team_1',
    name: 'Đội Tề Thiên',
    avatarId: 'te_thien',
    color: '#F59E0B',
    accentBg: 'rgba(180, 83, 9, 0.28)',
    totalScore: 0,
    levelScores: { 1: 0, 2: 0 },
    levelBonus: { 1: 0, 2: 0 },
    levelPenalty: { 1: 0, 2: 0 },
  },
  {
    id: 'team_2',
    name: 'Đội Thiên Bồng',
    avatarId: 'thien_bong',
    color: '#F43F5E',
    accentBg: 'rgba(190, 18, 60, 0.28)',
    totalScore: 0,
    levelScores: { 1: 0, 2: 0 },
    levelBonus: { 1: 0, 2: 0 },
    levelPenalty: { 1: 0, 2: 0 },
  },
  {
    id: 'team_3',
    name: 'Đội Quyển Liêm',
    avatarId: 'quyen_liem',
    color: '#38BDF8',
    accentBg: 'rgba(3, 105, 161, 0.28)',
    totalScore: 0,
    levelScores: { 1: 0, 2: 0 },
    levelBonus: { 1: 0, 2: 0 },
    levelPenalty: { 1: 0, 2: 0 },
  },
  {
    id: 'team_4',
    name: 'Đội Kim Thiền',
    avatarId: 'kim_thien',
    color: '#A78BFA',
    accentBg: 'rgba(109, 40, 217, 0.28)',
    totalScore: 0,
    levelScores: { 1: 0, 2: 0 },
    levelBonus: { 1: 0, 2: 0 },
    levelPenalty: { 1: 0, 2: 0 },
  },
];

export const QUESTIONS: QuestionItem[] = [
  // LEVEL 1 — MỨC ĐỘ DỄ (HOA QUẢ SƠN)
  {
    id: 1,
    levelId: 1,
    orderInLevel: 1,
    text: 'Chòm sao Gấu Lớn và chòm sao Gấu Bé đều nằm ở vùng bầu trời nào?',
    options: {
      A: 'Bầu trời phương Nam',
      B: 'Bầu trời phương Bắc',
      C: 'Bầu trời phương Đông',
      D: 'Bầu trời phương Tây',
    },
    defaultCorrectAnswer: 'B',
    defaultExplanation: 'Cả hai chòm sao Gấu Lớn và Gấu Bé đều nằm trên bầu trời phương Bắc.',
  },
  {
    id: 2,
    levelId: 1,
    orderInLevel: 2,
    text: 'Mỗi chòm sao Gấu Lớn và Gấu Bé được tạo thành từ bao nhiêu ngôi sao chính?',
    options: {
      A: '5 sao',
      B: '6 sao',
      C: '7 sao',
      D: '8 sao',
    },
    defaultCorrectAnswer: 'C',
    defaultExplanation: 'Mỗi chòm sao Gấu Lớn và Gấu Bé đều có 7 ngôi sao chính tạo thành hình cái gàu (hoặc cái muỗng).',
  },
  {
    id: 3,
    levelId: 1,
    orderInLevel: 3,
    text: 'Thời điểm dễ quan sát chòm sao Gấu Lớn nhất là khi nào?',
    options: {
      A: 'Mùa xuân, trước bình minh',
      B: 'Mùa xuân, sau hoàng hôn',
      C: 'Mùa đông, sau hoàng hôn',
      D: 'Mùa hạ, lúc nửa đêm',
    },
    defaultCorrectAnswer: 'B',
    defaultExplanation: 'Thời điểm thuận lợi nhất để quan sát chòm sao Gấu Lớn là vào mùa xuân, sau hoàng hôn.',
  },
  {
    id: 4,
    levelId: 1,
    orderInLevel: 4,
    text: 'Ngôi sao nào nằm ở cuối đuôi chòm sao Gấu Bé?',
    options: {
      A: 'Sao Thiên Lang',
      B: 'Sao Bắc Cực',
      C: 'Sao Kim',
      D: 'Sao Hỏa',
    },
    defaultCorrectAnswer: 'B',
    defaultExplanation: 'Sao Bắc Cực (Alpha của Gấu Bé) nằm ở vị trí cuối đuôi chòm sao Gấu Bé.',
  },
  {
    id: 5,
    levelId: 1,
    orderInLevel: 5,
    text: 'Nhận định nào sau đây đúng về tên của 7 ngôi sao chính trong chòm sao Gấu Bé?',
    options: {
      A: 'Đặt theo tên các hành tinh',
      B: 'Đặt theo tên các mùa trong năm',
      C: 'Giống tên 7 ngôi sao chính của chòm sao Gấu Lớn',
      D: 'Không có tên gọi riêng',
    },
    defaultCorrectAnswer: 'C',
    defaultExplanation: 'Bảy ngôi sao chính của chòm sao Gấu Bé cũng được gọi bằng các tên Alpha, Beta, Gamma, Delta, Epsilon, Zeta, Eta giống như chòm sao Gấu Lớn.',
  },
  // LEVEL 2 — LEVEL KHÓ (BẠCH CỐT ĐỘNG)
  {
    id: 6,
    levelId: 2,
    orderInLevel: 1,
    text: 'Trong hình vẽ chòm sao Gấu Lớn, ngôi sao nào nằm ở vị trí đầu mũi gấu?',
    options: {
      A: 'Alpha',
      B: 'Eta',
      C: 'Beta',
      D: 'Gamma',
    },
    defaultCorrectAnswer: 'B',
    defaultExplanation: 'Theo sơ đồ minh họa chòm sao Gấu Lớn của bài học, ngôi sao Eta nằm ở đầu mũi gấu.',
    diagramType: 'ursa_major',
  },
  {
    id: 7,
    levelId: 2,
    orderInLevel: 2,
    text: 'Theo hình vẽ chòm sao Gấu Bé, ngôi sao nào nằm ở vị trí cuối đuôi (tức sao Bắc Cực)?',
    options: {
      A: 'Alpha',
      B: 'Delta',
      C: 'Epsilon',
      D: 'Zeta',
    },
    defaultCorrectAnswer: 'A',
    defaultExplanation: 'Ngôi sao Alpha nằm ở cuối đuôi chòm sao Gấu Bé và chính là sao Bắc Cực.',
    diagramType: 'ursa_minor',
  },
  {
    id: 8,
    levelId: 2,
    orderInLevel: 3,
    text: 'Vì sao hình dạng của chòm sao Gấu Lớn lại thay đổi theo thời gian?',
    options: {
      A: 'Do Trái Đất tự quay quanh trục',
      B: 'Do các sao trong chòm di chuyển theo các hướng khác nhau với tốc độ rất chậm',
      C: 'Do độ sáng của 7 sao chính thay đổi liên tục',
      D: 'Do chòm sao Gấu Bé che khuất một phần',
    },
    defaultCorrectAnswer: 'B',
    defaultExplanation: 'Các ngôi sao thực tế chuyển động trong không gian theo nhiều hướng khác nhau nhưng với tốc độ biểu kiến rất chậm nên qua thời gian dài hình dạng chòm sao mới thay đổi.',
  },
  {
    id: 9,
    levelId: 2,
    orderInLevel: 4,
    text: 'Nếu so sánh trực tiếp hai chòm sao này theo nội dung bài, điểm nào thể hiện sự khác nhau về cấu trúc hình học của chúng?',
    options: {
      A: 'Gấu Lớn có 7 sao chính, Gấu Bé có 6 sao chính',
      B: 'Khoảng cách giữa các sao trong Gấu Bé nhỏ hơn so với Gấu Lớn',
      C: 'Gấu Lớn có sao Bắc Cực ở đuôi, Gấu Bé không có',
      D: 'Gấu Bé chỉ quan sát được vào mùa xuân',
    },
    defaultCorrectAnswer: 'B',
    defaultExplanation: 'Hai chòm sao có hình dáng tương tự nhau với 7 sao chính nhưng khoảng cách giữa các sao trong Gấu Bé nhỏ hơn so với Gấu Lớn.',
  },
  {
    id: 10,
    levelId: 2,
    orderInLevel: 5,
    text: 'Theo hình vẽ của hai chòm sao, nhóm sao nào ở chòm Gấu Lớn nằm ở phần thân/chân sau hơn so với chuỗi sao kéo dài ra phía đầu/mũi?',
    options: {
      A: 'Eta và Zeta',
      B: 'Zeta và Epsilon',
      C: 'Alpha, Beta, Gamma, Delta',
      D: 'Delta và Epsilon',
    },
    defaultCorrectAnswer: 'C',
    defaultExplanation: 'Bốn ngôi sao Alpha, Beta, Gamma, Delta tạo thành hình tứ giác phần thân/gàu, còn Epsilon, Zeta, Eta kéo dài ra phía ngoài.',
    diagramType: 'both',
  },
];

export function buildInitialAnswerConfig(): Record<number, OptionKey | null> {
  const cfg: Record<number, OptionKey | null> = {};
  for (const q of QUESTIONS) {
    cfg[q.id] = q.defaultCorrectAnswer;
  }
  return cfg;
}

export function buildInitialExplanationConfig(): Record<number, string> {
  const cfg: Record<number, string> = {};
  for (const q of QUESTIONS) {
    cfg[q.id] = q.defaultExplanation;
  }
  return cfg;
}

export function buildEmptyHopeStarConfig(teams: Team[]) {
  const selections: Record<string, number[]> = {};
  const confirmedByTeam: Record<string, boolean> = {};
  for (const t of teams) {
    selections[t.id] = [];
    confirmedByTeam[t.id] = false;
  }
  return { selections, confirmedByTeam, locked: false };
}

export function createInitialGameState(preserveTeams?: Team[], preserveCustomImages?: GameStateSnapshot['customImages']): GameStateSnapshot {
  const teams = (preserveTeams && preserveTeams.length === 4 ? preserveTeams : DEFAULT_TEAMS).map((t, idx) => ({
    ...t,
    name: t.name.trim() || DEFAULT_TEAMS[idx].name,
    totalScore: 0,
    levelScores: { 1: 0, 2: 0 },
    levelBonus: { 1: 0, 2: 0 },
    levelPenalty: { 1: 0, 2: 0 },
  }));

  return {
    version: 2,
    screen: 'opening',
    introDialogueIndex: 0,
    activeLevel: 1,
    activeQuestionIndex: 0,
    completedLevels: [],
    levelWinnerIds: {},
    levelResultsFinalized: {},
    teams,
    audience: [],
    hopeStars: {
      1: buildEmptyHopeStarConfig(teams),
      2: buildEmptyHopeStarConfig(teams),
    },
    rounds: {},
    answerConfig: buildInitialAnswerConfig(),
    explanationConfig: buildInitialExplanationConfig(),
    customImages: preserveCustomImages ?? {},
    questionFontSize: DEFAULT_QUESTION_FONT_SIZE,
    soundEnabled: true,
    revealHopeStarBanner: false,
    audienceAwardedForLevel: {},
  };
}
