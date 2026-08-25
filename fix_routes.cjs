const fs = require('fs');

const replacements = [
  { line: 56, text: "import { CollegeExplorer, Scholarships, InterviewPreparation, InternshipTracker, SkillGapAnalysis, CareerAnalytics, CareerRoadmap } from '../features/student/pages/career/CareerPlaceholders';" },
  { line: 61, text: "import { CourseBuilder, MediaLibrary, TemplateManager, VersionHistory, ReviewDashboard, PublishingQueue, ReusableLibrary } from '../features/teacher/pages/studio/StudioPlaceholders';" },
  { line: 66, text: "import { ConversationHistory, AIWorkflowCenter, AIUsageAnalytics, AISettings } from '../features/ai/pages/AIPlaceholders';" },
  { line: 71, text: "import { DeveloperPortal, IntegrationHub, PluginMarketplace } from '../features/developer/pages/DeveloperPlaceholders';" },
  { line: 76, text: "import { BusinessIntelligenceCenter, ReportHistory, MetricsExplorer as AnalyticsMetrics, RealTimeAnalytics, PipelineMonitor, KPIManagement } from '../features/analytics/pages/AnalyticsPlaceholders';" },
  { line: 82, text: "import { MetricsExplorer, ServiceStatus, AlertManager, BackupCenter, CapacityPlanning, ErrorLogs } from '../features/operations/pages/OperationsPlaceholders';" },
  { line: 87, text: "import { Whiteboard, ClassRecordings, ModerationDashboard } from '../features/communication/pages/CommunicationPlaceholders';" },
  { line: 92, text: "import { MyCollections, UploadCenter, KnowledgeBase } from '../features/library/pages/LibraryPlaceholders';" },
  { line: 97, text: "import { Leaderboard as PlaceholderLeaderboard, ChallengeCenter, RewardMarketplace } from '../features/gamification/pages/GamificationPlaceholders';" },
  { line: 102, text: "import { KnowledgeGapReport, SmartRevisionPlanner } from '../features/personalization/pages/PersonalizationPlaceholders';" },
  { line: 107, text: "import { RubricManager, AssessmentInsights } from '../features/teacher-ai/pages/TeacherAIPlaceholders';" },
  { line: 112, text: "import { CustomerSuccessDashboard, KnowledgeBase as SupportKnowledgeBase, FeedbackCenter } from '../features/support/pages/SupportPlaceholders';" },
  { line: 117, text: "import { SSOConfiguration, AccessAudit, PolicyManagement, UserGroupManagement } from '../features/iam/pages/IAMPlaceholders';" },
  { line: 122, text: "import { ExpenseManagement, BudgetPlanner, RevenueAnalytics, FinancialReports } from '../features/finance/pages/FinancePlaceholders';" },
  { line: 128, text: "import { EmployeeDirectory, TeacherManagement, TrainingCenter, RecruitmentDashboard } from '../features/hr/pages/HRPlaceholders';" },
  { line: 134, text: "import { Timetable, SchoolCalendar, LeaveManagement, ParentMeetings, AcademicRecords, BehaviorRecords, Announcements } from '../features/erp/pages/ERPPlaceholders';" }
];

const file = 'c:/Users/jinda/Desktop/education/frontend/src/routes/index.jsx';
let lines = fs.readFileSync(file, 'utf8').split('\n');

for (const rep of replacements) {
  lines[rep.line - 1] = rep.text;
}

fs.writeFileSync(file, lines.join('\n'));
console.log('Fixed file.');
