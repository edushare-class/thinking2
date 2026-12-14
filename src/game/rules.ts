import { LEVEL_SUMMARY_COMMENTS, MAX_AUDIENCE, QUESTIONS } from './data';
import {
  AudienceMember,
  GameStateSnapshot,
  LevelId,
  OptionKey,
  QuestionGradeOutcome,
  QuestionItem,
  QuestionRoundState,
  Team,
} from './types';

export const HOPE_STAR_BONUS = 4; // +1 base + 4 bonus = +5 total for Hope Star correct
export const HOPE_STAR_PENALTY = -5;
export const BASE_CORRECT_POINTS = 1;

export function getQuestionsForLevel(levelId: LevelId): QuestionItem[] {
  return QUESTIONS.filter((q) => q.levelId === levelId).sort(
    (a, b) => a.orderInLevel - b.orderInLevel
  );
}

export function getCurrentQuestion(state: GameStateSnapshot): QuestionItem | null {
  const list = getQuestionsForLevel(state.activeLevel);
  return list[state.activeQuestionIndex] ?? null;
}

export function areAllAnswersConfigured(
  answerConfig: Record<number, OptionKey | null>,
  levelId?: LevelId
): boolean {
  const list = levelId ? getQuestionsForLevel(levelId) : QUESTIONS;
  return list.every((q) => {
    const ans = answerConfig[q.id];
    return ans === 'A' || ans === 'B' || ans === 'C' || ans === 'D';
  });
}

export function getUnconfiguredQuestionIds(
  answerConfig: Record<number, OptionKey | null>
): number[] {
  return QUESTIONS.filter((q) => !answerConfig[q.id]).map((q) => q.id);
}

export function validateAudienceName(
  rawName: string,
  existing: AudienceMember[]
): { ok: true; normalized: string } | { ok: false; error: string } {
  const trimmed = rawName.trim().replace(/\s+/g, ' ');
  if (!trimmed) {
    return { ok: false, error: 'Tên khán giả không được để trống.' };
  }
  if (existing.length >= MAX_AUDIENCE) {
    return { ok: false, error: `Chỉ được đăng ký tối đa ${MAX_AUDIENCE} khán giả.` };
  }
  const lower = trimmed.toLowerCase();
  if (existing.some((m) => m.name.trim().toLowerCase() === lower)) {
    return { ok: false, error: 'Tên khán giả đã tồn tại. Vui lòng nhập tên khác.' };
  }
  return { ok: true, normalized: trimmed };
}

export function validateTeamName(
  rawName: string,
  teamId: string,
  teams: Team[]
): { ok: true; normalized: string } | { ok: false; error: string } {
  const trimmed = rawName.trim().replace(/\s+/g, ' ');
  if (!trimmed) {
    return { ok: false, error: 'Tên đội không được để trống.' };
  }
  const lower = trimmed.toLowerCase();
  if (teams.some((t) => t.id !== teamId && t.name.trim().toLowerCase() === lower)) {
    return { ok: false, error: 'Tên đội bị trùng với đội khác.' };
  }
  return { ok: true, normalized: trimmed };
}

export function isTeamUsingHopeStar(
  state: GameStateSnapshot,
  levelId: LevelId,
  orderInLevel: number,
  teamId: string
): boolean {
  const cfg = state.hopeStars[levelId];
  const sel = cfg?.selections[teamId];
  return Array.isArray(sel) ? sel.includes(orderInLevel) : false;
}

export function getTeamsWithHopeStarOnQuestion(
  state: GameStateSnapshot,
  question: QuestionItem
): string[] {
  return state.teams
    .filter((t) => isTeamUsingHopeStar(state, question.levelId, question.orderInLevel, t.id))
    .map((t) => t.id);
}

export function computeAutoFastestTeamIds(
  round: QuestionRoundState,
  correctAnswer: OptionKey
): string[] {
  const correctEntries = Object.entries(round.answers).filter(
    ([, rec]) => rec.option === correctAnswer
  );
  if (correctEntries.length === 0) return [];
  const minTime = Math.min(...correctEntries.map(([, rec]) => rec.submittedAtMs));
  // Treat answers within 150ms as simultaneous fastest tie
  return correctEntries
    .filter(([, rec]) => rec.submittedAtMs - minTime <= 150)
    .map(([teamId]) => teamId);
}

