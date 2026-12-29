import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation, useParams, matchPath } from "react-router-dom";
import { useEffect } from "react";
// Previous dark landing page — hidden for now (file kept). To bring it back,
// restore this import and use <Landing /> on the "/" route below.
// import Landing from "@/pages/Landing";
import LandingV2 from "@/pages/LandingV2";
import BlogListPage from "@/pages/BlogListPage";
import BlogPostPage from "@/pages/BlogPostPage";
import Auth from "@/pages/Auth";
import Dashboard from "@/pages/Dashboard";
import DatasetManager from "@/pages/DatasetManager";
import LearningCentrePage from "@/pages/LearningCentrePage";
import StudyPage from "@/pages/StudyPage";
import AchievementsPage from "@/pages/AchievementsPage";
import PlaygroundReportsPage from "@/pages/PlaygroundReportsPage";
import IntroductionPage from "@/pages/IntroductionPage";
import BeginnerPage from "@/pages/BeginnerPage";
import ModeratePage from "@/pages/ModeratePage";
import AdvancedPage from "@/pages/AdvancedPage";
import ProjectDatasetRoute from "@/pages/ProjectDatasetRoute";
import ResetPassword from "@/pages/ResetPassword";
import SetPasswordPage from "@/pages/SetPasswordPage";
import VerifyEmail from "@/pages/VerifyEmail";
import JoinClassPage from "@/pages/JoinClassPage";
import AuthLink from "@/pages/AuthLink";
import SignUpWithInvite from "@/pages/SignUpWithInvite";
import NotFound from "@/pages/NotFound";
import { ContactPage, PrivacyPage, RefundsPage, TermsPage } from "@/pages/LegalPage";
import ShowcasePage from "@/pages/ShowcasePage";
import WatchPage from "@/pages/WatchPage";
import MainLayout from "@/layouts/MainLayout";
import { ProfileProvider } from "@/contexts/ProfileContext";
import { ColorThemeProvider } from "@/contexts/ColorThemeContext";
import { useProfile } from "@/hooks/useProfile";
import { LoadingState } from "@/components/pages/LoadingState";

// New pages
import { ProjectsPage } from "@/pages/ProjectsPage";
import { TeamMembersPage } from "@/pages/TeamMembersPage";
import StudentsPage from "@/pages/StudentsPage";
import { TeamInvitationsPage } from "@/pages/TeamInvitationsPage";
import { SettingsPage } from "@/pages/SettingsPage";
import PredictionPage from "@/pages/PredictionPage";
import PredictionHistoryDetailsPage from "@/pages/PredictionHistoryDetailsPage";
import CorrosionDashboardPage from "@/pages/CorrosionDashboardPage";
import { AnnotationPage } from "@/pages/AnnotationPage";
import DemoExtinguisherOCRPage from "@/pages/DemoExtinguisherOCRPage";
import { AdminPage } from "@/pages/AdminPage";
// Route persistence is handled by useRoutePersistence hook in AppShell

// Addresses served by ProtectedRoutes (keep in step with the <Route>s below). Anything else is a
// 404 for everyone - signed-out visitors see "Page not found" instead of the sign-in page.
const APP_PATHS = [
  "/set-password",
  "/dashboard",
  "/dashboard/projects",
  "/project/prediction",
  "/project/prediction/history/:inferenceId",
  "/project/corrosion-dashboard",
  "/annotation/:datasetId",
  "/demo/extinguisher-ocr",
  "/students",
  "/students/:id",
  "/dashboard/team",
  "/dashboard/team/members",
  "/dashboard/team/invitations",
  "/dashboard/settings",
  "/dashboard/settings/:section",
  "/account",
  "/account/profile",
  "/account/security",
  "/account/preferences",
  "/admin",
  "/learn",
  "/learn/:topicId",
  "/introduction",
  "/achievements",
  "/reports",
  "/beginner/:sampleId",
  "/moderate",
  "/advanced",
  "/practice/:sampleId",
  "/level-1/:sampleId",
  "/level-2",
  "/level-2/:industryId",
  "/datasets",
  "/dataset/:id",
];
const isAppPath = (pathname: string) => APP_PATHS.some((pattern) => matchPath(pattern, pathname));

/** An old address about one GSN sample, sent on to its new page */
const OldSampleLink: React.FC<{ to: (sampleId: string) => string }> = ({ to }) => {
  const { sampleId = "" } = useParams<{ sampleId: string }>();
  return <Navigate to={to(encodeURIComponent(sampleId))} replace />;
};

