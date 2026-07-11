import * as React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider, QueryCache } from "@tanstack/react-query";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute, PublicOnlyRoute } from "@/routes/ProtectedRoute";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageFallback } from "@/components/layout/PageFallback";
import { Toaster } from "@/components/ui/toaster";
import { PwaUpdatePrompt, useOnlineStatus } from "@/components/PwaUpdatePrompt";
import { toast } from "@/hooks/use-toast";
import { toFriendlyMessage } from "@/services/errors";

// Route-level code splitting: each page ships as its own chunk and is only
// fetched when the user actually navigates there, keeping the initial bundle
// (and first paint) small.
const Login = React.lazy(() => import("@/pages/auth/Login"));
const Signup = React.lazy(() => import("@/pages/auth/Signup"));
const ForgotPassword = React.lazy(() => import("@/pages/auth/ForgotPassword"));
const ResetPassword = React.lazy(() => import("@/pages/auth/ResetPassword"));
const Home = React.lazy(() => import("@/pages/Home"));
const Contributions = React.lazy(() => import("@/pages/Contributions"));
const Statistics = React.lazy(() => import("@/pages/Statistics"));
const Profile = React.lazy(() => import("@/pages/Profile"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
  // Centralized failure feedback for every data fetch. We only surface a
  // toast when a query has no cached data to fall back on — a background
  // refetch failure (e.g. a brief network blip while the user already has
  // a working screen) should stay silent rather than interrupt them.
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (query.state.data !== undefined) return;
      toast.error(toFriendlyMessage(error, "Couldn't load that. Please try again."));
    },
  }),
});

export default function App() {
  useOnlineStatus();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Toaster />
        <PwaUpdatePrompt />
        <BrowserRouter>
          <React.Suspense fallback={<PageFallback />}>
            <Routes>
              <Route element={<PublicOnlyRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
              </Route>
              <Route path="/reset-password" element={<ResetPassword />} />

              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/contributions" element={<Contributions />} />
                  <Route path="/statistics" element={<Statistics />} />
                  <Route path="/profile" element={<Profile />} />
                </Route>
              </Route>
            </Routes>
          </React.Suspense>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
