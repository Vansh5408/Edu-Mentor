import { createBrowserRouter, RouterProvider, Outlet, Link, useSearchParams } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute';
import RoleGuard from '../components/RoleGuard/RoleGuard';
import { isPublicPath } from '../services/apiClient';
import StudentLayout from '../features/student/layouts/StudentLayout';
import { LearningProvider } from '../features/learning/contexts/LearningContext';
import { QuizProvider } from '../features/Quiz/contexts/QuizContext';
import { AnalyticsProvider } from '../features/Analytics/contexts/AnalyticsContext';
import { TeacherProvider } from '../features/teacher/contexts/TeacherContext';
import { AdminProvider } from '../features/admin/contexts/AdminContext';
import { NotificationProvider } from '../features/Notifications/contexts/NotificationContext';
import { AssignmentProvider } from '../features/assignments/contexts/AssignmentContext';
import { CertificateProvider } from '../features/certificates/contexts/CertificateContext';
import { AiProvider } from '../features/ai/contexts/AiContext';
import { LiveClassProvider } from '../features/live/contexts/LiveClassContext';
import { GamificationProvider } from '../features/gamification/contexts/GamificationContext';
import { ParentProvider } from '../features/parent/contexts/ParentContext';
import { CommunityProvider } from '../context/CommunityContext';
import { PaymentProvider } from '../context/PaymentContext';
import { LanguageProvider } from '../context/LanguageContext';
import { AccessibilityProvider } from '../context/AccessibilityContext';
import { SecurityProvider } from '../context/SecurityContext';

import React, { Suspense, useEffect } from 'react';
import UnauthorizedPage from '../pages/public/UnauthorizedPage';


const LandingPage = React.lazy(() => import('../pages/public/LandingPage'));
const AboutPage = React.lazy(() => import('../pages/public/AboutPage'));
const ContactPage = React.lazy(() => import('../pages/public/ContactPage'));
const CoursesPreviewPage = React.lazy(() => import('../pages/public/CoursesPreviewPage'));
const BlogPage = React.lazy(() => import('../pages/public/BlogPage'));
const FAQPage = React.lazy(() => import('../pages/public/FAQPage'));
const AnnouncementsPage = React.lazy(() => import('../pages/public/AnnouncementsPage'));


const CMSDashboard = React.lazy(() => import('../features/admin/pages/cms/CMSDashboard'));


const TenantDashboard = React.lazy(() => import('../features/admin/pages/tenant/TenantDashboard'));
const TenantSettings = React.lazy(() => import('../features/admin/pages/tenant/TenantSettings'));


const QuestionBankPage = React.lazy(() => import('../features/admin/pages/exam/QuestionBankPage'));
const ExamManagerPage = React.lazy(() => import('../features/admin/pages/exam/ExamManagerPage'));


const TeacherProctorDashboard = React.lazy(() => import('../features/admin/pages/proctoring/TeacherProctorDashboard'));
const AuditReportPage = React.lazy(() => import('../features/admin/pages/proctoring/AuditReportPage'));
const ProctoringSettings = React.lazy(() => import('../features/admin/pages/proctoring/ProctoringSettings'));


const CareerDashboard = React.lazy(() => import('../features/student/pages/career/CareerDashboard'));
const CareerExplorer = React.lazy(() => import('../features/student/pages/career/CareerExplorer'));
const CareerAssessment = React.lazy(() => import('../features/student/pages/career/CareerAssessment'));
const ResumeBuilder = React.lazy(() => import('../features/student/pages/career/ResumeBuilder'));
import { CollegeExplorer, Scholarships, InterviewPreparation, InternshipTracker, SkillGapAnalysis, CareerAnalytics, CareerRoadmap } from '../features/student/pages/career/CareerPlaceholders';


const ContentStudio = React.lazy(() => import('../features/teacher/pages/studio/ContentStudio'));
const LessonEditor = React.lazy(() => import('../features/teacher/pages/studio/LessonEditor'));
import { CourseBuilder, MediaLibrary, TemplateManager, VersionHistory, ReviewDashboard, PublishingQueue, ReusableLibrary } from '../features/teacher/pages/studio/StudioPlaceholders';


const AICopilotDashboard = React.lazy(() => import('../features/ai/pages/AICopilotDashboard'));
const PromptLibrary = React.lazy(() => import('../features/ai/pages/PromptLibrary'));
import { ConversationHistory, AIWorkflowCenter, AIUsageAnalytics, AISettings } from '../features/ai/pages/AIPlaceholders';


const APIKeys = React.lazy(() => import('../features/developer/pages/APIKeys'));
const WebhookManager = React.lazy(() => import('../features/developer/pages/WebhookManager'));
import { DeveloperPortal, IntegrationHub, PluginMarketplace } from '../features/developer/pages/DeveloperPlaceholders';


const ExecutiveDashboard = React.lazy(() => import('../features/Analytics/pages/ExecutiveDashboard'));
const ReportBuilder = React.lazy(() => import('../features/Analytics/pages/ReportBuilder'));
import { BusinessIntelligenceCenter, ReportHistory, MetricsExplorer as AnalyticsMetrics, RealTimeAnalytics, PipelineMonitor, KPIManagement } from '../features/Analytics/pages/AnalyticsPlaceholders';


const OperationsDashboard = React.lazy(() => import('../features/operations/pages/OperationsDashboard'));
const SystemHealth = React.lazy(() => import('../features/operations/pages/SystemHealth'));
const IncidentCenter = React.lazy(() => import('../features/operations/pages/IncidentCenter'));
import { MetricsExplorer, ServiceStatus, AlertManager, BackupCenter, CapacityPlanning, ErrorLogs } from '../features/operations/pages/OperationsPlaceholders';


const ChatDashboard = React.lazy(() => import('../features/communication/pages/ChatDashboard'));
const VirtualClassroom = React.lazy(() => import('../features/communication/pages/VirtualClassroom'));
import { Whiteboard, ClassRecordings, ModerationDashboard } from '../features/communication/pages/CommunicationPlaceholders';


const DigitalLibrary = React.lazy(() => import('../features/library/pages/DigitalLibrary'));
const ResourceExplorer = React.lazy(() => import('../features/library/pages/ResourceExplorer'));
import { MyCollections, UploadCenter, KnowledgeBase } from '../features/library/pages/LibraryPlaceholders';


const GamificationDashboard = React.lazy(() => import('../features/gamification/pages/GamificationDashboard'));
const AchievementCenter = React.lazy(() => import('../features/gamification/pages/AchievementCenter'));
import { ChallengeCenter, RewardMarketplace } from '../features/gamification/pages/GamificationPlaceholders';


const PersonalizedDashboard = React.lazy(() => import('../features/personalization/pages/PersonalizedDashboard'));
const SkillAnalysis = React.lazy(() => import('../features/personalization/pages/SkillAnalysis'));
import { KnowledgeGapReport, SmartRevisionPlanner } from '../features/personalization/pages/PersonalizationPlaceholders';