export function evaluateQuestionOutcomes(params: {
  teams: Team[];
  round: QuestionRoundState;
  correctAnswer: OptionKey;
  hopeStarTeamIds: string[];
  fastestTeamIds: string[];
}): Record<string, QuestionGradeOutcome> {
  const { teams, round, correctAnswer, hopeStarTeamIds, fastestTeamIds } = params;
  const starSet = new Set(hopeStarTeamIds);
  const fastestSet = new Set(fastestTeamIds);
  const outcomes: Record<string, QuestionGradeOutcome> = {};

  for (const team of teams) {
    const record = round.answers[team.id];
    const selectedOption = record ? record.option : null;
    const isCorrect = selectedOption === correctAnswer;
    const usedHopeStar = starSet.has(team.id);
    const isFastestCorrect = isCorrect && fastestSet.has(team.id);

    let baseDelta = 0;
    let starBonusDelta = 0;
    let starPenaltyDelta = 0;

    if (selectedOption === null) {
      // Unanswered: no gain, no penalty even with Hope Star
      baseDelta = 0;
      starBonusDelta = 0;
      starPenaltyDelta = 0;
    } else if (isCorrect) {
      baseDelta = BASE_CORRECT_POINTS;
      if (usedHopeStar) {
        starBonusDelta = HOPE_STAR_BONUS;
      }
    } else {
      // Wrong answer
      if (usedHopeStar) {
        starPenaltyDelta = HOPE_STAR_PENALTY;
      }
    }

    outcomes[team.id] = {
      teamId: team.id,
      selectedOption,
      isCorrect,
      usedHopeStar,
      isFastestCorrect,
      baseDelta,
      starBonusDelta,
      starPenaltyDelta,
      totalDelta: baseDelta + starBonusDelta + starPenaltyDelta,
    };
  }

  return outcomes;
}

export function gradeCurrentQuestion(
  state: GameStateSnapshot,
  overrideFastestTeamIds?: string[]
): GameStateSnapshot {
  const question = getCurrentQuestion(state);
  if (!question) return state;

  const existingRound: QuestionRoundState = state.rounds[question.id] ?? {
    questionId: question.id,
    answers: {},
    fastestTeamIds: [],
    graded: false,
    outcomes: {},
    revealedAnswer: false,
  };

  // Strict double-score prevention: a question can only be graded once
  if (existingRound.graded) return state;

  const correctAnswer = state.answerConfig[question.id] ?? question.defaultCorrectAnswer;
  if (!correctAnswer) return state;

  const autoFastest = computeAutoFastestTeamIds(existingRound, correctAnswer);
  const validFastest = (overrideFastestTeamIds ?? existingRound.fastestTeamIds ?? []).filter(
    (teamId) => existingRound.answers[teamId]?.option === correctAnswer
  );
  const finalFastest =
    validFastest.length > 0 ? Array.from(new Set(validFastest)) : autoFastest;

  const hopeStarTeamIds = getTeamsWithHopeStarOnQuestion(state, question);
  const outcomes = evaluateQuestionOutcomes({
    teams: state.teams,
    round: existingRound,
    correctAnswer,
    hopeStarTeamIds,
    fastestTeamIds: finalFastest,
  });

  const levelId = question.levelId;
  const nextTeams = state.teams.map((team) => {
    const out = outcomes[team.id];
    if (!out) return team;
    return {
      ...team,
      totalScore: team.totalScore + out.totalDelta,
      levelScores: {
        ...team.levelScores,
        [levelId]: team.levelScores[levelId] + out.totalDelta,
      },
      levelBonus: {
        ...team.levelBonus,
        [levelId]: team.levelBonus[levelId] + out.starBonusDelta,
      },
      levelPenalty: {
        ...team.levelPenalty,
        [levelId]: team.levelPenalty[levelId] + out.starPenaltyDelta,
      },
    };
  });

  return {
    ...state,
    teams: nextTeams,
    rounds: {
      ...state.rounds,
      [question.id]: {
        ...existingRound,
        fastestTeamIds: finalFastest,
        graded: true,
        outcomes,
        revealedAnswer: true,
      },
    },
  };
}

export function determineLevelWinners(teams: Team[], levelId: LevelId): string[] {
  if (teams.length === 0) return [];
  const maxScore = Math.max(...teams.map((t) => t.levelScores[levelId]));
  return teams.filter((t) => t.levelScores[levelId] === maxScore).map((t) => t.id);
}

