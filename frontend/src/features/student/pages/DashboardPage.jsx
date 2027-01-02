import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiBookOpen, FiCheckCircle, FiClock, FiStar, FiZap, FiArrowRight,
  FiCalendar, FiAward,
} from 'react-icons/fi';
import DashboardHeader from '../components/DashboardHeader';
import StatCard from '../components/StatCard';
import CourseCard from '../components/CourseCard';
import ChartCard from '../components/ChartCard';
import ProgressCard from '../components/ProgressCard';
import QuizResultCard from '../components/QuizResultCard';
import ProfileCard from '../components/ProfileCard';
import Button from '../../../components/Button/Button';
import { courseApi } from '../../../services/courseApi';
import { analyticsApi } from '../../Analytics/services/analyticsApi';
import { useAuth } from '../../../contexts/AuthContext';

const SUBJECT_COLORS = [
  { color: 'bg-indigo-600', bg: 'bg-indigo-50' },
  { color: 'bg-emerald-600', bg: 'bg-emerald-50' },
  { color: 'bg-purple-600', bg: 'bg-purple-50' },
  { color: 'bg-amber-500', bg: 'bg-amber-50' },
];

const DashboardPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [courses, setCourses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [studyTime, setStudyTime] = useState([]);
  const [quizHistory, setQuizHistory] = useState([]);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      setLoading(true);
      try {
        const [dashRes, subRes, timeRes, quizRes, myCoursesRes, allCoursesRes] = await Promise.allSettled([
          analyticsApi.getDashboardSummary(),
          analyticsApi.getSubjectAnalytics(),
          analyticsApi.getStudyTimeAnalytics(),
          analyticsApi.getQuizHistory(),
          courseApi.getMyCourses(),
          courseApi.getAllCourses({ limit: 4 }),
        ]);

        if (!active) return;

        if (dashRes.status === 'fulfilled') setStats(dashRes.value?.data?.data ?? null);
        if (subRes.status === 'fulfilled') {
          const list = subRes.value?.data?.data;
          setSubjects(Array.isArray(list) ? list : []);
        }
        if (timeRes.status === 'fulfilled') {
          const list = timeRes.value?.data?.data;
          setStudyTime(
            Array.isArray(list)
              ? list.map((d, idx, arr) => {
                  const dt = new Date(d._id);
                  return {
                    label: Number.isNaN(dt.getTime()) ? String(d._id) : dt.toLocaleDateString('en-US', { weekday: 'short' }),
                    value: Math.round(Number(d.minutes || 0)),
                    active: idx === arr.length - 1,
                  };
                })
              : []
          );
        }
        if (quizRes.status === 'fulfilled') {
          const list = quizRes.value?.data?.data;
          setQuizHistory(Array.isArray(list) ? list : []);
        }

        const enrolledRaw = myCoursesRes.status === 'fulfilled'
          ? myCoursesRes.value?.data?.data?.courses ?? myCoursesRes.value?.data?.data ?? []
          : [];
        const catalogRaw = allCoursesRes.status === 'fulfilled'
          ? allCoursesRes.value?.data?.data?.courses ?? allCoursesRes.value?.data?.data ?? []
          : [];

        const preferred = Array.isArray(enrolledRaw) && enrolledRaw.length > 0 ? enrolledRaw : catalogRaw;
        setCourses(Array.isArray(preferred) ? preferred.slice(0, 4) : []);
      } catch (err) {
        console.error('Failed loading student dashboard', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const firstName = (user?.fullName || user?.name || 'Student').split(' ')[0];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto pb-16 space-y-8">
      <DashboardHeader
        title={`Welcome back, ${firstName}!`}
        subtitle="Master CBSE & ICSE chapters with adaptive tests, structured courses, and instant analytics."
      />

      {/* BYJU'S / Physics Wallah style Dynamic Test Engine Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-purple-700 to-indigo-800 text-white p-6 sm:p-8 shadow-lg shadow-indigo-900/15">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-indigo-100 text-xs font-bold uppercase tracking-wider mb-3">
              <FiZap className="text-amber-300" /> Dynamic Test Engine
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-2">
              Build a Custom Randomized Practice Test
            </h2>
            <p className="text-indigo-100 text-sm sm:text-base">
              Pick your Board (CBSE / ICSE), Class, Subject, Chapter, and Difficulty to practice fresh questions with instant solutions.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/student/quizzes"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm shadow-md transition-colors"
            >
              Start Dynamic Test <FiArrowRight />
            </Link>
            <Link
              to="/student/quizzes?tab=history"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm transition-colors"
            >
              Attempt History
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Enrolled Courses"
          value={loading ? '—' : stats?.totalCourses ?? courses.length}
          icon={<FiBookOpen />}
          colorClass="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          title="Completed Lessons"
          value={loading ? '—' : stats?.completedLessons ?? 0}
          icon={<FiCheckCircle />}
          colorClass="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Quiz Avg. Score"
          value={loading ? '—' : `${Math.round(Number(stats?.averageScore ?? 0))}%`}
          icon={<FiStar />}
          colorClass="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Learning Hours"
          value={loading ? '—' : `${stats?.learningHours ?? 0}h`}
          icon={<FiClock />}
          colorClass="bg-purple-50 text-purple-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
        <div className="lg:col-span-2 space-y-8">
          {/* Courses */}
          <div>
            <div className="flex justify-between items-end mb-4">
              <h2 className="text-xl font-extrabold text-slate-900">Your Learning Tracks</h2>
              <Link to="/student/courses" className="text-indigo-600 text-sm font-bold hover:underline">
                View All Courses
              </Link>
            </div>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {[1, 2].map((i) => (
                  <div key={i} className="h-64 rounded-2xl bg-slate-100 animate-pulse" />
                ))}
              </div>
            ) : courses.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                <FiBookOpen className="mx-auto text-4xl text-slate-300 mb-3" />
                <p className="font-bold text-slate-800">No courses found yet</p>
                <p className="text-sm text-slate-500 mt-1 mb-4">Explore available CBSE &amp; ICSE courses or start a practice test right away.</p>
                <Link to="/student/classes">
                  <Button>Browse Classes &amp; Boards</Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {courses.slice(0, 2).map((item) => {
                  const course = item.course || item;
                  return (
                    <CourseCard
                      key={course._id}
                      courseId={course._id}
                      title={course.title}
                      board={course.board}
                      subject={course.subject || course.subjectRef?.name || 'Subject'}
                      thumbnail={course.thumbnail}
                      progress={item.progressPercentage ?? course.progress ?? 0}
                      completedChapters={item.completedChapters ?? 0}
                      totalChapters={course.totalChapters ?? course.chapters?.length ?? 0}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* Weekly Activity + Subject Mastery */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <ChartCard title="Weekly Activity" data={studyTime} />
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col">
              <h3 className="font-bold text-slate-900 mb-5">Subject Progress</h3>
              {subjects.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-sm text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200 p-6 text-center">
                  Attempt quizzes to unlock subject mastery tracking.
                </div>
              ) : (
                <div className="space-y-4">
                  {subjects.slice(0, 4).map((sub, idx) => {
                    const palette = SUBJECT_COLORS[idx % SUBJECT_COLORS.length];
                    return (
                      <ProgressCard
                        key={`${sub.subject}-${idx}`}
                        subject={sub.subject}
                        percentage={Math.round(Number(sub.averageScore || 0))}
                        color={palette.color}
                        bg={palette.bg}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Recent Quiz Attempts */}
          <div>
            <div className="flex justify-between items-end mb-4">
              <h2 className="text-xl font-extrabold text-slate-900">Recent Quizzes</h2>
              <Link to="/student/quizzes?tab=history" className="text-indigo-600 text-sm font-bold hover:underline">
                View History
              </Link>
            </div>
            {quizHistory.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center">
                <p className="font-bold text-slate-800 mb-1">No test attempts yet</p>
                <p className="text-sm text-slate-500 mb-4">Launch your first randomized chapter test to see instant scoring &amp; review.</p>
                <Link to="/student/quizzes">
                  <Button>Take Your First Test</Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {quizHistory.slice(0, 4).map((attempt) => {
                  const target = attempt._id
                    ? `/student/quiz/result/${attempt._id}`
                    : attempt.quizRef?._id
                      ? `/student/quiz/${attempt.quizRef._id}/result`
                      : '/student/quizzes?tab=history';

                  let score;
                  let total;
                  if (attempt.marks !== undefined && attempt.maximumMarks !== undefined) {
                    score = attempt.marks;
                    total = attempt.maximumMarks;
                  } else if (attempt.score !== undefined && attempt.totalMarks !== undefined) {
                    score = attempt.score;
                    total = attempt.totalMarks;
                  } else if (attempt.correctAnswers !== undefined && attempt.totalQuestions !== undefined) {
                    score = attempt.correctAnswers;
                    total = attempt.totalQuestions;
                  }

                  return (
                    <QuizResultCard
                      key={attempt._id || attempt.attemptId}
                      title={attempt.quizRef?.title || attempt.title || 'Practice Test'}
                      subject={attempt.subject || attempt.quizRef?.subject || 'Quiz'}
                      score={score}
                      total={total}
                      percentage={attempt.percentage}
                      date={attempt.createdAt ? new Date(attempt.createdAt).toLocaleDateString() : ''}
                      to={target}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          <ProfileCard stats={stats} />

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <FiCalendar className="text-indigo-600" /> Quick Shortcuts
            </h3>
            <Link
              to="/student/assignments"
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-indigo-50 text-sm font-semibold text-slate-700 hover:text-indigo-700 transition-colors"
            >
              <span>My Assignments</span>
              <FiArrowRight />
            </Link>
            <Link
              to="/student/ai-tutor"
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-indigo-50 text-sm font-semibold text-slate-700 hover:text-indigo-700 transition-colors"
            >
              <span>AI Doubt Solver</span>
              <FiArrowRight />
            </Link>
            <Link
              to="/student/leaderboard"
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-indigo-50 text-sm font-semibold text-slate-700 hover:text-indigo-700 transition-colors"
            >
              <span className="flex items-center gap-2"><FiAward className="text-amber-500" /> Leaderboard</span>
              <FiArrowRight />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