const TeacherAIDashboard = React.lazy(() => import('../features/teacher-ai/pages/TeacherAIDashboard'));
const SmartGradingCenter = React.lazy(() => import('../features/teacher-ai/pages/SmartGradingCenter'));
import { RubricManager, AssessmentInsights } from '../features/teacher-ai/pages/TeacherAIPlaceholders';


const SupportCenter = React.lazy(() => import('../features/support/pages/SupportCenter'));
const AgentDashboard = React.lazy(() => import('../features/support/pages/AgentDashboard'));
import { CustomerSuccessDashboard, FeedbackCenter } from '../features/support/pages/SupportPlaceholders';


const OrganizationDashboard = React.lazy(() => import('../features/iam/pages/OrganizationDashboard'));
const RoleManager = React.lazy(() => import('../features/iam/pages/RoleManager'));
import { SSOConfiguration, AccessAudit, PolicyManagement, UserGroupManagement } from '../features/iam/pages/IAMPlaceholders';


const FinanceDashboard = React.lazy(() => import('../features/finance/pages/FinanceDashboard'));
const InvoiceCenter = React.lazy(() => import('../features/finance/pages/InvoiceCenter'));
import { ExpenseManagement, BudgetPlanner, RevenueAnalytics, FinancialReports } from '../features/finance/pages/FinancePlaceholders';


const HRDashboard = React.lazy(() => import('../features/hr/pages/HRDashboard'));
const AttendanceCenter = React.lazy(() => import('../features/hr/pages/AttendanceCenter'));
const PerformanceReviews = React.lazy(() => import('../features/hr/pages/PerformanceReviews'));
import { EmployeeDirectory, TeacherManagement, TrainingCenter, RecruitmentDashboard } from '../features/hr/pages/HRPlaceholders';


const StudentInformation = React.lazy(() => import('../features/erp/pages/StudentInformation'));
const AttendanceDashboard = React.lazy(() => import('../features/erp/pages/AttendanceDashboard'));
const FeeDashboard = React.lazy(() => import('../features/erp/pages/FeeDashboard'));
import { Timetable, SchoolCalendar, LeaveManagement, ParentMeetings, AcademicRecords, BehaviorRecords, Announcements } from '../features/erp/pages/ERPPlaceholders';



const WorkflowDashboard = React.lazy(() => import('../pages/workflows/WorkflowDashboard'));
const WorkflowBuilder = React.lazy(() => import('../pages/workflows/WorkflowBuilder'));
const ApprovalCenter = React.lazy(() => import('../pages/workflows/ApprovalCenter'));
const TaskManager = React.lazy(() => import('../pages/workflows/TaskManager'));


const PrivacyCenter = React.lazy(() => import('../pages/privacy/PrivacyCenter'));
const DataRequests = React.lazy(() => import('../pages/privacy/DataRequests'));
const ComplianceDashboard = React.lazy(() => import('../pages/privacy/ComplianceDashboard'));
const PrivacyAudit = React.lazy(() => import('../pages/privacy/PrivacyAudit'));


const AIOpsDashboard = React.lazy(() => import('../pages/aiops/AIOpsDashboard'));
const ModelRegistry = React.lazy(() => import('../pages/aiops/ModelRegistry'));
const PromptManager = React.lazy(() => import('../pages/aiops/PromptManager'));
const AICostDashboard = React.lazy(() => import('../pages/aiops/AICostDashboard'));


const UniversalSearch = React.lazy(() => import('../pages/Search/UniversalSearch'));
const KnowledgeExplorer = React.lazy(() => import('../pages/Search/KnowledgeExplorer'));
const SearchAnalytics = React.lazy(() => import('../pages/Search/SearchAnalytics'));
const DiscoveryDashboard = React.lazy(() => import('../pages/Search/DiscoveryDashboard'));


const Login = React.lazy(() => import('../pages/Login/Login'));
const StudentRegister = React.lazy(() => import('../pages/Register/StudentRegister'));
const TeacherRegister = React.lazy(() => import('../pages/Register/TeacherRegister'));
const ForgotPassword = React.lazy(() => import('../pages/ForgotPassword/ForgotPassword'));
const ResetPassword = React.lazy(() => import('../pages/ResetPassword/ResetPassword'));
const EmailVerification = React.lazy(() => import('../pages/EmailVerification/EmailVerification'));


const DashboardPage = React.lazy(() => import('../features/student/pages/DashboardPage'));
const ClassSelectionPage = React.lazy(() => import('../features/learning/pages/ClassSelectionPage'));
const SubjectSelectionPage = React.lazy(() => import('../features/learning/pages/SubjectSelectionPage'));
const CourseBrowsePage = React.lazy(() => import('../features/learning/pages/CourseBrowsePage'));
const CourseDetailsPage = React.lazy(() => import('../features/learning/pages/CourseDetailsPage'));
const LearningLayout = React.lazy(() => import('../features/learning/layouts/LearningLayout'));
const LessonDetailPage = React.lazy(() => import('../features/learning/pages/LessonDetailPage'));


const QuizLandingPage = React.lazy(() => import('../features/Quiz/pages/QuizLandingPage'));
const QuizScreen = React.lazy(() => import('../features/Quiz/pages/QuizScreen'));
const QuizResultPage = React.lazy(() => import('../features/Quiz/pages/QuizResultPage'));
const TeacherQuizDashboard = React.lazy(() => import('../features/Quiz/pages/TeacherQuizDashboard'));
const QuizBuilder = React.lazy(() => import('../features/Quiz/pages/QuizBuilder'));


const StudentAnalyticsDashboard = React.lazy(() => import('../features/Analytics/pages/StudentAnalyticsDashboard'));


const TeacherLayout = React.lazy(() => import('../features/teacher/layouts/TeacherLayout'));
const TeacherDashboardOverview = React.lazy(() => import('../features/teacher/pages/TeacherDashboardOverview'));
const ManageCoursesPage = React.lazy(() => import('../features/teacher/pages/ManageCoursesPage'));
const CreateCourseForm = React.lazy(() => import('../features/teacher/pages/CreateCourseForm'));
const LessonCreator = React.lazy(() => import('../features/teacher/pages/LessonCreator'));
const AssignmentManager = React.lazy(() => import('../features/teacher/pages/AssignmentManager'));
const StudentList = React.lazy(() => import('../features/teacher/pages/StudentList'));


const AdminLayout = React.lazy(() => import('../features/admin/layouts/AdminLayout'));
const AdminDashboardOverview = React.lazy(() => import('../features/admin/pages/AdminDashboardOverview'));
const UserManagement = React.lazy(() => import('../features/admin/pages/UserManagement'));
const CourseManagement = React.lazy(() => import('../features/admin/pages/CourseManagement'));
const AuditLogs = React.lazy(() => import('../features/admin/pages/AuditLogs'));
const AdminNotificationManager = React.lazy(() => import('../features/admin/pages/AdminNotificationManager'));


const NotificationCenter = React.lazy(() => import('../features/Notifications/pages/NotificationCenter'));


const MyAssignments = React.lazy(() => import('../features/assignments/pages/MyAssignments'));
const SubmitAssignment = React.lazy(() => import('../features/assignments/pages/SubmitAssignment'));
const GradingPage = React.lazy(() => import('../features/assignments/pages/GradingPage'));


