import React from 'react';
import AppRouter from './routes';
import { AuthProvider } from './contexts/AuthContext';
import { CourseProvider } from './contexts/CourseContext';
import { OfflineProvider } from './context/OfflineContext';
import { SecurityProvider } from './context/SecurityContext';
import { ChatProvider } from './context/ChatContext';
import { CMSProvider } from './context/CMSContext';
import { TenantProvider } from './context/TenantContext';
import { ExamProvider } from './context/ExamContext';
import { ProctoringProvider } from './context/ProctoringContext';
import { CareerProvider } from './context/CareerContext';
import { ContentStudioProvider } from './context/ContentStudioContext';
import { ERPProvider } from './context/ERPContext';
import { AICopilotProvider } from './context/AICopilotContext';
import { IntegrationProvider } from './context/IntegrationContext';
import { AnalyticsPlatformProvider } from './context/AnalyticsPlatformContext';
import { OperationsProvider } from './context/OperationsContext';
import { CommunicationProvider } from './context/CommunicationContext';
import { LibraryProvider } from './context/LibraryContext';
import { GamificationProvider } from './context/GamificationContext';
import { PersonalizationProvider } from './context/PersonalizationContext';
import { TeacherAIProvider } from './context/TeacherAIContext';
import { SupportProvider } from './context/SupportContext';
import { IAMProvider } from './context/IAMContext';
import { FinanceProvider } from './context/FinanceContext';
import { HRProvider } from './context/HRContext';
import { WorkflowProvider } from './context/WorkflowContext';
import { PrivacyProvider } from './context/PrivacyContext';
import { AIOpsProvider } from './context/AIOpsContext';
import { SearchProvider } from './context/SearchContext';
import './index.css';

function App() {
  return (
    <TenantProvider>
      <AuthProvider>
        <CourseProvider>
          <OfflineProvider>
            <SecurityProvider>
          <ChatProvider>
            <CMSProvider>
              <ExamProvider>
                <ProctoringProvider>
                  <CareerProvider>
                    <ContentStudioProvider>
                      <ERPProvider>
                        <AICopilotProvider>
                          <IntegrationProvider>
                            <AnalyticsPlatformProvider>
                              <OperationsProvider>
                                <CommunicationProvider>
                                  <LibraryProvider>
                                    <GamificationProvider>
                                      <PersonalizationProvider>
                                        <TeacherAIProvider>
                                          <SupportProvider>
                                            <IAMProvider>
                                              <FinanceProvider>
                                                <HRProvider>
                                                  <WorkflowProvider>
                                                    <PrivacyProvider>
                                                      <AIOpsProvider>
                                                        <SearchProvider>
                                                          <AppRouter />
                                                        </SearchProvider>
                                                      </AIOpsProvider>
                                                    </PrivacyProvider>
                                                  </WorkflowProvider>
                                                </HRProvider>
                                              </FinanceProvider>
                                            </IAMProvider>
                                          </SupportProvider>
                                        </TeacherAIProvider>
                                      </PersonalizationProvider>
                                    </GamificationProvider>
                                  </LibraryProvider>
                                </CommunicationProvider>
                              </OperationsProvider>
                            </AnalyticsPlatformProvider>
                          </IntegrationProvider>
                        </AICopilotProvider>
                      </ERPProvider>
                    </ContentStudioProvider>
                  </CareerProvider>
                </ProctoringProvider>
              </ExamProvider>
            </CMSProvider>
          </ChatProvider>
            </SecurityProvider>
          </OfflineProvider>
        </CourseProvider>
      </AuthProvider>
    </TenantProvider>
  );
}

export default App;
