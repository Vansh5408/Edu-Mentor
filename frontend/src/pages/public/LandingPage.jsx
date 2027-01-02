import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiArrowRight,
  FiAward,
  FiBookOpen,
  FiCheckCircle,
  FiClock,
  FiLayers,
  FiMonitor,
  FiPlayCircle,
  FiShield,
  FiTrendingUp,
  FiUsers,
  FiZap,
} from 'react-icons/fi';
import { FaCalculator, FaFlask, FaAtom } from 'react-icons/fa';
import Navbar from '../../components/home/Navbar';
import Footer from '../../components/home/Footer';
import SectionHeading from '../../components/home/SectionHeading';
import ClassCard from '../../components/home/ClassCard';
import SubjectCard from '../../components/home/SubjectCard';
import CourseCard from '../../components/home/CourseCard';
import FeatureCard from '../../components/home/FeatureCard';
import TestimonialCard from '../../components/home/TestimonialCard';
import FAQAccordion from '../../components/home/FAQAccordion';
import { courseApi } from '../../services/courseApi';

const CLASSES_DATA = {
  CBSE: [
    { num: 6, subjects: ['Mathematics', 'Science', 'English', 'Social Science'] },
    { num: 7, subjects: ['Mathematics', 'Science', 'English', 'Social Science'] },
    { num: 8, subjects: ['Mathematics', 'Science', 'English', 'Computer Science'] },
    { num: 9, subjects: ['Mathematics', 'Science', 'English', 'Social Science'] },
    { num: 10, subjects: ['Mathematics', 'Science', 'English', 'Social Science'] },
    { num: 11, subjects: ['Physics', 'Chemistry', 'Mathematics', 'Biology'] },
    { num: 12, subjects: ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'CS'] },
  ],
  ICSE: [
    { num: 6, subjects: ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English'] },
    { num: 7, subjects: ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'History'] },
    { num: 8, subjects: ['Mathematics', 'Physics', 'Chemistry', 'Computer Applications'] },
    { num: 9, subjects: ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English'] },
    { num: 10, subjects: ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer'] },
    { num: 11, subjects: ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'ISC English'] },
    { num: 12, subjects: ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'Computer'] },
  ],
};

const SUBJECTS = [
  { name: 'Mathematics', icon: <FaCalculator />, color: 'bg-indigo-500', countLabel: 'Algebra, Calculus & Geometry' },
  { name: 'Physics', icon: <FaAtom />, color: 'bg-blue-500', countLabel: 'Mechanics, Optics & Waves' },
  { name: 'Chemistry', icon: <FaFlask />, color: 'bg-emerald-500', countLabel: 'Organic, Inorganic & Physical' },
  { name: 'Science', icon: <FiZap />, color: 'bg-purple-500', countLabel: 'Classes 6–10 Foundation' },
  { name: 'Biology', icon: <FiLayers />, color: 'bg-orange-500', countLabel: 'Genetics, Cells & Physiology' },
  { name: 'Computer Science', icon: <FiMonitor />, color: 'bg-violet-500', countLabel: 'Python, Logic & Databases' },
  { name: 'English', icon: <FiBookOpen />, color: 'bg-amber-500', countLabel: 'Grammar & Literature' },
  { name: 'Social Science', icon: <FiAward />, color: 'bg-red-500', countLabel: 'History, Civics & Geography' },
];

const FEATURES = [
  {
    title: 'Board-Aligned Curriculum',
    description: 'Dedicated CBSE and ICSE tracks structured by class, subject, and chapter with clear progression.',
    icon: <FiBookOpen />,
  },
  {
    title: 'Randomized Mock Tests',
    description: 'Pick your board, class, subject, chapter, and difficulty to generate a fresh MCQ set every attempt.',
    icon: <FiZap />,
  },
  {
    title: 'Instant Score & Solutions',
    description: 'Automatic server-side grading with chapter accuracy breakdown and step-by-step explanations.',
    icon: <FiTrendingUp />,
  },
  {
    title: 'Distraction-Free Exam Mode',
    description: 'Real countdown timer, question palette, mark-for-review flags, and safe submission workflow.',
    icon: <FiClock />,
  },
  {
    title: 'Role-Based Workspaces',
    description: 'Tailored dashboards for Students, Teachers managing question banks, and Admins overseeing analytics.',
    icon: <FiShield />,
  },
  {
    title: 'Expert Educator Guidance',
    description: 'Teachers craft high-yield lessons, assignments, and verified MCQs across core school subjects.',
    icon: <FiUsers />,
  },
];

