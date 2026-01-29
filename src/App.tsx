import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ProjectProvider } from "@/contexts/ProjectContext";
import ExecutiveOverview from "./pages/ExecutiveOverview";
import ProjectComparison from "./pages/ProjectComparison";
import ConstructionTracker from "./pages/ConstructionTracker";
import CRMCustomers from "./pages/CRMCustomers";
import SalesPerformance from "./pages/SalesPerformance";
import InventoryUnits from "./pages/InventoryUnits";
import FinanceCashflow from "./pages/FinanceCashflow";
import MarketingROI from "./pages/MarketingROI";
import CustomerExperience from "./pages/CustomerExperience";
import PeoplePerformance from "./pages/PeoplePerformance";
import LegalCompliance from "./pages/LegalCompliance";
import InvestorDashboard from "./pages/InvestorDashboard";
import AdminUpload from "./pages/AdminUpload";
import AIChat from "./pages/AIChat";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const RequireAuth = ({ children }: { children: JSX.Element }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<RequireAuth><ExecutiveOverview /></RequireAuth>} />
      <Route path="/projects" element={<RequireAuth><ProjectComparison /></RequireAuth>} />
      <Route path="/construction" element={<RequireAuth><ConstructionTracker /></RequireAuth>} />
      <Route path="/crm" element={<RequireAuth><CRMCustomers /></RequireAuth>} />
      <Route path="/sales" element={<RequireAuth><SalesPerformance /></RequireAuth>} />
      <Route path="/inventory" element={<RequireAuth><InventoryUnits /></RequireAuth>} />
      <Route path="/finance" element={<RequireAuth><FinanceCashflow /></RequireAuth>} />
      <Route path="/marketing" element={<RequireAuth><MarketingROI /></RequireAuth>} />
      <Route path="/experience" element={<RequireAuth><CustomerExperience /></RequireAuth>} />
      <Route path="/people" element={<RequireAuth><PeoplePerformance /></RequireAuth>} />
      <Route path="/legal" element={<RequireAuth><LegalCompliance /></RequireAuth>} />
      <Route path="/investor" element={<RequireAuth><InvestorDashboard /></RequireAuth>} />
      <Route path="/ai-chat" element={<RequireAuth><AIChat /></RequireAuth>} />
      <Route path="/admin/upload" element={<RequireAuth><AdminUpload /></RequireAuth>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <ProjectProvider>
              <AppRoutes />
            </ProjectProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;