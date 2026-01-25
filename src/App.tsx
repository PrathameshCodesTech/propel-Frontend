import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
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
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ExecutiveOverview />} />
          <Route path="/projects" element={<ProjectComparison />} />
          <Route path="/construction" element={<ConstructionTracker />} />
          <Route path="/crm" element={<CRMCustomers />} />
          <Route path="/sales" element={<SalesPerformance />} />
          <Route path="/inventory" element={<InventoryUnits />} />
          <Route path="/finance" element={<FinanceCashflow />} />
          <Route path="/marketing" element={<MarketingROI />} />
          <Route path="/experience" element={<CustomerExperience />} />
          <Route path="/people" element={<PeoplePerformance />} />
          <Route path="/legal" element={<LegalCompliance />} />
          <Route path="/investor" element={<InvestorDashboard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