const TESTIMONIALS = [
  {
    name: 'Aarav Sharma',
    cls: '10',
    board: 'CBSE',
    rating: 5,
    feedback: 'Chapter-wise randomized tests in Maths and Science helped me stop memorizing questions and truly understand concepts before boards.',
  },
  {
    name: 'Ananya Nair',
    cls: '12',
    board: 'ICSE',
    rating: 5,
    feedback: 'Having separate ICSE Physics and Chemistry practice tests with instant explanations saved me hours of revision every week.',
  },
  {
    name: 'Rohan Kulkarni',
    cls: '9',
    board: 'CBSE',
    rating: 5,
    feedback: 'The live countdown timer and question navigator feel just like real exams, and my accuracy climbed from 68% to 91%.',
  },
];

const FAQS = [
  {
    question: 'Which boards and classes does EduMentor support?',
    answer: 'EduMentor supports both CBSE and ICSE curricula for Classes 6 through 12 across Mathematics, Physics, Chemistry, Biology, Science, English, Social Science, and Computer Science.',
  },
  {
    question: 'How does the Dynamic Test Engine work?',
    answer: 'Choose your board (CBSE or ICSE), class, subject, chapter, difficulty level (easy, medium, hard, or mixed), and number of questions. Our backend pulls a randomized, non-duplicate set directly from the indexed MongoDB question bank.',
  },
  {
    question: 'Are answers protected during an active test?',
    answer: 'Yes. Correct answers and explanations are stripped server-side while a test is in progress, and only unlocked after you submit your attempt for grading.',
  },
  {
    question: 'Can teachers create their own quizzes and questions?',
    answer: 'Absolutely. Registered educators get a dedicated Teacher Dashboard to build courses, publish chapter-wise quizzes, add MCQs with explanations, and track cohort performance.',
  },
];

const SAMPLE_HERO_QUIZ = {
  board: 'CBSE',
  cls: 'Class 10',
  subject: 'Science',
  question: 'Which organelle is known as the powerhouse of the cell?',
  options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi Apparatus'],
  correctIndex: 1,
  explanation: 'Mitochondria generate ATP through cellular respiration, supplying chemical energy to the cell.',
};

