export type LevelId = 1 | 2;

export type OptionKey = 'A' | 'B' | 'C' | 'D';

export type ScreenId =
  | 'opening'
  | 'map'
  | 'audience_setup'
  | 'hope_star_setup'
  | 'level_intro'
  | 'playing'
  | 'level_summary'
  | 'final_awards';

export type TeamAvatarId = 'te_thien' | 'thien_bong' | 'quyen_liem' | 'kim_thien';

export interface Team {
  id: string;
  name: string;
  avatarId: TeamAvatarId;
  color: string;
  accentBg: string;
  totalScore: number;
  levelScores: Record<LevelId, number>;
  levelBonus: Record<LevelId, number>;
  levelPenalty: Record<LevelId, number>;
}

export interface QuestionItem {
  id: number; // 1..10
  levelId: LevelId;
  orderInLevel: number; // 1..5
  text: string;
  options: Record<OptionKey, string>;
  defaultCorrectAnswer: OptionKey;
  defaultExplanation: string;
  diagramType?: 'ursa_major' | 'ursa_minor' | 'both';
}

export interface TeamAnswerRecord {
  option: OptionKey;
  submittedAtMs: number;
  elapsedSeconds: number;
}

export interface QuestionGradeOutcome {
  teamId: string;
  selectedOption: OptionKey | null;
  isCorrect: boolean;
  usedHopeStar: boolean;
  isFastestCorrect: boolean;
  baseDelta: number;
  starBonusDelta: number;
  starPenaltyDelta: number;
  totalDelta: number;
}

export interface QuestionRoundState {
  questionId: number;
  answers: Record<string, TeamAnswerRecord>; // teamId -> record
  fastestTeamIds: string[];
  graded: boolean;
  outcomes: Record<string, QuestionGradeOutcome>; // teamId -> outcome
  revealedAnswer: boolean;
}

export interface AudienceMember {
  id: string;
  name: string;
  score: number;
  votes: Partial<Record<LevelId, string>>; // levelId -> teamId
  voteLocked: Partial<Record<LevelId, boolean>>;
  correctByLevel: Partial<Record<LevelId, boolean>>;
}

export interface HopeStarConfig {
  // teamId -> array of question orderInLevel numbers (1..5); empty array means none selected
  selections: Record<string, number[]>;
  confirmedByTeam: Record<string, boolean>;
  locked: boolean;
}

export interface CustomImages {
  shared?: string | null;
  q6?: string | null;
  q7?: string | null;
  q10?: string | null;
}

export interface LevelConfig {
  id: LevelId;
  title: string;
  shortName: string;
  subtitle: string;
  timeLimitSeconds: number;
  monkIntroLines: string[];
}

export interface GameStateSnapshot {
  version: number;
  screen: ScreenId;
  introDialogueIndex: number;
  activeLevel: LevelId;
  activeQuestionIndex: number; // 0..4 inside activeLevel
  completedLevels: LevelId[];
  levelWinnerIds: Partial<Record<LevelId, string[]>>;
  levelResultsFinalized: Partial<Record<LevelId, boolean>>;
  teams: Team[];
  audience: AudienceMember[];
  hopeStars: Record<LevelId, HopeStarConfig>;
  rounds: Record<number, QuestionRoundState>; // questionId (1..10) -> state
  answerConfig: Record<number, OptionKey | null>;
  explanationConfig: Record<number, string>;
  customImages: CustomImages;
  questionFontSize: number; // 42 | 52 | 63
  soundEnabled: boolean;
  revealHopeStarBanner: boolean;
  audienceAwardedForLevel: Partial<Record<LevelId, boolean>>;
}

export const ASSETS = {
  openingSky: '/src/assets/images/bg_opening_sky_1797266235564.jpg',
  hoaQuaSon: '/src/assets/images/bg_hoa_qua_son_1797266235823.jpg',
  bachCotDong: '/src/assets/images/bg_bach_cot_dong_1797266236625.jpg',
  masterMonk: '/src/assets/images/master_monk_1797266235899.jpg',
  journeyMap: '/src/assets/images/journey_map_bg_1797266239313.jpg',
  grandTrophy: '/src/assets/images/grand_trophy_1797266237435.jpg',
} as const;
