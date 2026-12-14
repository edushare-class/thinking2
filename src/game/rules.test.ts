import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialGameState, QUESTIONS } from './data';
import {
  computeAutoFastestTeamIds,
  determineLevelWinners,
  evaluateQuestionOutcomes,
  finalizeLevelResults,
  getProphetWinners,
  getQuestionsForLevel,
  gradeCurrentQuestion,
  validateAudienceName,
  validateTeamName,
} from './rules';

test('only level 1 and level 2 exist, each with 5 questions and no Greek symbols', () => {
  const l1 = getQuestionsForLevel(1);
  const l2 = getQuestionsForLevel(2);
  assert.equal(l1.length, 5);
  assert.equal(l2.length, 5);
  assert.equal(QUESTIONS.length, 10);

  const greekPattern = /[αβγδεζη]/i;
  for (const q of QUESTIONS) {
    assert.equal(greekPattern.test(q.text), false, `Greek symbol found in Q${q.id} text`);
    for (const opt of Object.values(q.options)) {
      assert.equal(greekPattern.test(opt), false, `Greek symbol found in Q${q.id} option`);
    }
  }
});

test('updated answers match the user specification exactly', () => {
  const expected: Record<number, string> = {
    1: 'B',
    2: 'C',
    3: 'B',
    4: 'B',
    5: 'C',
    6: 'B',
    7: 'A',
    8: 'B',
    9: 'B',
    10: 'C',
  };
  for (const q of QUESTIONS) {
    assert.equal(q.defaultCorrectAnswer, expected[q.id], `Mismatch on Q${q.id}`);
  }
});

test('Hope Star scoring: correct +5 (base +1 + bonus +4), wrong -5, unanswered 0', () => {
  const state = createInitialGameState();
  const round = {
    questionId: 1,
    answers: {
      team_1: { option: 'B' as const, submittedAtMs: 1000, elapsedSeconds: 1.0 },
      team_2: { option: 'B' as const, submittedAtMs: 1080, elapsedSeconds: 1.08 },
      team_3: { option: 'B' as const, submittedAtMs: 3200, elapsedSeconds: 3.2 },
      team_4: { option: 'A' as const, submittedAtMs: 1200, elapsedSeconds: 1.2 },
    },
    fastestTeamIds: ['team_1', 'team_2'],
    graded: false,
    outcomes: {},
    revealedAnswer: false,
  };

  const outcomes = evaluateQuestionOutcomes({
    teams: state.teams,
    round,
    correctAnswer: 'B',
    hopeStarTeamIds: ['team_1', 'team_2', 'team_3', 'team_4'],
    fastestTeamIds: ['team_1', 'team_2'],
  });

  assert.equal(outcomes.team_1.totalDelta, 5);
  assert.equal(outcomes.team_2.totalDelta, 5);
  assert.equal(outcomes.team_3.totalDelta, 5); // any correct Hope Star answer gets +5 in free-time mode
  assert.equal(outcomes.team_4.totalDelta, -5); // wrong with Hope Star -> -5
});

test('Hope Star unanswered gives 0 points with no penalty', () => {
  const state = createInitialGameState();
  const outcomes = evaluateQuestionOutcomes({
    teams: state.teams,
    round: {
      questionId: 1,
      answers: {},
      fastestTeamIds: [],
      graded: false,
      outcomes: {},
      revealedAnswer: false,
    },
    correctAnswer: 'B',
    hopeStarTeamIds: ['team_1'],
    fastestTeamIds: [],
  });
  assert.equal(outcomes.team_1.totalDelta, 0);
  assert.equal(outcomes.team_1.starPenaltyDelta, 0);
  assert.equal(outcomes.team_1.selectedOption, null);
});

test('gradeCurrentQuestion prevents double scoring and supports multi-question Hope Star arrays', () => {
  const state = createInitialGameState();
  state.hopeStars[1].selections.team_1 = [1, 2];
  state.rounds[1] = {
    questionId: 1,
    answers: {
      team_1: { option: 'B', submittedAtMs: 1000, elapsedSeconds: 1 },
    },
    fastestTeamIds: ['team_1'],
    graded: false,
    outcomes: {},
    revealedAnswer: false,
  };

  const gradedOnce = gradeCurrentQuestion(state);
  assert.equal(gradedOnce.teams[0].totalScore, 5);
  assert.equal(gradedOnce.rounds[1].graded, true);

  const gradedTwice = gradeCurrentQuestion(gradedOnce);
  assert.equal(gradedTwice.teams[0].totalScore, 5);

  // Move to Question 2 where team_1 ALSO placed a Hope Star and answers correctly
  const q2State = {
    ...gradedTwice,
    activeQuestionIndex: 1,
    rounds: {
      ...gradedTwice.rounds,
      2: {
        questionId: 2,
        answers: {
          team_1: { option: 'C' as const, submittedAtMs: 1500, elapsedSeconds: 1.5 },
        },
        fastestTeamIds: ['team_1'],
        graded: false,
        outcomes: {},
        revealedAnswer: false,
      },
    },
  };
  const gradedQ2 = gradeCurrentQuestion(q2State);
  assert.equal(gradedQ2.teams[0].totalScore, 10);
});

