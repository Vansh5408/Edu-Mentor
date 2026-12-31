const request = require('supertest');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key-for-jest-only';
process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'test-refresh-secret-key-for-jest-only';

const app = require('../../app');
const { seedDatabase, DEMO_ACCOUNTS } = require('../../scripts/seed');
const Student = require('../../models/Student/Student');
const Teacher = require('../../models/Teacher/Teacher');
const Question = require('../../models/Quiz/Question');
const Quiz = require('../../models/Quiz/Quiz');
const Course = require('../../models/Course/Course');
const Chapter = require('../../models/Chapter/Chapter');
const Exam = require('../../models/Exam');
const Assignment = require('../../models/Assignment/Assignment');

const loginAs = async (email, password, role) => {
  const res = await request(app)
    .post('/api/v1/auth/login')
    .send({ email, password, role });
  expect(res.statusCode).toBe(200);
  return {
    token: res.body.data.accessToken,
    user: res.body.data.user
  };
};

describe('Dynamic Test Engine & Curriculum REST API Integration', () => {
  let studentAuth;
  let otherStudentAuth;
  let teacherAuth;
  let otherTeacherAuth;
  let adminAuth;
  let seededSummary;

  beforeEach(async () => {
    seededSummary = await seedDatabase({ verbose: false });

    const pwHash = await bcrypt.hash('OtherPass@123', 10);
    await Student.create({
      fullName: 'Second Student',
      name: 'Second Student',
      email: 'student2@edumentor.com',
      password: pwHash,
      class: '10',
      role: 'Student',
      status: 'Active',
      emailVerified: true
    });
    await Teacher.create({
      fullName: 'Second Teacher',
      email: 'teacher2@edumentor.com',
      password: pwHash,
      role: 'Teacher',
      status: 'Active',
      emailVerified: true
    });

    studentAuth = await loginAs(DEMO_ACCOUNTS.student.email, DEMO_ACCOUNTS.student.password, 'Student');
    otherStudentAuth = await loginAs('student2@edumentor.com', 'OtherPass@123', 'Student');
    teacherAuth = await loginAs(DEMO_ACCOUNTS.teacher.email, DEMO_ACCOUNTS.teacher.password, 'Teacher');
    otherTeacherAuth = await loginAs('teacher2@edumentor.com', 'OtherPass@123', 'Teacher');
    adminAuth = await loginAs(DEMO_ACCOUNTS.admin.email, DEMO_ACCOUNTS.admin.password, 'Admin');
  });

  it('seedDatabase is idempotent and preserves exact counts on re-run', async () => {
    const secondRun = await seedDatabase({ verbose: false });
    expect(secondRun.questionsCount).toBe(seededSummary.questionsCount);
    expect(secondRun.questionsCount).toBeGreaterThanOrEqual(60);
    expect(await Question.countDocuments()).toBe(seededSummary.questionsCount);
    expect(await Course.countDocuments()).toBe(seededSummary.coursesCount);
    expect(await Quiz.countDocuments()).toBe(seededSummary.quizzesCount);
  });

  it('serves public curriculum, courses, classes, subjects, chapters, and question metadata', async () => {
    const [curRes, clsRes, subRes, coursesRes, qMetaRes] = await Promise.all([
      request(app).get('/api/v1/courses/curriculum'),
      request(app).get('/api/v1/courses/classes'),
      request(app).get('/api/v1/courses/subjects?board=CBSE'),
      request(app).get('/api/v1/courses?board=CBSE&classLevel=10'),
      request(app).get('/api/v1/questions/meta')
    ]);

    expect(curRes.statusCode).toBe(200);
    expect(curRes.body.data.boards).toEqual(expect.arrayContaining(['CBSE', 'ICSE']));

    expect(clsRes.statusCode).toBe(200);
    expect(clsRes.body.data.length).toBeGreaterThanOrEqual(7);

    expect(subRes.statusCode).toBe(200);
    expect(subRes.body.data.every((s) => s.board === 'CBSE')).toBe(true);

    expect(coursesRes.statusCode).toBe(200);
    expect(coursesRes.body.data.courses.length).toBeGreaterThanOrEqual(2);

    const firstCourseId = coursesRes.body.data.courses[0]._id;
    const detailRes = await request(app).get(`/api/v1/courses/${firstCourseId}`);
    expect(detailRes.statusCode).toBe(200);
    expect(detailRes.body.data.chapters.length).toBeGreaterThanOrEqual(1);

    const chaptersRes = await request(app).get(`/api/v1/courses/${firstCourseId}/chapters`);
    expect(chaptersRes.statusCode).toBe(200);
    const firstChapterId = chaptersRes.body.data[0]._id;

    const topicsRes = await request(app).get(`/api/v1/chapters/${firstChapterId}/topics`);
    expect(topicsRes.statusCode).toBe(200);
    expect(topicsRes.body.data.length).toBeGreaterThanOrEqual(1);

    expect(qMetaRes.statusCode).toBe(200);
    expect(qMetaRes.body.data.boards).toEqual(expect.arrayContaining(['CBSE', 'ICSE']));
    expect(qMetaRes.body.data.totalQuestions).toBeGreaterThanOrEqual(60);
    expect(qMetaRes.body.data.chapters.length).toBeGreaterThanOrEqual(10);
  });

  it('enforces RBAC and ownership on Question Bank CRUD and strips answers for students', async () => {
    // Student cannot create questions
    const forbidCreate = await request(app)
      .post('/api/v1/questions')
      .set('Authorization', `Bearer ${studentAuth.token}`)
      .send({
        board: 'CBSE',
        classLevel: '10',
        subject: 'Mathematics',
        chapter: 'Quadratic Equations',
        questionText: 'Unauthorized question?',
        options: ['1', '2', '3', '4'],
        correctAnswer: '1'
      });
    expect(forbidCreate.statusCode).toBe(403);

    // Teacher creates question using string options + correctAnswer format
    const createRes = await request(app)
      .post('/api/v1/questions')
      .set('Authorization', `Bearer ${teacherAuth.token}`)
      .send({
        board: 'CBSE',
        classLevel: '10',
        subject: 'Mathematics',
        chapter: 'Quadratic Equations',
        difficulty: 'medium',
        questionText: 'Test Q: If x² = 9, which is a positive root?',
        options: ['1', '2', '3', '4'],
        correctAnswer: '3',
        explanation: 'Taking the positive square root of 9 yields 3.'
      });
    expect(createRes.statusCode).toBe(201);
    const createdId = createRes.body.data._id;
    expect(createRes.body.data.difficulty).toBe('Medium');

    // Student list & detail NEVER leak correctAnswer, isCorrect, or explanation
    const stuList = await request(app)
      .get('/api/v1/questions?board=CBSE&subject=Mathematics&chapter=Quadratic%20Equations')
      .set('Authorization', `Bearer ${studentAuth.token}`);
    expect(stuList.statusCode).toBe(200);
    expect(stuList.body.data.length).toBeGreaterThanOrEqual(6);
    for (const q of stuList.body.data) {
      expect(q.correctAnswer).toBeUndefined();
      expect(q.explanation).toBeUndefined();
      for (const opt of q.options) {
        expect(opt.isCorrect).toBeUndefined();
      }
    }

    const stuSingle = await request(app)
      .get(`/api/v1/questions/${createdId}`)
      .set('Authorization', `Bearer ${studentAuth.token}`);
    expect(stuSingle.statusCode).toBe(200);
    expect(stuSingle.body.data.correctAnswer).toBeUndefined();
    expect(stuSingle.body.data.explanation).toBeUndefined();

    // Another teacher cannot edit/delete Teacher 1's question (IDOR protection)
    const idorEdit = await request(app)
      .put(`/api/v1/questions/${createdId}`)
      .set('Authorization', `Bearer ${otherTeacherAuth.token}`)
      .send({ questionText: 'Hijacked!' });
    expect(idorEdit.statusCode).toBe(403);

    const idorDelete = await request(app)
      .delete(`/api/v1/questions/${createdId}`)
      .set('Authorization', `Bearer ${otherTeacherAuth.token}`);
    expect(idorDelete.statusCode).toBe(403);

    // Owner teacher can update
    const editRes = await request(app)
      .put(`/api/v1/questions/${createdId}`)
      .set('Authorization', `Bearer ${teacherAuth.token}`)
      .send({ explanation: 'Updated verified explanation.' });
    expect(editRes.statusCode).toBe(200);
    expect(editRes.body.data.explanation).toBe('Updated verified explanation.');

    // Admin can delete
    const delRes = await request(app)
      .delete(`/api/v1/questions/${createdId}`)
      .set('Authorization', `Bearer ${adminAuth.token}`);
    expect(delRes.statusCode).toBe(200);
  });

  it('generates board/class/subject/chapter-filtered randomized tests with zero duplicates and zero answer leakage', async () => {
    const cbseRes = await request(app)
      .post('/api/v1/quizzes/dynamic/generate')
      .set('Authorization', `Bearer ${studentAuth.token}`)
      .send({
        board: 'CBSE',
        classLevel: '10',
        subject: 'Mathematics',
        chapter: 'Quadratic Equations',
        questionCount: 5
      });

    expect(cbseRes.statusCode).toBe(200);
    const cbseQuestions = cbseRes.body.data.questions;
    expect(cbseQuestions.length).toBe(5);

    const ids = cbseQuestions.map((q) => q._id);
    expect(new Set(ids).size).toBe(5);
    for (const q of cbseQuestions) {
      expect(q.board).toBe('CBSE');
      expect(q.classLevel).toBe('10');
      expect(q.subject).toBe('Mathematics');
      expect(q.chapter).toBe('Quadratic Equations');
      expect(q.correctAnswer).toBeUndefined();
      expect(q.explanation).toBeUndefined();
      for (const opt of q.options) {
        expect(opt.isCorrect).toBeUndefined();
      }
    }

    const icseRes = await request(app)
      .post('/api/v1/quizzes/dynamic/generate')
      .set('Authorization', `Bearer ${studentAuth.token}`)
      .send({
        board: 'ICSE',
        classLevel: '10',
        subject: 'Physics',
        chapter: 'Force, Work, Power and Energy',
        questionCount: 4
      });
    expect(icseRes.statusCode).toBe(200);
    expect(icseRes.body.data.questions.length).toBe(4);
    expect(icseRes.body.data.questions.every((q) => q.board === 'ICSE' && q.subject === 'Physics')).toBe(true);
  });

  it('executes full dynamic test lifecycle: start -> autoSave -> submit (server-side scoring + explanations) -> history -> IDOR protection', async () => {
    const startRes = await request(app)
      .post('/api/v1/quizzes/dynamic/start')
      .set('Authorization', `Bearer ${studentAuth.token}`)
      .send({
        board: 'CBSE',
        classLevel: '10',
        subject: 'Science',
        chapter: 'Electricity',
        questionCount: 4,
        duration: 15,
        negativeMarking: true,
        negativeMarksPerQuestion: 0.5
      });

    expect(startRes.statusCode).toBe(201);
    const { attempt, questions } = startRes.body.data;
    expect(questions.length).toBe(4);
    expect(questions[0].explanation).toBeUndefined();
    expect(questions[0].options[0].isCorrect).toBeUndefined();

    // Fetch real answers from DB only inside test to verify accurate server scoring
    const dbQuestions = await Question.find({ _id: { $in: questions.map((q) => q._id) } }).lean();
    const answers = {};
    // Answer Q0 & Q1 correctly, Q2 wrongly, leave Q3 skipped
    const q0Correct = dbQuestions.find((d) => d._id.toString() === questions[0]._id).options.find((o) => o.isCorrect);
    const q1Correct = dbQuestions.find((d) => d._id.toString() === questions[1]._id).options.find((o) => o.isCorrect);
    const q2Wrong = dbQuestions.find((d) => d._id.toString() === questions[2]._id).options.find((o) => !o.isCorrect);

    answers[questions[0]._id] = [q0Correct._id.toString()];
    answers[questions[1]._id] = [q1Correct._id.toString()];
    answers[questions[2]._id] = [q2Wrong._id.toString()];

    const saveRes = await request(app)
      .put(`/api/v1/quizzes/attempts/${attempt._id}/save`)
      .set('Authorization', `Bearer ${studentAuth.token}`)
      .send({ currentQuestionIndex: 2, answers });
    expect(saveRes.statusCode).toBe(200);

    // Second student CANNOT access or submit first student's attempt (IDOR check)
    const idorView = await request(app)
      .get(`/api/v1/quizzes/attempts/${attempt._id}`)
      .set('Authorization', `Bearer ${otherStudentAuth.token}`);
    expect(idorView.statusCode).toBe(403);

    const idorSubmit = await request(app)
      .post(`/api/v1/quizzes/attempts/${attempt._id}/submit`)
      .set('Authorization', `Bearer ${otherStudentAuth.token}`);
    expect(idorSubmit.statusCode).toBe(403);

    // Submit by owner
    const submitRes = await request(app)
      .post(`/api/v1/quizzes/attempts/${attempt._id}/submit`)
      .set('Authorization', `Bearer ${studentAuth.token}`)
      .send({ answers });

    expect(submitRes.statusCode).toBe(200);
    const resData = submitRes.body.data;
    expect(resData.correctAnswers).toBe(2);
    expect(resData.wrongAnswers).toBe(1);
    expect(resData.skipped).toBe(1);
    expect(resData.review.length).toBe(4);
    expect(resData.review[0].explanation).toBeTruthy();
    expect(resData.review[0].correctAnswerText).toBeTruthy();
    expect(resData.topicBreakdown.length).toBeGreaterThanOrEqual(1);
    expect(resData.difficultyBreakdown.length).toBeGreaterThanOrEqual(1);

    // Expected marks = marks(Q0) + marks(Q1) - 0.5
    const q0Marks = dbQuestions.find((d) => d._id.toString() === questions[0]._id).marks;
    const q1Marks = dbQuestions.find((d) => d._id.toString() === questions[1]._id).marks;
    expect(resData.marks).toBe(Number((q0Marks + q1Marks - 0.5).toFixed(2)));

    // Fetch result endpoint (owner ok, other student 403)
    const resultRes = await request(app)
      .get(`/api/v1/quizzes/attempts/${attempt._id}/result`)
      .set('Authorization', `Bearer ${studentAuth.token}`);
    expect(resultRes.statusCode).toBe(200);
    expect(resultRes.body.data.marks).toBe(resData.marks);

    const idorResult = await request(app)
      .get(`/api/v1/quizzes/attempts/${attempt._id}/result`)
      .set('Authorization', `Bearer ${otherStudentAuth.token}`);
    expect(idorResult.statusCode).toBe(403);

    // Attempt history
    const histRes = await request(app)
      .get('/api/v1/quizzes/attempts/history')
      .set('Authorization', `Bearer ${studentAuth.token}`);
    expect(histRes.statusCode).toBe(200);
    expect(histRes.body.data.some((a) => a._id === attempt._id)).toBe(true);

    // Other student history should NOT include student 1's attempt
    const otherHist = await request(app)
      .get('/api/v1/quizzes/attempts/history')
      .set('Authorization', `Bearer ${otherStudentAuth.token}`);
    expect(otherHist.statusCode).toBe(200);
    expect(otherHist.body.data.length).toBe(0);
  });

  it('supports published Quiz lifecycle, Teacher analytics, Student Assignments, Course Progress, and Exam IDOR checks', async () => {
    // Published quiz listing
    const quizzesRes = await request(app)
      .get('/api/v1/quizzes?board=CBSE')
      .set('Authorization', `Bearer ${studentAuth.token}`);
    expect(quizzesRes.statusCode).toBe(200);
    expect(quizzesRes.body.data.length).toBeGreaterThanOrEqual(2);
    const quizId = quizzesRes.body.data[0]._id;

    // Student quiz questions MUST strip answers; Teacher sees full answers
    const stuQs = await request(app)
      .get(`/api/v1/quizzes/${quizId}/questions`)
      .set('Authorization', `Bearer ${studentAuth.token}`);
    expect(stuQs.statusCode).toBe(200);
    expect(stuQs.body.data[0].options[0].isCorrect).toBeUndefined();
    expect(stuQs.body.data[0].explanation).toBeUndefined();

    const teachQs = await request(app)
      .get(`/api/v1/quizzes/${quizId}/questions`)
      .set('Authorization', `Bearer ${teacherAuth.token}`);
    expect(teachQs.statusCode).toBe(200);
    expect(teachQs.body.data[0].explanation).toBeTruthy();

    // Start -> Submit quiz
    const startQ = await request(app)
      .post(`/api/v1/quizzes/${quizId}/start`)
      .set('Authorization', `Bearer ${studentAuth.token}`);
    expect(startQ.statusCode).toBe(200);
    expect(startQ.body.data.questions[0].options[0].isCorrect).toBeUndefined();

    const subQ = await request(app)
      .post(`/api/v1/quizzes/${quizId}/submit`)
      .set('Authorization', `Bearer ${studentAuth.token}`)
      .send({ answers: {} });
    expect(subQ.statusCode).toBe(200);
    expect(subQ.body.data.skipped).toBe(startQ.body.data.questions.length);

    // Teacher analytics
    const analyticsRes = await request(app)
      .get(`/api/v1/quizzes/${quizId}/analytics`)
      .set('Authorization', `Bearer ${teacherAuth.token}`);
    expect(analyticsRes.statusCode).toBe(200);
    expect(analyticsRes.body.data.submittedAttempts).toBe(1);

    // Student enrolled assignments (previously hardcoded to [])
    const stuAssignRes = await request(app)
      .get('/api/v1/student/assignments')
      .set('Authorization', `Bearer ${studentAuth.token}`);
    expect(stuAssignRes.statusCode).toBe(200);
    expect(stuAssignRes.body.data.length).toBeGreaterThanOrEqual(2);

    // Teacher update & delete assignment endpoints
    const assignment = await Assignment.findOne().lean();
    const updAssign = await request(app)
      .put(`/api/v1/assignments/${assignment._id}`)
      .set('Authorization', `Bearer ${teacherAuth.token}`)
      .send({ title: 'Updated Practice Sheet' });
    expect(updAssign.statusCode).toBe(200);
    expect(updAssign.body.data.title).toBe('Updated Practice Sheet');

    // Course progress (real lesson count denominator)
    const course = await Course.findOne({ board: 'CBSE', classLevel: '10' }).lean();
    const lessonsRes = await request(app)
      .get(`/api/v1/lessons/course/${course._id}`)
      .set('Authorization', `Bearer ${studentAuth.token}`);
    expect(lessonsRes.statusCode).toBe(200);
    expect(lessonsRes.body.data.length).toBeGreaterThanOrEqual(1);

    const progRes = await request(app)
      .post(`/api/v1/progress/lesson/${lessonsRes.body.data[0]._id}`)
      .set('Authorization', `Bearer ${studentAuth.token}`)
      .send({ courseId: course._id });
    expect(progRes.statusCode).toBe(200);
    expect(progRes.body.data.completionPercentage).toBeGreaterThan(0);

    // Exam start + IDOR submit check
    const exam = await Exam.findOne({ status: 'published' }).lean();
    const examStart = await request(app)
      .post(`/api/v1/exams/${exam._id}/start`)
      .set('Authorization', `Bearer ${studentAuth.token}`);
    expect(examStart.statusCode).toBe(201);
    const examAttemptId = examStart.body.data.attempt._id;

    const examIdor = await request(app)
      .post(`/api/v1/exams/${exam._id}/submit`)
      .set('Authorization', `Bearer ${otherStudentAuth.token}`)
      .send({ attemptId: examAttemptId });
    expect(examIdor.statusCode).toBe(403);

    // Verify ObjectId validation returns 400 not 500
    const badIdRes = await request(app)
      .get('/api/v1/quizzes/not-a-valid-id')
      .set('Authorization', `Bearer ${studentAuth.token}`);
    expect(badIdRes.statusCode).toBe(400);

    // Chapter CRUD by teacher
    const newCh = await request(app)
      .post(`/api/v1/courses/${course._id}/chapters`)
      .set('Authorization', `Bearer ${teacherAuth.token}`)
      .send({ title: 'Statistics', sequenceNumber: 99 });
    expect(newCh.statusCode).toBe(201);
    expect(await Chapter.findById(newCh.body.data._id)).toBeTruthy();

    // Student cannot create course
    const stuCourse = await request(app)
      .post('/api/v1/courses')
      .set('Authorization', `Bearer ${studentAuth.token}`)
      .send({ title: 'Nope', description: 'Nope' });
    expect(stuCourse.statusCode).toBe(403);

    // Cleanup valid reference check
    expect(mongoose.Types.ObjectId.isValid(quizId)).toBe(true);
  });
});
