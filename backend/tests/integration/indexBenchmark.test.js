/* eslint-disable no-console */
const mongoose = require('mongoose');
const Question = require('../../models/Quiz/Question');
const QuizAttempt = require('../../models/Quiz/QuizAttempt');

const findWinningStage = (plan) => {
  if (!plan) return 'UNKNOWN';
  if (plan.stage === 'IXSCAN' || plan.stage === 'COLLSCAN') return plan.stage;
  if (plan.inputStage) return findWinningStage(plan.inputStage);
  if (Array.isArray(plan.inputStages)) {
    for (const s of plan.inputStages) {
      const found = findWinningStage(s);
      if (found !== 'UNKNOWN') return found;
    }
  }
  return plan.stage || 'UNKNOWN';
};

const measureQueryLatency = async (fn, iterations = 40) => {
  // Warm up 5 runs
  for (let i = 0; i < 5; i += 1) {
    await fn();
  }
  const start = process.hrtime.bigint();
  for (let i = 0; i < iterations; i += 1) {
    await fn();
  }
  const end = process.hrtime.bigint();
  const totalMs = Number(end - start) / 1e6;
  return Number((totalMs / iterations).toFixed(3));
};

describe('MongoDB Compound Index Benchmark (.explain executionStats)', () => {
  it('proves compound indexes switch COLLSCAN -> IXSCAN and significantly cut query latency', async () => {
    const TOTAL_DOCS = 6000;
    const boards = ['CBSE', 'ICSE'];
    const classes = ['9', '10', '11', '12'];
    const subjects = ['Mathematics', 'Physics', 'Chemistry', 'Science', 'Biology', 'Computer Science'];
    const difficulties = ['Easy', 'Medium', 'Hard'];

    // Insert 6,000 realistic questions with independent mixed-radix distributions
    // so every (board, classLevel, subject, chapter, difficulty) bucket has real matching docs
    const batch = [];
    for (let i = 0; i < TOTAL_DOCS; i += 1) {
      const board = boards[i % boards.length];
      const classLevel = classes[Math.floor(i / 2) % classes.length];
      const subject = subjects[Math.floor(i / 8) % subjects.length];
      const chapter = `Chapter ${(Math.floor(i / 48) % 10) + 1}`;
      const difficulty = difficulties[Math.floor(i / 480) % difficulties.length];

      batch.push({
        board,
        classLevel,
        subject,
        chapter,
        difficulty,
        questionType: 'Single Correct MCQ',
        questionText: `${board} Class ${classLevel} ${subject} ${chapter} question #${i}`,
        options: [
          { text: 'Option A', isCorrect: true },
          { text: 'Option B', isCorrect: false },
          { text: 'Option C', isCorrect: false },
          { text: 'Option D', isCorrect: false }
        ],
        correctAnswer: 'Option A',
        explanation: 'Benchmark explanation.',
        marks: 1,
        isActive: true,
        status: 'Active'
      });
    }
    await Question.collection.insertMany(batch, { ordered: false });

    const queryFilter = {
      board: 'ICSE',
      classLevel: '10',
      subject: 'Physics',
      chapter: 'Chapter 3',
      difficulty: 'Hard'
    };

    // 1. Drop all non-_id indexes for baseline COLLSCAN measurement
    await Question.collection.dropIndexes();

    const unindexedExplain = await Question.collection.find(queryFilter).explain('executionStats');
    const unindexedStage = findWinningStage(unindexedExplain.queryPlanner?.winningPlan);
    const unindexedDocsExamined = unindexedExplain.executionStats.totalDocsExamined;
    const unindexedKeysExamined = unindexedExplain.executionStats.totalKeysExamined;
    const unindexedReturned = unindexedExplain.executionStats.nReturned;
    const unindexedAvgMs = await measureQueryLatency(() => Question.collection.find(queryFilter).toArray(), 40);

    // 2. Sync schema compound indexes and re-measure IXSCAN
    await Question.createIndexes();

    const indexedExplain = await Question.collection.find(queryFilter).explain('executionStats');
    const indexedStage = findWinningStage(indexedExplain.queryPlanner?.winningPlan);
    const indexedDocsExamined = indexedExplain.executionStats.totalDocsExamined;
    const indexedKeysExamined = indexedExplain.executionStats.totalKeysExamined;
    const indexedReturned = indexedExplain.executionStats.nReturned;
    const indexedAvgMs = await measureQueryLatency(() => Question.collection.find(queryFilter).toArray(), 40);

    const latencyReductionPct = unindexedAvgMs > 0
      ? Number((((unindexedAvgMs - indexedAvgMs) / unindexedAvgMs) * 100).toFixed(2))
      : 0;
    const docsReductionPct = unindexedDocsExamined > 0
      ? Number((((unindexedDocsExamined - indexedDocsExamined) / unindexedDocsExamined) * 100).toFixed(2))
      : 0;

    // 3. Also verify QuizAttempt compound index { studentRef: 1, createdAt: -1 }
    const targetStudentId = new mongoose.Types.ObjectId();
    const attemptDocs = [];
    for (let i = 0; i < 1500; i += 1) {
      attemptDocs.push({
        studentRef: i % 50 === 0 ? targetStudentId : new mongoose.Types.ObjectId(),
        quizRef: null,
        isDynamic: true,
        board: boards[i % 2],
        subject: subjects[i % subjects.length],
        remainingTime: 0,
        status: 'Submitted',
        createdAt: new Date(Date.now() - i * 1000),
        updatedAt: new Date(Date.now() - i * 1000)
      });
    }
    await QuizAttempt.collection.insertMany(attemptDocs, { ordered: false });
    await QuizAttempt.createIndexes();
    const attemptExplain = await QuizAttempt.collection
      .find({ studentRef: targetStudentId })
      .sort({ createdAt: -1 })
      .explain('executionStats');
    const attemptStage = findWinningStage(attemptExplain.queryPlanner?.winningPlan);

    console.log('\n=== EduMentor MongoDB Compound Index Benchmark ===');
    console.log(`Dataset: ${TOTAL_DOCS} Question docs, filter=${JSON.stringify(queryFilter)}`);
    console.log(`Unindexed: stage=${unindexedStage}, docsExamined=${unindexedDocsExamined}, keysExamined=${unindexedKeysExamined}, returned=${unindexedReturned}, avgMs=${unindexedAvgMs}ms`);
    console.log(`Indexed:   stage=${indexedStage}, docsExamined=${indexedDocsExamined}, keysExamined=${indexedKeysExamined}, returned=${indexedReturned}, avgMs=${indexedAvgMs}ms`);
    console.log(`Reduction: latency=${latencyReductionPct}%, docsExamined=${docsReductionPct}%`);
    console.log(`QuizAttempt history index: stage=${attemptStage}, docsExamined=${attemptExplain.executionStats.totalDocsExamined}, returned=${attemptExplain.executionStats.nReturned}`);

    expect(unindexedStage).toBe('COLLSCAN');
    expect(indexedStage).toBe('IXSCAN');
    expect(unindexedDocsExamined).toBe(TOTAL_DOCS);
    expect(indexedDocsExamined).toBeLessThan(unindexedDocsExamined * 0.05);
    expect(indexedReturned).toBe(unindexedReturned);
    expect(latencyReductionPct).toBeGreaterThanOrEqual(35);
    expect(attemptStage).toBe('IXSCAN');
  });
});