const LandingPage = () => {
  const [selectedBoard, setSelectedBoard] = useState('CBSE');
  const [selectedOption, setSelectedOption] = useState(null);
  const [courses, setCourses] = useState([]);
  const [coursesLoaded, setCoursesLoaded] = useState(false);
  const [coursesError, setCoursesError] = useState('');

  useEffect(() => {
    let active = true;
    const loadFeaturedCourses = async () => {
      try {
        setCoursesError('');
        const res = await courseApi.getAllCourses({ limit: 3 });
        const payload = res.data?.data ?? res.data;
        const list = Array.isArray(payload?.courses)
          ? payload.courses
          : Array.isArray(payload)
            ? payload
            : [];
        if (active) {
          setCourses(list.slice(0, 3));
        }
      } catch (err) {
        if (active) {
          setCourses([]);
          setCoursesError(err?.response?.data?.message || 'Featured courses are temporarily unavailable.');
        }
      } finally {
        if (active) setCoursesLoaded(true);
      }
    };
    loadFeaturedCourses();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="relative pt-28 pb-20 lg:pt-36 lg:pb-24 overflow-hidden bg-gradient-to-b from-indigo-50/90 via-white to-slate-50">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-violet-200/40 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-32 -left-24 w-96 h-96 bg-indigo-200/40 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 text-center lg:text-left">
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                >
                  <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-100/80 border border-indigo-200 text-indigo-800 text-xs font-bold uppercase tracking-wider mb-6">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    CBSE &amp; ICSE &bull; Classes 6 to 12
                  </span>

                  <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.08] mb-6">
                    Master Every Chapter with{' '}
                    <span className="text-gradient">Smart Mock Tests</span>
                  </h1>

                  <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed mb-8">
                    Structured courses, chapter-wise randomized quizzes, instant solutions, and deep analytics built for students aiming for top board scores.
                  </p>

                  {/* Board Quick Selector */}
                  <div className="inline-flex items-center p-1 bg-white rounded-xl border border-slate-200 shadow-sm mb-8">
                    {['CBSE', 'ICSE'].map((board) => (
                      <button
                        key={board}
                        type="button"
                        onClick={() => setSelectedBoard(board)}
                        className={`px-5 py-2 rounded-lg text-sm font-bold transition-all ${
                          selectedBoard === board
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {board} Track
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                    <Link
                      to="/student/quizzes"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-base shadow-lg shadow-indigo-500/25 transition-all"
                    >
                      <FiPlayCircle size={20} />
                      <span>Take Free Practice Test</span>
                    </Link>
                    <Link
                      to={`/courses?board=${selectedBoard}`}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-base border border-slate-200 shadow-sm transition-all"
                    >
                      <span>Explore {selectedBoard} Courses</span>
                      <FiArrowRight />
                    </Link>
                  </div>

                  <div className="mt-10 pt-8 border-t border-slate-200/80 grid grid-cols-2 sm:grid-cols-4 gap-6">
                    <div>
                      <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">10K+</p>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">Active Learners</p>
                    </div>
                    <div>
                      <p className="text-2xl sm:text-3xl font-extrabold text-indigo-600">2 Boards</p>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">CBSE &amp; ICSE</p>
                    </div>
                    <div>
                      <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">6–12</p>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">Classes Covered</p>
                    </div>
                    <div>
                      <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600">95%</p>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">Accuracy Boost</p>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Interactive Quiz Preview Card */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.1 }}
                className="lg:col-span-5"
              >
                <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-2xl shadow-indigo-200/50 border border-slate-200/90 relative">
                  <div className="flex items-center justify-between gap-2 mb-5 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">
                        {SAMPLE_HERO_QUIZ.board}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                        {SAMPLE_HERO_QUIZ.cls} &bull; {SAMPLE_HERO_QUIZ.subject}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                      <FiClock size={12} /> Live Preview
                    </span>
                  </div>

                  <p className="text-base font-bold text-slate-900 mb-4 leading-snug">
                    {SAMPLE_HERO_QUIZ.question}
                  </p>

                  <div className="space-y-2.5 mb-5">
                    {SAMPLE_HERO_QUIZ.options.map((opt, idx) => {
                      const isSelected = selectedOption === idx;
                      const isCorrect = idx === SAMPLE_HERO_QUIZ.correctIndex;
                      let stateClass =
                        'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40';
                      if (selectedOption !== null) {
                        if (isCorrect) {
                          stateClass = 'border-emerald-500 bg-emerald-50 text-emerald-800';
                        } else if (isSelected) {
                          stateClass = 'border-red-400 bg-red-50 text-red-700';
                        }
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSelectedOption(idx)}
                          className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-semibold flex items-center justify-between transition-all ${stateClass}`}
                        >
                          <span>
                            <span className="mr-2 font-bold opacity-70">
                              {String.fromCharCode(65 + idx)}.
                            </span>
                            {opt}
                          </span>
                          {selectedOption !== null && isCorrect && (
                            <FiCheckCircle className="text-emerald-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {selectedOption !== null ? (
                    <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-900 leading-relaxed mb-4">
                      <strong>Explanation:</strong> {SAMPLE_HERO_QUIZ.explanation}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 text-center mb-4">
                      Tap an option above to preview instant grading
                    </p>
                  )}

                  <Link
                    to="/student/quizzes"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-bold transition-colors"
                  >
                    Launch Full Dynamic Test Engine
                    <FiArrowRight />
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Class & Board Tracks */}
        <section className="py-20 bg-white border-t border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Structured Curriculum"
              title={`Explore ${selectedBoard} Classes 6–12`}
              subtitle="Switch boards anytime and jump straight into class-wise courses and chapter practice."
            />

            <div className="flex justify-center mb-10">
              <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200">
                {['CBSE', 'ICSE'].map((board) => (
                  <button
                    key={board}
                    type="button"
                    onClick={() => setSelectedBoard(board)}
                    className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
                      selectedBoard === board
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {board} Board
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {CLASSES_DATA[selectedBoard].map((cls) => (
                <ClassCard
                  key={`${selectedBoard}-${cls.num}`}
                  classNumber={cls.num}
                  subjects={cls.subjects}
                  board={selectedBoard}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Dynamic Test Engine Spotlight */}
        <section className="py-20 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <span className="inline-block px-3.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-bold uppercase tracking-widest mb-5">
                  Dynamic Test Engine
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight mb-5">
                  Build Custom Mock Tests in Seconds
                </h2>
                <p className="text-slate-300 text-base sm:text-lg leading-relaxed mb-8">
                  Filter questions by board, class, subject, chapter, and difficulty level. Our indexed MongoDB engine serves unique randomized sets with zero answer leakage during live attempts.
                </p>

                <ul className="space-y-4 mb-9">
                  {[
                    'Separate CBSE & ICSE question pools with difficulty tagging',
                    'Timed exam interface with navigator palette & review flags',
                    'Detailed post-submission solutions & chapter accuracy charts',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3 text-slate-200 text-sm sm:text-base">
                      <FiCheckCircle className="text-emerald-400 shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-4">
                  <Link
                    to="/student/quizzes"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm transition-colors shadow-lg"
                  >
                    Start Free Mock Test
                    <FiArrowRight />
                  </Link>
                  <Link
                    to="/register/student"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition-colors"
                  >
                    Create Student Account
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Board', value: 'CBSE / ICSE', hint: 'Exact syllabus match' },
                  { label: 'Class', value: 'Class 6–12', hint: 'Foundation to Boards' },
                  { label: 'Difficulty', value: 'Easy • Med • Hard', hint: 'Adaptive prep' },
                  { label: 'Integrity', value: 'Server Graded', hint: 'Zero answer leaks' },
                ].map((tile) => (
                  <div
                    key={tile.label}
                    className="rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm p-6"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-indigo-300 mb-2">
                      {tile.label}
                    </p>
                    <p className="text-lg sm:text-xl font-extrabold text-white mb-1">{tile.value}</p>
                    <p className="text-xs text-slate-400">{tile.hint}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Subjects */}
        <section className="py-20 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Core Subjects"
              title="Master Every Subject"
              subtitle="Jump straight into curated modules across STEM, languages, and humanities."
            />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {SUBJECTS.map((sub) => (
                <SubjectCard
                  key={sub.name}
                  name={sub.name}
                  icon={sub.icon}
                  color={sub.color}
                  countLabel={sub.countLabel}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Featured Courses from Live API */}
        <section className="py-20 bg-white border-t border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
              <SectionHeading
                eyebrow="Catalog"
                title="Featured Courses"
                subtitle="Explore structured chapters and lessons prepared by EduMentor educators."
                centered={false}
              />
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-50 text-indigo-700 font-bold text-sm hover:bg-indigo-100 transition-colors self-start md:self-auto"
              >
                View All Courses
                <FiArrowRight />
              </Link>
            </div>

            {!coursesLoaded ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="bg-slate-50 rounded-2xl border border-slate-200 h-72 animate-pulse" />
                ))}
              </div>
            ) : coursesError ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
                <p className="text-amber-900 font-semibold mb-2">{coursesError}</p>
                <p className="text-sm text-amber-800 mb-4">You can still browse the catalog or try again shortly.</p>
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700"
                >
                  Open Course Catalog <FiArrowRight />
                </Link>
              </div>
            ) : courses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {courses.map((course) => (
                  <CourseCard
                    key={course._id || course.id}
                    id={course._id || course.id}
                    title={course.title}
                    thumbnail={course.thumbnail}
                    board={course.board}
                    className={course.classLevel || course.classRef?.number || course.class}
                    subject={course.subject || course.subjectRef?.name}
                    chapterCount={course.totalChapters ?? course.chapters?.length ?? course.chapterCount ?? 0}
                    teacher={course.teacherRef?.fullName || course.instructor?.fullName || course.teacher?.fullName || 'EduMentor Faculty'}
                    rating={course.rating ?? 4.8}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center">
                <FiBookOpen className="mx-auto text-4xl text-slate-300 mb-3" />
                <h3 className="text-lg font-bold text-slate-900 mb-1">No featured courses published yet</h3>
                <p className="text-sm text-slate-600 mb-4">Browse the full catalog or launch a practice quiz right away.</p>
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700"
                >
                  Explore Catalog <FiArrowRight />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Features */}
        <section className="py-20 bg-slate-50 border-t border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Why EduMentor"
              title="Built for Measurable Progress"
              subtitle="Everything students, teachers, and academic admins need in one cohesive platform."
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {FEATURES.map((feat) => (
                <FeatureCard
                  key={feat.title}
                  icon={feat.icon}
                  title={feat.title}
                  description={feat.description}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-20 bg-white border-t border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Student Stories"
              title="Loved by CBSE & ICSE Learners"
              subtitle="See how structured practice and instant solutions boost exam confidence."
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((t) => (
                <TestimonialCard
                  key={t.name}
                  name={t.name}
                  cls={t.cls}
                  board={t.board}
                  rating={t.rating}
                  feedback={t.feedback}
                />
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-20 bg-slate-50 border-t border-slate-100">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="FAQs"
              title="Frequently Asked Questions"
              subtitle="Quick answers about boards, courses, mock tests, and teacher tools."
            />
            <div>
              {FAQS.map((faq) => (
                <FAQAccordion key={faq.question} question={faq.question} answer={faq.answer} />
              ))}
            </div>
          </div>
        </section>

        {/* Teacher CTA */}
        <section className="py-16 bg-white border-t border-slate-100">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl shadow-indigo-200/70">
              <div className="text-center md:text-left">
                <h2 className="text-2xl sm:text-3xl font-extrabold mb-3">
                  Are You a Passionate Educator?
                </h2>
                <p className="text-indigo-100 max-w-xl text-sm sm:text-base">
                  Create CBSE &amp; ICSE courses, author chapter-wise question banks, publish quizzes, and analyze student mastery effortlessly.
                </p>
              </div>
              <Link
                to="/register/teacher"
                className="shrink-0 inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white text-indigo-700 font-bold text-sm hover:bg-indigo-50 transition-colors shadow-md"
              >
                Join as a Teacher
                <FiArrowRight />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default LandingPage;