const CertificateVerification = React.lazy(() => import('../features/certificates/pages/CertificateVerification'));
const CertificatesDashboard = React.lazy(() => import('../features/certificates/pages/CertificatesDashboard'));
const CertificateManagement = React.lazy(() => import('../features/admin/pages/CertificateManagement'));


const AiChat = React.lazy(() => import('../features/ai/pages/AiChat'));


const TeacherLiveDashboard = React.lazy(() => import('../features/live/pages/TeacherLiveDashboard'));
const StudentLiveDashboard = React.lazy(() => import('../features/live/pages/StudentLiveDashboard'));
const LiveRoom = React.lazy(() => import('../features/live/pages/LiveRoom'));


const RewardsDashboard = React.lazy(() => import('../features/gamification/pages/RewardsDashboard'));
const Leaderboard = React.lazy(() => import('../features/gamification/pages/Leaderboard'));


const ParentDashboard = React.lazy(() => import('../features/parent/pages/ParentDashboard'));


const SearchResults = React.lazy(() => import('../pages/Search/SearchResults'));
const AdvancedSearch = React.lazy(() => import('../pages/Search/AdvancedSearch'));
const RecommendedDiscovery = React.lazy(() => import('../pages/Search/RecommendedDiscovery'));
const SearchHistory = React.lazy(() => import('../pages/Search/SearchHistory'));


const CommunityHome = React.lazy(() => import('../pages/Community/CommunityHome'));
const QuestionDetails = React.lazy(() => import('../pages/Community/QuestionDetails'));
const AskQuestion = React.lazy(() => import('../pages/Community/AskQuestion'));


const PricingPage = React.lazy(() => import('../pages/Payment/PricingPage'));
const CourseCheckout = React.lazy(() => import('../pages/Payment/CourseCheckout'));
const OrderHistory = React.lazy(() => import('../pages/Payment/OrderHistory'));
const RevenueDashboard = React.lazy(() => import('../pages/Payment/RevenueDashboard'));


const LearningAnalytics = React.lazy(() => import('../pages/Analytics/LearningAnalytics'));
const CourseAnalytics = React.lazy(() => import('../pages/Analytics/CourseAnalytics'));


const LanguageSettings = React.lazy(() => import('../pages/I18n/LanguageSettings'));
const TranslationManagement = React.lazy(() => import('../pages/I18n/TranslationManagement'));


const SecurityDashboard = React.lazy(() => import('../pages/Security/SecurityDashboard'));
const AccountSecurity = React.lazy(() => import('../pages/Security/AccountSecurity'));

const LoadingFallback = () => (
  <div className="flex min-h-[60vh] w-full items-center justify-center bg-slate-50">
    <div className="flex flex-col items-center gap-3">
      <div className="animate-spin rounded-full h-10 w-10 border-2 border-indigo-200 border-t-indigo-600" />
      <p className="text-xs font-semibold text-slate-500">Loading EduMentor...</p>
    </div>
  </div>
);

const NotFoundPage = () => (
  <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
    <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-lg p-9 text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-2">404 Error</p>
      <h1 className="text-3xl font-extrabold text-slate-900 mb-3">Page Not Found</h1>
      <p className="text-sm text-slate-600 mb-7">
        The page you are looking for doesn&apos;t exist or may have been moved.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          to="/"
          className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
        >
          Back to Home
        </Link>
        <Link
          to="/courses"
          className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200 transition-colors"
        >
          Explore Courses
        </Link>
      </div>
    </div>
  </div>
);

const ComingSoon = ({ title }) => (
  <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
    <h2 className="text-3xl font-bold text-slate-900 mb-3">{title}</h2>
    <p className="text-slate-500 max-w-md text-sm">This feature is currently under development. Check back soon for updates!</p>
  </div>
);


const LearningWrapper = ({ children }) => (
  <LearningProvider>
    {children}
  </LearningProvider>
);

const QuizWrapper = ({ children }) => (
  <QuizProvider>
    {children}
  </QuizProvider>
);

const AnalyticsWrapper = ({ children }) => (
  <AnalyticsProvider>
    {children}
  </AnalyticsProvider>
);

const TeacherWrapper = ({ children }) => (
  <TeacherProvider>
    {children}
  </TeacherProvider>
);

const AdminWrapper = ({ children }) => (
  <AdminProvider>
    {children}
  </AdminProvider>
);

const NotificationWrapper = ({ children }) => (
  <NotificationProvider>
    {children}
  </NotificationProvider>
);

const AssignmentWrapper = ({ children }) => (
  <AssignmentProvider>
    {children}
  </AssignmentProvider>
);

const CertificateWrapper = ({ children }) => (
  <CertificateProvider>
    {children}
  </CertificateProvider>
);

const AiWrapper = ({ children }) => (
  <AiProvider>
    {children}
  </AiProvider>
);

const LiveClassWrapper = ({ children }) => (
  <LiveClassProvider>
    {children}
  </LiveClassProvider>
);

const GamificationWrapper = ({ children }) => (
  <GamificationProvider>
    {children}
  </GamificationProvider>
);

const ParentWrapper = ({ children }) => (
  <ParentProvider>
    {children}
  </ParentProvider>
);

const CommunityWrapper = ({ children }) => (
  <CommunityProvider>
    {children}
  </CommunityProvider>
);

const PaymentWrapper = ({ children }) => (
  <PaymentProvider>
    {children}
  </PaymentProvider>
);

const SecurityWrapper = ({ children }) => (
  <SecurityProvider>
    {children}
  </SecurityProvider>
);

const ProctorDashboardRoute = () => {
  const [searchParams] = useSearchParams();
  const examId = searchParams.get('examId') || '';
  return <TeacherProctorDashboard examId={examId} />;
};


