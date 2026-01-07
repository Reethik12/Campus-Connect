import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";

/* ================= PAGES ================= */

// Public
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

// Shared
import Events from "./pages/student/Events";
import EventDetail from "./pages/student/EventDetail";

// Student
import StudentDashboard from "./pages/student/Dashboard";
import MyRegistrations from "./pages/student/MyRegistrations";
import Certificates from "./pages/student/Certificates"; // ✅ STEP 2.3 ADD

// Admin
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageEvents from "./pages/admin/ManageEvents";
import CreateEvent from "./pages/admin/CreateEvent";
import Participants from "./pages/admin/Participants";
import AdminEventView from "./pages/admin/AdminEventView";
import EditEvent from "./pages/admin/EditEvent";

// Misc
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

/* ================= REDIRECT HELPERS ================= */

const HomeRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Index />;

  return (
    <Navigate
      to={user.role === "admin" ? "/admin" : "/student"}
      replace
    />
  );
};

/* 🔥 BLOCK LOGIN/SIGNUP WHEN LOGGED IN */
const PublicOnly = ({ children }: { children: JSX.Element }) => {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (user) {
    return (
      <Navigate
        to={user.role === "admin" ? "/admin" : "/student"}
        replace
      />
    );
  }

  return children;
};

/* ================= AUTH GUARD ================= */

const RequireAuth = ({
  children,
  role,
}: {
  children: JSX.Element;
  role?: "student" | "admin";
}) => {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;

  return children;
};

/* ================= APP ================= */

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>

            {/* -------- HOME -------- */}
            <Route path="/" element={<HomeRedirect />} />

            {/* -------- PUBLIC ONLY -------- */}
            <Route
              path="/login"
              element={
                <PublicOnly>
                  <Login />
                </PublicOnly>
              }
            />

            <Route
              path="/signup"
              element={
                <PublicOnly>
                  <Signup />
                </PublicOnly>
              }
            />

            {/* -------- PUBLIC EVENTS -------- */}
            <Route path="/events" element={<Events />} />
            <Route path="/events/:id" element={<EventDetail />} />

            {/* -------- STUDENT -------- */}
            <Route
              path="/student"
              element={
                <RequireAuth role="student">
                  <StudentDashboard />
                </RequireAuth>
              }
            />

            <Route
              path="/student/events"
              element={
                <RequireAuth role="student">
                  <Events />
                </RequireAuth>
              }
            />

            <Route
              path="/student/events/:id"
              element={
                <RequireAuth role="student">
                  <EventDetail />
                </RequireAuth>
              }
            />

            <Route
              path="/student/my-registrations"
              element={
                <RequireAuth role="student">
                  <MyRegistrations />
                </RequireAuth>
              }
            />

            {/* ✅ STEP 2.3 CERTIFICATES ROUTE */}
            <Route
              path="/student/certificates"
              element={
                <RequireAuth role="student">
                  <Certificates />
                </RequireAuth>
              }
            />

            {/* -------- ADMIN -------- */}
            <Route
              path="/admin"
              element={
                <RequireAuth role="admin">
                  <AdminDashboard />
                </RequireAuth>
              }
            />

            <Route
              path="/admin/events"
              element={
                <RequireAuth role="admin">
                  <ManageEvents />
                </RequireAuth>
              }
            />

            <Route
              path="/admin/events/create"
              element={
                <RequireAuth role="admin">
                  <CreateEvent />
                </RequireAuth>
              }
            />

            <Route
              path="/admin/events/:id"
              element={
                <RequireAuth role="admin">
                  <AdminEventView />
                </RequireAuth>
              }
            />

            <Route
              path="/admin/events/edit/:id"
              element={
                <RequireAuth role="admin">
                  <EditEvent />
                </RequireAuth>
              }
            />

            <Route
              path="/admin/participants"
              element={
                <RequireAuth role="admin">
                  <Participants />
                </RequireAuth>
              }
            />

            {/* -------- FALLBACK -------- */}
            <Route path="*" element={<NotFound />} />

          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
