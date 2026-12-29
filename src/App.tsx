import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WorkspaceProvider } from './context/WorkspaceContext';
import { BootPreloader } from './components/hardware/BootPreloader';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { AnalysisPage } from './pages/AnalysisPage';
import { BriefStudioPage } from './pages/BriefStudioPage';
import { ExportHistoryPage } from './pages/ExportHistoryPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <WorkspaceProvider>
          <BootPreloader />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/analysis" element={<AnalysisPage />} />
              <Route path="/analysis/:projectId" element={<AnalysisPage />} />
              <Route path="/brief" element={<BriefStudioPage />} />
              <Route path="/brief/:projectId" element={<BriefStudioPage />} />
              <Route path="/exports" element={<ExportHistoryPage />} />
              <Route path="/exports/:projectId" element={<ExportHistoryPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </WorkspaceProvider>
      </QueryClientProvider>
    </MotionConfig>
  );
}

export default App;