// Protected routes component - gates routes behind authentication
const ProtectedRoutes = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { sessionReady, user, loading } = useProfile();

  const needsPasswordSet = (user?.user_metadata as Record<string, unknown>)?.needs_password_set === true;
  const isSetPasswordPage = location.pathname === "/set-password";
  const knownPath = isAppPath(location.pathname);

  // Redirect to auth if session is ready but no user
  useEffect(() => {
    if (sessionReady && !user && knownPath) {
      navigate("/auth", { replace: true });
    }
  }, [sessionReady, user, knownPath, navigate]);

  // If user must set password (invited, first sign-in), redirect to /set-password unless already there
  useEffect(() => {
    if (sessionReady && user && needsPasswordSet && !isSetPasswordPage) {
      navigate("/set-password", { replace: true });
    }
  }, [sessionReady, user, needsPasswordSet, isSetPasswordPage, navigate]);

  // Route persistence is now handled by useRoutePersistence hook in AppShell
  // No duplicate persistence logic needed here

  // Unknown address: "Page not found" straight away, signed in or not
  if (!knownPath) {
    return <NotFound />;
  }

  // Show loading while session is being hydrated
  if (!sessionReady || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <LoadingState message="Loading dashboard..." />
      </div>
    );
  }

  // Don't render routes if no user (redirect will happen)
  if (sessionReady && !user) {
    return null;
  }

  // Render routes only when session is ready and user exists
  return (
    <Routes>
      {/* Set password (invited users, one-time) - no MainLayout */}
      <Route path="/set-password" element={<SetPasswordPage />} />

      {/* App pages with header/sidebar */}
      <Route element={<MainLayout />}>
        {/* Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Projects */}
        <Route path="/dashboard/projects" element={<ProjectsPage />} />
        
        {/* Prediction */}
        <Route path="/project/prediction" element={<PredictionPage />} />
        <Route path="/project/prediction/history/:inferenceId" element={<PredictionHistoryDetailsPage />} />

        {/* Corrosion Dashboard */}
        <Route path="/project/corrosion-dashboard" element={<CorrosionDashboardPage />} />
        
        {/* Annotation */}
        <Route path="/annotation/:datasetId" element={<AnnotationPage />} />

        {/* Temporary demo pages */}
        <Route
          path="/demo/extinguisher-ocr"
          element={<DemoExtinguisherOCRPage />}
        />
        
        {/* Team */}
        <Route path="/students" element={<StudentsPage />} />
        <Route path="/students/:id" element={<StudentsPage />} />
        <Route path="/dashboard/team" element={<TeamMembersPage />} />
        <Route path="/dashboard/team/members" element={<TeamMembersPage />} />
        <Route path="/dashboard/team/invitations" element={<TeamInvitationsPage />} />
        
        {/* Settings */}
        <Route path="/dashboard/settings" element={<SettingsPage />} />
        {/* Old addresses open the matching section */}
        <Route path="/dashboard/settings/workspace" element={<Navigate to="/dashboard/settings/company" replace />} />
        <Route path="/dashboard/settings/:section" element={<SettingsPage />} />
        
        {/* Account */}
        <Route path="/account" element={<Navigate to="/dashboard/settings" replace />} />
        <Route path="/account/profile" element={<Navigate to="/dashboard/settings" replace />} />
        <Route path="/account/security" element={<Navigate to="/dashboard/settings/password" replace />} />
        <Route path="/account/preferences" element={<Navigate to="/dashboard/settings/appearance" replace />} />

        {/* Superadmin panel (GSN platform admin only) */}
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/learn" element={<LearningCentrePage />} />
        <Route path="/learn/:topicId" element={<StudyPage />} />
        <Route path="/introduction" element={<IntroductionPage />} />
        <Route path="/achievements" element={<AchievementsPage />} />
        <Route path="/reports" element={<PlaygroundReportsPage />} />
        <Route path="/beginner/:sampleId" element={<BeginnerPage />} />
        <Route path="/moderate" element={<ModeratePage />} />
        <Route path="/advanced" element={<AdvancedPage />} />
        {/* Addresses from when there were two levels */}
        <Route path="/practice/:sampleId" element={<OldSampleLink to={(id) => `/moderate?sample=${id}`} />} />
        <Route path="/level-1/:sampleId" element={<OldSampleLink to={(id) => `/beginner/${id}`} />} />
        <Route path="/level-2" element={<Navigate to="/advanced" replace />} />
        <Route path="/level-2/:industryId" element={<Navigate to="/advanced" replace />} />

        {/* Dataset Manager - keep existing routes for backward compatibility */}
        <Route path="/datasets" element={<DatasetManager />} />
        <Route path="/dataset/:id" element={<ProjectDatasetRoute />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <ProfileProvider>
        <ColorThemeProvider>
        <Routes>
          {/* Public pages */}
          <Route path="/" element={<LandingV2 />} />
          <Route path="/auth" element={<Auth />} />
          {/* Emailed one-time sign-in link, and sign-up for people invited to an organisation */}
          <Route path="/auth/link" element={<AuthLink />} />
          <Route path="/auth/invite-signup" element={<SignUpWithInvite />} />
          {/* Class link from an organisation's admin, and the box to type its code */}
          <Route path="/join" element={<JoinClassPage />} />
          <Route path="/join/:code" element={<JoinClassPage />} />
          {/* Sign-up link for clients: sign up, then the Playground subscription page */}
          <Route path="/start" element={<Navigate to="/auth?mode=signup&plan=playground" replace />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/refunds" element={<RefundsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/showcase" element={<ShowcasePage />} />
          <Route path="/showcase/:categoryId" element={<ShowcasePage />} />
          <Route path="/showcase/:categoryId/:projectId" element={<ShowcasePage />} />
          <Route path="/blogs" element={<BlogListPage />} />
          <Route path="/blogs/:slug" element={<BlogPostPage />} />
          {/* Hidden brochure video pages (not in menu or sitemap, noindex) */}
          <Route path="/watch/:slug" element={<WatchPage />} />

          {/* Protected app pages - all routes under /dashboard, /account, /dataset, etc. */}
          <Route path="/*" element={<ProtectedRoutes />} />
        </Routes>
        </ColorThemeProvider>
      </ProfileProvider>
    </BrowserRouter>
  );
}

export default App;
