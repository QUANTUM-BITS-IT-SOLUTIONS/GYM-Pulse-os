import { Toaster } from "@/frontend/components/ui/toaster";
import { Toaster as Sonner } from "@/frontend/components/ui/sonner";
import { TooltipProvider } from "@/frontend/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/frontend/hooks/useAuth";
import { AppLayout } from "@/frontend/components/layout/AppLayout";
import Dashboard from "@/frontend/pages/Dashboard";
import Members from "@/frontend/pages/Members";
import Trainers from "@/frontend/pages/Trainers";
import Classes from "@/frontend/pages/Classes";
import Revenue from "@/frontend/pages/Revenue";
import CashFlow from "@/frontend/pages/CashFlow";
import Retention from "@/frontend/pages/Retention";
import Packages from "@/frontend/pages/Packages";
import UpsellEngine from "@/frontend/pages/UpsellEngine";
import GrowthSimulator from "@/frontend/pages/GrowthSimulator";
import AuditLog from "@/frontend/pages/AuditLog";
import DataConsole from "@/frontend/pages/DataConsole";
import Login from "@/frontend/pages/Login";
import Signup from "@/frontend/pages/Signup";
import ForgotPassword from "@/frontend/pages/ForgotPassword";
import ResetPassword from "@/frontend/pages/ResetPassword";
import NotFound from "@/frontend/pages/NotFound";
import { Loader2 } from "lucide-react";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/*" element={
              <ProtectedRoute>
                <AppLayout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/members" element={<Members />} />
                    <Route path="/trainers" element={<Trainers />} />
                    <Route path="/classes" element={<Classes />} />
                    <Route path="/revenue" element={<Revenue />} />
                    <Route path="/cash-flow" element={<CashFlow />} />
                    <Route path="/retention" element={<Retention />} />
                    <Route path="/packages" element={<Packages />} />
                    <Route path="/upsell" element={<UpsellEngine />} />
                    <Route path="/growth" element={<GrowthSimulator />} />
                    <Route path="/audit-log" element={<AuditLog />} />
                    <Route path="/data-console" element={<DataConsole />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </AppLayout>
              </ProtectedRoute>
            } />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