const router = createBrowserRouter([
  
  { path: '/', element: <Suspense fallback={<LoadingFallback />}><LandingPage /></Suspense> },
  { path: '/verify/:token', element: <Suspense fallback={<LoadingFallback />}><CertificateVerification /></Suspense> },
  { path: '/verify', element: <Suspense fallback={<LoadingFallback />}><CertificateVerification /></Suspense> },
  { path: '/about', element: <Suspense fallback={<LoadingFallback />}><AboutPage /></Suspense> },
  { path: '/contact', element: <Suspense fallback={<LoadingFallback />}><ContactPage /></Suspense> },
  { path: '/courses', element: <Suspense fallback={<LoadingFallback />}><CoursesPreviewPage /></Suspense> },
  { path: '/blog', element: <Suspense fallback={<LoadingFallback />}><BlogPage /></Suspense> },
  { path: '/faq', element: <Suspense fallback={<LoadingFallback />}><FAQPage /></Suspense> },
  { path: '/announcements', element: <Suspense fallback={<LoadingFallback />}><AnnouncementsPage /></Suspense> },
  
  
  { path: '/login', element: <Suspense fallback={<LoadingFallback />}><Login /></Suspense> },
  { path: '/register/student', element: <Suspense fallback={<LoadingFallback />}><StudentRegister /></Suspense> },
  { path: '/register/teacher', element: <Suspense fallback={<LoadingFallback />}><TeacherRegister /></Suspense> },
  { path: '/forgot-password', element: <Suspense fallback={<LoadingFallback />}><ForgotPassword /></Suspense> },
  { path: '/reset-password', element: <Suspense fallback={<LoadingFallback />}><ResetPassword /></Suspense> },
  { path: '/verify-email', element: <Suspense fallback={<LoadingFallback />}><EmailVerification /></Suspense> },
  
  
  
  {
    element: <ProtectedRoute />,
    children: [
      { path: '/teacher/dashboard/live/:id/room', element: <RoleGuard allowedRoles={['Teacher', 'Admin']}><LiveClassWrapper><Suspense fallback={<LoadingFallback />}><LiveRoom role="Teacher" /></Suspense></LiveClassWrapper></RoleGuard> },
      { path: '/student/live/:id/room', element: <RoleGuard allowedRoles={['Student']}><LiveClassWrapper><Suspense fallback={<LoadingFallback />}><LiveRoom role="Student" /></Suspense></LiveClassWrapper></RoleGuard> },
    ]
  },

  {
    path: '/student',
    element: <ProtectedRoute />,
    children: [
      {
        path: '',
        element: <RoleGuard allowedRoles={['Student']}><QuizWrapper><NotificationWrapper><AssignmentWrapper><CertificateWrapper><AiWrapper><LiveClassWrapper><GamificationWrapper><LanguageProvider><AccessibilityProvider><StudentLayout /></AccessibilityProvider></LanguageProvider></GamificationWrapper></LiveClassWrapper></AiWrapper></CertificateWrapper></AssignmentWrapper></NotificationWrapper></QuizWrapper></RoleGuard>,
        children: [
          { path: 'dashboard', element: <Suspense fallback={<LoadingFallback />}><DashboardPage /></Suspense> },
          
          
          { path: 'classes', element: <LearningWrapper><Suspense fallback={<LoadingFallback />}><ClassSelectionPage /></Suspense></LearningWrapper> },
          { path: 'subjects/:classId', element: <LearningWrapper><Suspense fallback={<LoadingFallback />}><SubjectSelectionPage /></Suspense></LearningWrapper> },
          { path: 'courses/:classId/:subjectId', element: <LearningWrapper><Suspense fallback={<LoadingFallback />}><CourseBrowsePage /></Suspense></LearningWrapper> },
          { path: 'courses', element: <LearningWrapper><Suspense fallback={<LoadingFallback />}><CourseBrowsePage /></Suspense></LearningWrapper> }, 
          { path: 'course/:courseId', element: <LearningWrapper><Suspense fallback={<LoadingFallback />}><CourseDetailsPage /></Suspense></LearningWrapper> },
          { path: 'course/:courseId/learn', element: <LearningWrapper><Suspense fallback={<LoadingFallback />}><LearningLayout /></Suspense></LearningWrapper>, children: [
            { path: ':lessonId', element: <Suspense fallback={<LoadingFallback />}><LessonDetailPage /></Suspense> },
            { path: '', element: <Suspense fallback={<LoadingFallback />}><LessonDetailPage /></Suspense> } // Default placeholder route
          ]},
          
          { path: 'quizzes', element: <Suspense fallback={<LoadingFallback />}><QuizLandingPage /></Suspense> },
          { path: 'quiz/history', element: <Suspense fallback={<LoadingFallback />}><QuizLandingPage /></Suspense> },
          { path: 'quiz/attempt/:attemptId', element: <Suspense fallback={<LoadingFallback />}><QuizScreen /></Suspense> },
          { path: 'quiz/result/:attemptId', element: <Suspense fallback={<LoadingFallback />}><QuizResultPage /></Suspense> },
          { path: 'quiz/:quizId/start', element: <Suspense fallback={<LoadingFallback />}><QuizLandingPage /></Suspense> },
          { path: 'quiz/:quizId/attempt', element: <Suspense fallback={<LoadingFallback />}><QuizScreen /></Suspense> },
          { path: 'quiz/:quizId/result', element: <Suspense fallback={<LoadingFallback />}><QuizResultPage /></Suspense> },

          
          { path: 'progress', element: <AnalyticsWrapper><Suspense fallback={<LoadingFallback />}><StudentAnalyticsDashboard /></Suspense></AnalyticsWrapper> },

          
          { path: 'notifications', element: <Suspense fallback={<LoadingFallback />}><NotificationCenter /></Suspense> },

          
          { path: 'assignments', element: <Suspense fallback={<LoadingFallback />}><MyAssignments /></Suspense> },
          { path: 'assignments/:assignmentId/submit', element: <Suspense fallback={<LoadingFallback />}><SubmitAssignment /></Suspense> },

          
          { path: 'certificates', element: <Suspense fallback={<LoadingFallback />}><CertificatesDashboard /></Suspense> },

          
          { path: 'ai-tutor', element: <Suspense fallback={<LoadingFallback />}><AiChat /></Suspense> },

          
          { path: 'live', element: <Suspense fallback={<LoadingFallback />}><StudentLiveDashboard /></Suspense> },

          
          { path: 'rewards', element: <Suspense fallback={<LoadingFallback />}><RewardsDashboard /></Suspense> },
          { path: 'leaderboard', element: <Suspense fallback={<LoadingFallback />}><Leaderboard /></Suspense> },

          
          { path: 'search', element: <Suspense fallback={<LoadingFallback />}><SearchResults /></Suspense> },
          { path: 'search/advanced', element: <Suspense fallback={<LoadingFallback />}><AdvancedSearch /></Suspense> },
          { path: 'search/discovery', element: <Suspense fallback={<LoadingFallback />}><RecommendedDiscovery /></Suspense> },
          { path: 'search/history', element: <Suspense fallback={<LoadingFallback />}><SearchHistory /></Suspense> },

          
          { path: 'community', element: <CommunityWrapper><Suspense fallback={<LoadingFallback />}><CommunityHome /></Suspense></CommunityWrapper> },
          { path: 'community/ask', element: <CommunityWrapper><Suspense fallback={<LoadingFallback />}><AskQuestion /></Suspense></CommunityWrapper> },
          { path: 'community/post/:id', element: <CommunityWrapper><Suspense fallback={<LoadingFallback />}><QuestionDetails /></Suspense></CommunityWrapper> },

          
          { path: 'checkout', element: <PaymentWrapper><Suspense fallback={<LoadingFallback />}><CourseCheckout /></Suspense></PaymentWrapper> },
          { path: 'orders', element: <PaymentWrapper><Suspense fallback={<LoadingFallback />}><OrderHistory /></Suspense></PaymentWrapper> },

          
          { path: 'analytics', element: <AnalyticsWrapper><Suspense fallback={<LoadingFallback />}><LearningAnalytics /></Suspense></AnalyticsWrapper> },

          
          { path: 'career/dashboard', element: <Suspense fallback={<LoadingFallback />}><CareerDashboard /></Suspense> },
          { path: 'career/explore', element: <Suspense fallback={<LoadingFallback />}><CareerExplorer /></Suspense> },
          { path: 'career/assessment', element: <Suspense fallback={<LoadingFallback />}><CareerAssessment /></Suspense> },
          { path: 'career/resume', element: <Suspense fallback={<LoadingFallback />}><ResumeBuilder /></Suspense> },
          { path: 'career/roadmap', element: <Suspense fallback={<LoadingFallback />}><CareerRoadmap /></Suspense> },
          { path: 'career/colleges', element: <Suspense fallback={<LoadingFallback />}><CollegeExplorer /></Suspense> },
          { path: 'career/scholarships', element: <Suspense fallback={<LoadingFallback />}><Scholarships /></Suspense> },
          { path: 'career/interview', element: <Suspense fallback={<LoadingFallback />}><InterviewPreparation /></Suspense> },
          { path: 'career/internships', element: <Suspense fallback={<LoadingFallback />}><InternshipTracker /></Suspense> },
          { path: 'career/skills', element: <Suspense fallback={<LoadingFallback />}><SkillGapAnalysis /></Suspense> },
          { path: 'career/analytics', element: <Suspense fallback={<LoadingFallback />}><CareerAnalytics /></Suspense> },

          
          { path: 'erp/profile', element: <Suspense fallback={<LoadingFallback />}><StudentInformation /></Suspense> },
          { path: 'erp/attendance', element: <Suspense fallback={<LoadingFallback />}><AttendanceDashboard /></Suspense> },
          { path: 'erp/timetable', element: <Suspense fallback={<LoadingFallback />}><Timetable /></Suspense> },
          { path: 'erp/calendar', element: <Suspense fallback={<LoadingFallback />}><SchoolCalendar /></Suspense> },
          { path: 'erp/leave', element: <Suspense fallback={<LoadingFallback />}><LeaveManagement /></Suspense> },
          { path: 'erp/fees', element: <Suspense fallback={<LoadingFallback />}><FeeDashboard /></Suspense> },
          { path: 'erp/ptm', element: <Suspense fallback={<LoadingFallback />}><ParentMeetings /></Suspense> },
          { path: 'erp/academics', element: <Suspense fallback={<LoadingFallback />}><AcademicRecords /></Suspense> },
          { path: 'erp/behavior', element: <Suspense fallback={<LoadingFallback />}><BehaviorRecords /></Suspense> },
          { path: 'erp/announcements', element: <Suspense fallback={<LoadingFallback />}><Announcements /></Suspense> },

          
          { path: 'bookmarks', element: <ComingSoon title="Bookmarks" /> },
          { path: 'profile', element: <ComingSoon title="Student Profile" /> },
          
          
          { path: 'settings', element: <Suspense fallback={<LoadingFallback />}><LanguageSettings /></Suspense> },
        ]
      }
    ]
  },
  
  { path: '/unauthorized', element: <UnauthorizedPage /> },
  
  
  { path: '/pricing', element: <PaymentWrapper><Suspense fallback={<LoadingFallback />}><PricingPage /></Suspense></PaymentWrapper> },

  
  {
    path: '/teacher',
    element: <ProtectedRoute />,
    children: [
      { 
        path: '', 
        element: <RoleGuard allowedRoles={['Teacher', 'Admin']}><TeacherWrapper><NotificationWrapper><AssignmentWrapper><LiveClassWrapper><GamificationWrapper><LanguageProvider><AccessibilityProvider><Suspense fallback={<LoadingFallback />}><TeacherLayout /></Suspense></AccessibilityProvider></LanguageProvider></GamificationWrapper></LiveClassWrapper></AssignmentWrapper></NotificationWrapper></TeacherWrapper></RoleGuard>,
        children: [
          { path: 'dashboard', element: <Suspense fallback={<LoadingFallback />}><TeacherDashboardOverview /></Suspense> },
          { path: 'dashboard/courses', element: <Suspense fallback={<LoadingFallback />}><ManageCoursesPage /></Suspense> },
          { path: 'dashboard/courses/new', element: <Suspense fallback={<LoadingFallback />}><CreateCourseForm /></Suspense> },
          { path: 'dashboard/courses/:courseId/lessons/new', element: <Suspense fallback={<LoadingFallback />}><LessonCreator /></Suspense> },
          { path: 'dashboard/quizzes', element: <Suspense fallback={<LoadingFallback />}><TeacherQuizDashboard /></Suspense> },
          { path: 'dashboard/quizzes/new', element: <Suspense fallback={<LoadingFallback />}><QuizBuilder /></Suspense> },
          { path: 'dashboard/question-bank', element: <Suspense fallback={<LoadingFallback />}><QuestionBankPage /></Suspense> },
          { path: 'dashboard/courses/:courseId/quizzes', element: <Suspense fallback={<LoadingFallback />}><TeacherQuizDashboard /></Suspense> },
          { path: 'dashboard/courses/:courseId/quizzes/new', element: <Suspense fallback={<LoadingFallback />}><QuizBuilder /></Suspense> },
          { path: 'dashboard/assignments', element: <Suspense fallback={<LoadingFallback />}><AssignmentManager /></Suspense> },
          { path: 'dashboard/assignments/:assignmentId/grade', element: <Suspense fallback={<LoadingFallback />}><GradingPage /></Suspense> },
          { path: 'dashboard/live', element: <Suspense fallback={<LoadingFallback />}><TeacherLiveDashboard /></Suspense> },
          { path: 'dashboard/gamification/leaderboard', element: <Suspense fallback={<LoadingFallback />}><Leaderboard /></Suspense> },
          { path: 'dashboard/students', element: <Suspense fallback={<LoadingFallback />}><StudentList /></Suspense> },
          { path: 'dashboard/analytics', element: <AnalyticsWrapper><Suspense fallback={<LoadingFallback />}><CourseAnalytics /></Suspense></AnalyticsWrapper> },
          { path: 'dashboard/notifications', element: <Suspense fallback={<LoadingFallback />}><NotificationCenter /></Suspense> },
          
          
          { path: 'studio', element: <Suspense fallback={<LoadingFallback />}><ContentStudio /></Suspense> },
          { path: 'studio/project/:projectId', element: <Suspense fallback={<LoadingFallback />}><CourseBuilder /></Suspense> },
          { path: 'studio/draft/:draftId', element: <Suspense fallback={<LoadingFallback />}><LessonEditor /></Suspense> },
          { path: 'studio/media', element: <Suspense fallback={<LoadingFallback />}><MediaLibrary /></Suspense> },
          { path: 'studio/templates', element: <Suspense fallback={<LoadingFallback />}><TemplateManager /></Suspense> },
          { path: 'studio/history/:lessonId', element: <Suspense fallback={<LoadingFallback />}><VersionHistory /></Suspense> },
          { path: 'studio/reviews', element: <Suspense fallback={<LoadingFallback />}><ReviewDashboard /></Suspense> },
          { path: 'studio/queue', element: <Suspense fallback={<LoadingFallback />}><PublishingQueue /></Suspense> },
          { path: 'studio/library', element: <Suspense fallback={<LoadingFallback />}><ReusableLibrary /></Suspense> },

          { path: 'dashboard/settings', element: <ComingSoon title="Settings" /> }
        ]
      }
    ]
  },

  
  {
    path: '/admin',
    element: <ProtectedRoute />,
    children: [
      {
        path: '',
        element: <RoleGuard allowedRoles={['Admin']}><AdminWrapper><NotificationWrapper><LanguageProvider><AccessibilityProvider><Suspense fallback={<LoadingFallback />}><AdminLayout /></Suspense></AccessibilityProvider></LanguageProvider></NotificationWrapper></AdminWrapper></RoleGuard>,
        children: [
          { path: 'dashboard', element: <Suspense fallback={<LoadingFallback />}><AdminDashboardOverview /></Suspense> },
          { path: 'users', element: <Suspense fallback={<LoadingFallback />}><UserManagement /></Suspense> },
          { path: 'courses', element: <Suspense fallback={<LoadingFallback />}><CourseManagement /></Suspense> },
          { path: 'audit-logs', element: <Suspense fallback={<LoadingFallback />}><AuditLogs /></Suspense> },
          { path: 'notifications', element: <Suspense fallback={<LoadingFallback />}><AdminNotificationManager /></Suspense> },
          { path: 'certificates', element: <Suspense fallback={<LoadingFallback />}><CertificateManagement /></Suspense> },
          { path: 'cms', element: <Suspense fallback={<LoadingFallback />}><CMSDashboard /></Suspense> },
          { path: 'tenant/dashboard', element: <Suspense fallback={<LoadingFallback />}><TenantDashboard /></Suspense> },
          { path: 'tenant/settings', element: <Suspense fallback={<LoadingFallback />}><TenantSettings /></Suspense> },
          { path: 'exams', element: <Suspense fallback={<LoadingFallback />}><ExamManagerPage /></Suspense> },
          { path: 'question-bank', element: <Suspense fallback={<LoadingFallback />}><QuestionBankPage /></Suspense> },
          { path: 'proctoring/dashboard', element: <Suspense fallback={<LoadingFallback />}><ProctorDashboardRoute /></Suspense> },
          { path: 'proctoring/reports', element: <Suspense fallback={<LoadingFallback />}><AuditReportPage /></Suspense> },
          { path: 'proctoring/settings', element: <Suspense fallback={<LoadingFallback />}><ProctoringSettings /></Suspense> },
          { path: 'classes', element: <ComingSoon title="Class Management" /> },
          { path: 'revenue', element: <Suspense fallback={<LoadingFallback />}><RevenueDashboard /></Suspense> },
          
          
          { path: 'analytics', element: <AnalyticsWrapper><Suspense fallback={<LoadingFallback />}><CourseAnalytics /></Suspense></AnalyticsWrapper> },

          
          { path: 'translations', element: <Suspense fallback={<LoadingFallback />}><TranslationManagement /></Suspense> },

          { path: 'settings', element: <Suspense fallback={<LoadingFallback />}><LanguageSettings /></Suspense> }
        ]
      }
    ]
  },

  
  {
    path: '/parent',
    element: <ProtectedRoute />,
    children: [
      {
        path: '',
        element: <RoleGuard allowedRoles={['Parent']}><ParentWrapper><Suspense fallback={<LoadingFallback />}><ParentDashboard /></Suspense></ParentWrapper></RoleGuard>
      }
    ]
  },

  
  {
    path: '/ai',
    element: <ProtectedRoute />,
    children: [
      { path: 'dashboard', element: <Suspense fallback={<LoadingFallback />}><AICopilotDashboard /></Suspense> },
      { path: 'history', element: <Suspense fallback={<LoadingFallback />}><ConversationHistory /></Suspense> },
      { path: 'prompts', element: <Suspense fallback={<LoadingFallback />}><PromptLibrary /></Suspense> },
      { path: 'workflows', element: <Suspense fallback={<LoadingFallback />}><AIWorkflowCenter /></Suspense> },
      { path: 'analytics', element: <Suspense fallback={<LoadingFallback />}><AIUsageAnalytics /></Suspense> },
      { path: 'settings', element: <Suspense fallback={<LoadingFallback />}><AISettings /></Suspense> }
    ]
  },

  
  {
    path: '/developer',
    element: <ProtectedRoute />,
    children: [
      { path: 'portal', element: <RoleGuard allowedRoles={['Admin']}><Suspense fallback={<LoadingFallback />}><DeveloperPortal /></Suspense></RoleGuard> },
      { path: 'api-keys', element: <RoleGuard allowedRoles={['Admin']}><Suspense fallback={<LoadingFallback />}><APIKeys /></Suspense></RoleGuard> },
      { path: 'webhooks', element: <RoleGuard allowedRoles={['Admin']}><Suspense fallback={<LoadingFallback />}><WebhookManager /></Suspense></RoleGuard> },
      { path: 'integrations', element: <RoleGuard allowedRoles={['Admin']}><Suspense fallback={<LoadingFallback />}><IntegrationHub /></Suspense></RoleGuard> },
      { path: 'plugins', element: <RoleGuard allowedRoles={['Admin']}><Suspense fallback={<LoadingFallback />}><PluginMarketplace /></Suspense></RoleGuard> }
    ]
  },

  
  {
    path: '/analytics',
    element: <ProtectedRoute />,
    children: [
      { path: 'dashboard', element: <RoleGuard allowedRoles={['Admin', 'Institute Owner']}><Suspense fallback={<LoadingFallback />}><ExecutiveDashboard /></Suspense></RoleGuard> },
      { path: 'bi-center', element: <RoleGuard allowedRoles={['Admin', 'Institute Owner']}><Suspense fallback={<LoadingFallback />}><BusinessIntelligenceCenter /></Suspense></RoleGuard> },
      { path: 'reports/new', element: <RoleGuard allowedRoles={['Admin', 'Teacher', 'Institute Owner']}><Suspense fallback={<LoadingFallback />}><ReportBuilder /></Suspense></RoleGuard> },
      { path: 'reports/history', element: <RoleGuard allowedRoles={['Admin', 'Teacher', 'Institute Owner']}><Suspense fallback={<LoadingFallback />}><ReportHistory /></Suspense></RoleGuard> },
      { path: 'metrics', element: <RoleGuard allowedRoles={['Admin', 'Institute Owner']}><Suspense fallback={<LoadingFallback />}><AnalyticsMetrics /></Suspense></RoleGuard> },
      { path: 'real-time', element: <RoleGuard allowedRoles={['Admin']}><Suspense fallback={<LoadingFallback />}><RealTimeAnalytics /></Suspense></RoleGuard> },
      { path: 'pipeline', element: <RoleGuard allowedRoles={['Admin']}><Suspense fallback={<LoadingFallback />}><PipelineMonitor /></Suspense></RoleGuard> },
      { path: 'kpi', element: <RoleGuard allowedRoles={['Admin', 'Institute Owner']}><Suspense fallback={<LoadingFallback />}><KPIManagement /></Suspense></RoleGuard> }
    ]
  },

  
  {
    path: '/ops',
    element: <ProtectedRoute />,
    children: [
      { path: 'dashboard', element: <RoleGuard allowedRoles={['Super Admin', 'Admin']}><Suspense fallback={<LoadingFallback />}><OperationsDashboard /></Suspense></RoleGuard> },
      { path: 'health', element: <RoleGuard allowedRoles={['Super Admin', 'Admin']}><Suspense fallback={<LoadingFallback />}><SystemHealth /></Suspense></RoleGuard> },
      { path: 'incidents', element: <RoleGuard allowedRoles={['Super Admin', 'Admin']}><Suspense fallback={<LoadingFallback />}><IncidentCenter /></Suspense></RoleGuard> },
      { path: 'metrics', element: <RoleGuard allowedRoles={['Super Admin', 'Admin']}><Suspense fallback={<LoadingFallback />}><MetricsExplorer /></Suspense></RoleGuard> },
      { path: 'status', element: <RoleGuard allowedRoles={['Super Admin', 'Admin']}><Suspense fallback={<LoadingFallback />}><ServiceStatus /></Suspense></RoleGuard> },
      { path: 'alerts', element: <RoleGuard allowedRoles={['Super Admin', 'Admin']}><Suspense fallback={<LoadingFallback />}><AlertManager /></Suspense></RoleGuard> },
      { path: 'backups', element: <RoleGuard allowedRoles={['Super Admin']}><Suspense fallback={<LoadingFallback />}><BackupCenter /></Suspense></RoleGuard> },
      { path: 'capacity', element: <RoleGuard allowedRoles={['Super Admin', 'Admin']}><Suspense fallback={<LoadingFallback />}><CapacityPlanning /></Suspense></RoleGuard> },
      { path: 'logs', element: <RoleGuard allowedRoles={['Super Admin', 'Admin']}><Suspense fallback={<LoadingFallback />}><ErrorLogs /></Suspense></RoleGuard> }
    ]
  },

  
  {
    path: '/communication',
    element: <ProtectedRoute />,
    children: [
      { path: 'chat', element: <Suspense fallback={<LoadingFallback />}><ChatDashboard /></Suspense> },
      { path: 'classroom/:id', element: <Suspense fallback={<LoadingFallback />}><VirtualClassroom /></Suspense> },
      { path: 'whiteboard/:id', element: <Suspense fallback={<LoadingFallback />}><Whiteboard /></Suspense> },
      { path: 'recordings', element: <Suspense fallback={<LoadingFallback />}><ClassRecordings /></Suspense> },
      { path: 'moderation', element: <RoleGuard allowedRoles={['Admin', 'Institute Owner']}><Suspense fallback={<LoadingFallback />}><ModerationDashboard /></Suspense></RoleGuard> }
    ]
  },

  
  {
    path: '/library',
    element: <ProtectedRoute />,
    children: [
      { path: '', element: <Suspense fallback={<LoadingFallback />}><DigitalLibrary /></Suspense> },
      { path: 'explore', element: <Suspense fallback={<LoadingFallback />}><ResourceExplorer /></Suspense> },
      { path: 'collections', element: <Suspense fallback={<LoadingFallback />}><MyCollections /></Suspense> },
      { path: 'upload', element: <RoleGuard allowedRoles={['Admin', 'Teacher', 'Institute Owner']}><Suspense fallback={<LoadingFallback />}><UploadCenter /></Suspense></RoleGuard> },
      { path: 'knowledge-base', element: <Suspense fallback={<LoadingFallback />}><KnowledgeBase /></Suspense> }
    ]
  },

  
  {
    path: '/gamification',
    element: <ProtectedRoute />,
    children: [
      { path: 'dashboard', element: <Suspense fallback={<LoadingFallback />}><GamificationDashboard /></Suspense> },
      { path: 'achievements', element: <Suspense fallback={<LoadingFallback />}><AchievementCenter /></Suspense> },
      { path: 'leaderboard', element: <GamificationWrapper><Suspense fallback={<LoadingFallback />}><Leaderboard /></Suspense></GamificationWrapper> },
      { path: 'challenges', element: <Suspense fallback={<LoadingFallback />}><ChallengeCenter /></Suspense> },
      { path: 'rewards', element: <Suspense fallback={<LoadingFallback />}><RewardMarketplace /></Suspense> }
    ]
  },

  
  {
    path: '/personalization',
    element: <ProtectedRoute />,
    children: [
      { path: 'dashboard', element: <Suspense fallback={<LoadingFallback />}><PersonalizedDashboard /></Suspense> },
      { path: 'skills', element: <Suspense fallback={<LoadingFallback />}><SkillAnalysis /></Suspense> },
      { path: 'gaps', element: <Suspense fallback={<LoadingFallback />}><KnowledgeGapReport /></Suspense> },
      { path: 'revision', element: <Suspense fallback={<LoadingFallback />}><SmartRevisionPlanner /></Suspense> }
    ]
  },

  
  {
    path: '/ai-teacher',
    element: <ProtectedRoute />,
    children: [
      {
        path: '',
        element: <RoleGuard allowedRoles={['Teacher', 'Admin', 'Institute Owner']}><Outlet /></RoleGuard>,
        children: [
          { path: 'dashboard', element: <Suspense fallback={<LoadingFallback />}><TeacherAIDashboard /></Suspense> },
          { path: 'grading', element: <Suspense fallback={<LoadingFallback />}><SmartGradingCenter /></Suspense> },
          { path: 'rubrics', element: <Suspense fallback={<LoadingFallback />}><RubricManager /></Suspense> },
          { path: 'insights', element: <Suspense fallback={<LoadingFallback />}><AssessmentInsights /></Suspense> }
        ]
      }
    ]
  },

  
  {
    path: '/support',
    element: <ProtectedRoute />,
    children: [
      { path: 'center', element: <Suspense fallback={<LoadingFallback />}><SupportCenter /></Suspense> },
      { path: 'knowledge', element: <Suspense fallback={<LoadingFallback />}><KnowledgeBase /></Suspense> },
      { path: 'feedback', element: <Suspense fallback={<LoadingFallback />}><FeedbackCenter /></Suspense> },
      { 
        path: 'agent', 
        element: <RoleGuard allowedRoles={['Admin', 'Institute Owner', 'Teacher']}><Suspense fallback={<LoadingFallback />}><AgentDashboard /></Suspense></RoleGuard> 
      },
      { 
        path: 'success', 
        element: <RoleGuard allowedRoles={['Admin', 'Institute Owner']}><Suspense fallback={<LoadingFallback />}><CustomerSuccessDashboard /></Suspense></RoleGuard> 
      }
    ]
  },

  
  {
    path: '/iam',
    element: <ProtectedRoute />,
    children: [
      {
        path: '',
        element: <RoleGuard allowedRoles={['Admin', 'Institute Owner']}><Outlet /></RoleGuard>,
        children: [
          { path: 'organizations', element: <Suspense fallback={<LoadingFallback />}><OrganizationDashboard /></Suspense> },
          { path: 'roles', element: <Suspense fallback={<LoadingFallback />}><RoleManager /></Suspense> },
          { path: 'sso', element: <Suspense fallback={<LoadingFallback />}><SSOConfiguration /></Suspense> },
          { path: 'audit', element: <Suspense fallback={<LoadingFallback />}><AccessAudit /></Suspense> },
          { path: 'policies', element: <Suspense fallback={<LoadingFallback />}><PolicyManagement /></Suspense> },
          { path: 'users', element: <Suspense fallback={<LoadingFallback />}><UserGroupManagement /></Suspense> }
        ]
      }
    ]
  },

  
  {
    path: '/finance',
    element: <ProtectedRoute />,
    children: [
      {
        path: '',
        element: <RoleGuard allowedRoles={['Admin', 'Institute Owner', 'Finance Manager']}><Outlet /></RoleGuard>,
        children: [
          { path: 'dashboard', element: <Suspense fallback={<LoadingFallback />}><FinanceDashboard /></Suspense> },
          { path: 'invoices', element: <Suspense fallback={<LoadingFallback />}><InvoiceCenter /></Suspense> },
          { path: 'expenses', element: <Suspense fallback={<LoadingFallback />}><ExpenseManagement /></Suspense> },
          { path: 'budgets', element: <Suspense fallback={<LoadingFallback />}><BudgetPlanner /></Suspense> },
          { path: 'analytics', element: <Suspense fallback={<LoadingFallback />}><RevenueAnalytics /></Suspense> },
          { path: 'reports', element: <Suspense fallback={<LoadingFallback />}><FinancialReports /></Suspense> }
        ]
      }
    ]
  },

  
  {
    path: '/hr',
    element: <ProtectedRoute />,
    children: [
      {
        path: '',
        element: <RoleGuard allowedRoles={['Admin', 'Institute Owner', 'HR Manager', 'Teacher', 'Staff']}><Outlet /></RoleGuard>,
        children: [
          { path: 'dashboard', element: <RoleGuard allowedRoles={['Admin', 'Institute Owner', 'HR Manager']}><Suspense fallback={<LoadingFallback />}><HRDashboard /></Suspense></RoleGuard> },
          { path: 'attendance', element: <Suspense fallback={<LoadingFallback />}><AttendanceCenter /></Suspense> },
          { path: 'performance', element: <Suspense fallback={<LoadingFallback />}><PerformanceReviews /></Suspense> },
          { path: 'directory', element: <Suspense fallback={<LoadingFallback />}><EmployeeDirectory /></Suspense> },
          { path: 'teachers', element: <Suspense fallback={<LoadingFallback />}><TeacherManagement /></Suspense> },
          { path: 'training', element: <Suspense fallback={<LoadingFallback />}><TrainingCenter /></Suspense> },
          { path: 'recruitment', element: <Suspense fallback={<LoadingFallback />}><RecruitmentDashboard /></Suspense> }
        ]
      }
    ]
  },

  
  {
    path: '/workflows',
    element: <ProtectedRoute />,
    children: [
      {
        path: '',
        element: <RoleGuard allowedRoles={['Admin', 'Institute Owner', 'HR Manager', 'Teacher']}><Outlet /></RoleGuard>,
        children: [
          { path: '', element: <Suspense fallback={<LoadingFallback />}><WorkflowDashboard /></Suspense> },
          { path: 'builder', element: <Suspense fallback={<LoadingFallback />}><WorkflowBuilder /></Suspense> },
          { path: 'builder/:id', element: <Suspense fallback={<LoadingFallback />}><WorkflowBuilder /></Suspense> },
          { path: 'approvals', element: <Suspense fallback={<LoadingFallback />}><ApprovalCenter /></Suspense> },
          { path: 'tasks', element: <Suspense fallback={<LoadingFallback />}><TaskManager /></Suspense> }
        ]
      }
    ]
  },

  
  {
    path: '/privacy',
    element: <ProtectedRoute />,
    children: [
      { path: 'center', element: <Suspense fallback={<LoadingFallback />}><PrivacyCenter /></Suspense> },
      { path: 'requests', element: <Suspense fallback={<LoadingFallback />}><DataRequests /></Suspense> },
      { path: 'compliance', element: <RoleGuard allowedRoles={['Admin', 'Institute Owner', 'DPO']}><Suspense fallback={<LoadingFallback />}><ComplianceDashboard /></Suspense></RoleGuard> },
      { path: 'audit', element: <RoleGuard allowedRoles={['Admin', 'Institute Owner', 'DPO']}><Suspense fallback={<LoadingFallback />}><PrivacyAudit /></Suspense></RoleGuard> }
    ]
  },

  
  {
    path: '/aiops',
    element: <ProtectedRoute />,
    children: [
      {
        path: '',
        element: <RoleGuard allowedRoles={['Admin', 'Institute Owner', 'Data Scientist']}><Outlet /></RoleGuard>,
        children: [
          { path: 'dashboard', element: <Suspense fallback={<LoadingFallback />}><AIOpsDashboard /></Suspense> },
          { path: 'models', element: <Suspense fallback={<LoadingFallback />}><ModelRegistry /></Suspense> },
          { path: 'prompts', element: <Suspense fallback={<LoadingFallback />}><PromptManager /></Suspense> },
          { path: 'costs', element: <Suspense fallback={<LoadingFallback />}><AICostDashboard /></Suspense> }
        ]
      }
    ]
  },

  
  {
    path: '/search',
    element: <ProtectedRoute />,
    children: [
      {
        path: '',
        element: <RoleGuard allowedRoles={['Student', 'Teacher', 'Admin', 'Institute Owner']}><Outlet /></RoleGuard>,
        children: [
          { path: 'universal', element: <Suspense fallback={<LoadingFallback />}><UniversalSearch /></Suspense> },
          { path: 'knowledge', element: <Suspense fallback={<LoadingFallback />}><KnowledgeExplorer /></Suspense> },
          { path: 'analytics', element: <Suspense fallback={<LoadingFallback />}><SearchAnalytics /></Suspense> },
          { path: 'discovery', element: <Suspense fallback={<LoadingFallback />}><DiscoveryDashboard /></Suspense> }
        ]
      }
    ]
  },

  
  {
    path: '/security',
    element: <ProtectedRoute />,
    children: [
      {
        path: '',
        element: <SecurityWrapper><Outlet /></SecurityWrapper>,
        children: [
          { path: 'dashboard', element: <RoleGuard allowedRoles={['Admin']}><Suspense fallback={<LoadingFallback />}><SecurityDashboard /></Suspense></RoleGuard> },
          { path: 'account', element: <Suspense fallback={<LoadingFallback />}><AccountSecurity /></Suspense> },
          { path: 'privacy', element: <Suspense fallback={<LoadingFallback />}><PrivacyCenter /></Suspense> }
        ]
      }
    ]
  },
  
  { path: '*', element: <NotFoundPage /> }
]);

export default function AppRouter() {
  useEffect(() => {
    const handleAuthExpired = (event) => {
      if (event.detail?.redirect && !isPublicPath(window.location.pathname)) {
        router.navigate('/login', { replace: true });
      }
    };
    window.addEventListener('auth:expired', handleAuthExpired);
    return () => window.removeEventListener('auth:expired', handleAuthExpired);
  }, []);

  return <RouterProvider router={router} />;
}