test('computeAutoFastestTeamIds treats answers within 150ms as tied', () => {
  const fastest = computeAutoFastestTeamIds(
    {
      questionId: 1,
      answers: {
        team_1: { option: 'B', submittedAtMs: 2000, elapsedSeconds: 2 },
        team_2: { option: 'B', submittedAtMs: 2120, elapsedSeconds: 2.12 },
        team_3: { option: 'B', submittedAtMs: 2500, elapsedSeconds: 2.5 },
        team_4: { option: 'A', submittedAtMs: 1000, elapsedSeconds: 1 },
      },
      fastestTeamIds: [],
      graded: false,
      outcomes: {},
      revealedAnswer: false,
    },
    'B'
  );
  assert.deepEqual(fastest, ['team_1', 'team_2']);
});

test('level winner uses ONLY current level points and awards all tied audience predictors', () => {
  const state = createInitialGameState();
  // Give team_1 huge cumulative score in L1, but tie team_2 & team_3 in L2
  state.teams[0].levelScores[1] = 10;
  state.teams[0].totalScore = 10;
  state.teams[0].levelScores[2] = 1;

  state.teams[1].levelScores[2] = 4;
  state.teams[2].levelScores[2] = 4;
  state.teams[3].levelScores[2] = 2;

  assert.deepEqual(determineLevelWinners(state.teams, 2), ['team_2', 'team_3']);

  state.audience = [
    { id: 'a1', name: 'Minh', score: 1, votes: { 1: 'team_1', 2: 'team_2' }, voteLocked: {}, correctByLevel: { 1: true } },
    { id: 'a2', name: 'Lan', score: 1, votes: { 1: 'team_1', 2: 'team_3' }, voteLocked: {}, correctByLevel: { 1: true } },
    { id: 'a3', name: 'An', score: 0, votes: { 1: 'team_4', 2: 'team_1' }, voteLocked: {}, correctByLevel: { 1: false } },
  ];

  const finalized = finalizeLevelResults(state, 2);
  assert.equal(finalized.audience[0].score, 2);
  assert.equal(finalized.audience[1].score, 2);
  assert.equal(finalized.audience[2].score, 0);

  // Calling again does NOT double-award audience points
  const finalizedAgain = finalizeLevelResults(finalized, 2);
  assert.equal(finalizedAgain.audience[0].score, 2);

  const prophets = getProphetWinners(finalizedAgain.audience);
  assert.deepEqual(
    prophets.map((p) => p.name),
    ['Minh', 'Lan']
  );
});

test('audience and team name validations reject blank, duplicates, and >6 audience members', () => {
  const existing = [
    { id: '1', name: 'Minh', score: 0, votes: {}, voteLocked: {}, correctByLevel: {} },
    { id: '2', name: 'Lan', score: 0, votes: {}, voteLocked: {}, correctByLevel: {} },
  ];
  assert.equal(validateAudienceName('   ', existing).ok, false);
  assert.equal(validateAudienceName('minh', existing).ok, false);
  assert.equal(validateAudienceName('Hùng', existing).ok, true);

  const fullList = [
    ...existing,
    { id: '3', name: 'A', score: 0, votes: {}, voteLocked: {}, correctByLevel: {} },
    { id: '4', name: 'B', score: 0, votes: {}, voteLocked: {}, correctByLevel: {} },
    { id: '5', name: 'C', score: 0, votes: {}, voteLocked: {}, correctByLevel: {} },
    { id: '6', name: 'D', score: 0, votes: {}, voteLocked: {}, correctByLevel: {} },
  ];
  assert.equal(validateAudienceName('E', fullList).ok, false);

  const state = createInitialGameState();
  assert.equal(validateTeamName('', 'team_1', state.teams).ok, false);
  assert.equal(validateTeamName('đội thiên bồng', 'team_1', state.teams).ok, false);
  assert.equal(validateTeamName('Đội Đại Thánh', 'team_1', state.teams).ok, true);
});