export function finalizeLevelResults(
  state: GameStateSnapshot,
  levelId: LevelId
): GameStateSnapshot {
  // Prevent awarding audience points more than once per level
  if (state.levelResultsFinalized[levelId] && state.audienceAwardedForLevel[levelId]) {
    return state;
  }

  const winnerIds = determineLevelWinners(state.teams, levelId);
  const winnerSet = new Set(winnerIds);

  const nextAudience = state.audience.map((member) => {
    if (state.audienceAwardedForLevel[levelId]) return member;
    const pickedTeamId = member.votes[levelId];
    const isCorrect = Boolean(pickedTeamId && winnerSet.has(pickedTeamId));
    return {
      ...member,
      score: member.score + (isCorrect ? 1 : 0),
      correctByLevel: {
        ...member.correctByLevel,
        [levelId]: isCorrect,
      },
      voteLocked: {
        ...member.voteLocked,
        [levelId]: true,
      },
    };
  });

  const completed = state.completedLevels.includes(levelId)
    ? state.completedLevels
    : [...state.completedLevels, levelId];

  return {
    ...state,
    completedLevels: completed,
    levelWinnerIds: {
      ...state.levelWinnerIds,
      [levelId]: winnerIds,
    },
    levelResultsFinalized: {
      ...state.levelResultsFinalized,
      [levelId]: true,
    },
    audienceAwardedForLevel: {
      ...state.audienceAwardedForLevel,
      [levelId]: true,
    },
    audience: nextAudience,
    screen: 'level_summary',
  };
}

export function getProphetWinners(audience: AudienceMember[]): AudienceMember[] {
  return audience.filter((m) => m.score >= 2);
}

export function getOverallChampionTeamIds(teams: Team[]): string[] {
  if (teams.length === 0) return [];
  const maxTotal = Math.max(...teams.map((t) => t.totalScore));
  return teams.filter((t) => t.totalScore === maxTotal).map((t) => t.id);
}

export function buildMonkSummaryComment(
  teams: Team[],
  levelId: LevelId,
  winnerIds: string[]
): string {
  const winners = teams.filter((t) => winnerIds.includes(t.id));
  const names = winners.map((t) => t.name).join(' và ');
  if (winners.length > 1) {
    const pool = LEVEL_SUMMARY_COMMENTS.tie;
    return pool[levelId % pool.length].replace('{team}', names);
  }
  const pool = LEVEL_SUMMARY_COMMENTS.solo;
  const idx = (levelId + (winners[0]?.totalScore ?? 0) + 100) % pool.length;
  return pool[idx].replace('{team}', names || 'các thí chủ');
}

export function exportGameSummaryText(state: GameStateSnapshot): string {
  const lines: string[] = [
    '=== ĐẠI HỘI THỈNH KINH – KẾT QUẢ CHUNG CUỘC ===',
    `Ngày xuất: ${new Date().toLocaleString('vi-VN')}`,
    '',
    '--- BẢNG ĐIỂM 4 ĐỘI ---',
  ];

  const sortedTeams = [...state.teams].sort((a, b) => b.totalScore - a.totalScore);
  sortedTeams.forEach((team, idx) => {
    lines.push(
      `${idx + 1}. ${team.name} | Tổng: ${team.totalScore} đ (L1: ${team.levelScores[1]} đ, L2: ${team.levelScores[2]} đ | Thưởng NSHV: +${team.levelBonus[1] + team.levelBonus[2]}, Phạt: ${team.levelPenalty[1] + team.levelPenalty[2]})`
    );
  });

  lines.push('', '--- QUÂN SƯ THIÊN ĐÌNH ---');
  if (state.audience.length === 0) {
    lines.push('Chưa có khán giả đăng ký.');
  } else {
    state.audience.forEach((m) => {
      const l1Team = state.teams.find((t) => t.id === m.votes[1])?.name ?? 'Không chọn';
      const l2Team = state.teams.find((t) => t.id === m.votes[2])?.name ?? 'Không chọn';
      lines.push(`- ${m.name}: ${m.score}/2 điểm (L1: ${l1Team}, L2: ${l2Team})`);
    });
    const prophets = getProphetWinners(state.audience);
    lines.push(
      prophets.length > 0
        ? `Quân sư tiên tri (2/2): ${prophets.map((p) => p.name).join(', ')}`
        : 'Thiên cơ bất khả lộ! Hôm nay chưa có vị quân sư nào đoán trúng cả hai cửa ải!'
    );
  }

  return lines.join('\n');
}

export function isQuestionDiagramRequired(question: QuestionItem): boolean {
  return Boolean(question.diagramType);
}
