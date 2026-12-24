import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { PublicLayout } from './components/PublicLayout';
import { PageSkeleton } from './components/Skeletons';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const VerticalsPage = lazy(() => import('./pages/VerticalsPage').then((m) => ({ default: m.VerticalsPage })));
const VerticalDetailPage = lazy(() => import('./pages/VerticalDetailPage').then((m) => ({ default: m.VerticalDetailPage })));
const PeoplePage = lazy(() => import('./pages/PeoplePage').then((m) => ({ default: m.PeoplePage })));
const PersonDetailPage = lazy(() => import('./pages/PersonDetailPage').then((m) => ({ default: m.PersonDetailPage })));
const ResearchPage = lazy(() => import('./pages/ResearchPage').then((m) => ({ default: m.ResearchPage })));
const ResearchDetailPage = lazy(() => import('./pages/ResearchDetailPage').then((m) => ({ default: m.ResearchDetailPage })));
const TrainingPage = lazy(() => import('./pages/TrainingPage').then((m) => ({ default: m.TrainingPage })));
const TrainingDetailPage = lazy(() => import('./pages/TrainingDetailPage').then((m) => ({ default: m.TrainingDetailPage })));
const IncubationPage = lazy(() => import('./pages/IncubationPage').then((m) => ({ default: m.IncubationPage })));
const PartnershipsPage = lazy(() => import('./pages/PartnershipsPage').then((m) => ({ default: m.PartnershipsPage })));
const NewsEventsPage = lazy(() => import('./pages/NewsEventsPage').then((m) => ({ default: m.NewsEventsPage })));
const NewsDetailPage = lazy(() => import('./pages/NewsDetailPage').then((m) => ({ default: m.NewsDetailPage })));
const EventDetailPage = lazy(() => import('./pages/EventDetailPage').then((m) => ({ default: m.EventDetailPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

const AdminLoginPage = lazy(() => import('./admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })));
const AdminLayout = lazy(() => import('./admin/AdminLayout').then((m) => ({ default: m.AdminLayout })));
const AdminDashboardPage = lazy(() => import('./admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));
const AdminSettingsPage = lazy(() => import('./admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })));
const AdminVerticalsPage = lazy(() => import('./admin/AdminVerticalsPage').then((m) => ({ default: m.AdminVerticalsPage })));
const AdminPeoplePage = lazy(() => import('./admin/AdminPeoplePage').then((m) => ({ default: m.AdminPeoplePage })));
const AdminResearchPage = lazy(() => import('./admin/AdminResearchPage').then((m) => ({ default: m.AdminResearchPage })));
const AdminTrainingPage = lazy(() => import('./admin/AdminTrainingPage').then((m) => ({ default: m.AdminTrainingPage })));
const AdminEcosystemPage = lazy(() => import('./admin/AdminEcosystemPage').then((m) => ({ default: m.AdminEcosystemPage })));
const AdminApplicationsPage = lazy(() => import('./admin/AdminApplicationsPage').then((m) => ({ default: m.AdminApplicationsPage })));
const AdminUsersPage = lazy(() => import('./admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage })));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-xl px-4 py-24 text-center">
          <h1 className="font-display text-2xl font-bold text-navy">Something went wrong</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Please reload the page or return to the homepage.
          </p>
          <a href="/" className="mt-6 inline-block rounded-md bg-navy px-4 py-2 text-xs font-bold text-white">
            Return Home
          </a>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ErrorBoundary>
          <BrowserRouter>
            <Suspense fallback={<PageSkeleton />}>
              <Routes>
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/verticals" element={<VerticalsPage />} />
                  <Route path="/verticals/:slug" element={<VerticalDetailPage />} />
                  <Route path="/people" element={<PeoplePage />} />
                  <Route path="/people/:slug" element={<PersonDetailPage />} />
                  <Route path="/research" element={<ResearchPage />} />
                  <Route path="/research/:type/:slug" element={<ResearchDetailPage />} />
                  <Route path="/training" element={<TrainingPage />} />
                  <Route path="/training/:slug" element={<TrainingDetailPage />} />
                  <Route path="/incubation" element={<IncubationPage />} />
                  <Route path="/partnerships" element={<PartnershipsPage />} />
                  <Route path="/news-events" element={<NewsEventsPage />} />
                  <Route path="/news-events/news/:slug" element={<NewsDetailPage />} />
                  <Route path="/news-events/events/:slug" element={<EventDetailPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="applications" element={<AdminApplicationsPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                  <Route path="verticals" element={<AdminVerticalsPage />} />
                  <Route path="people" element={<AdminPeoplePage />} />
                  <Route path="research" element={<AdminResearchPage />} />
                  <Route path="training" element={<AdminTrainingPage />} />
                  <Route path="ecosystem" element={<AdminEcosystemPage />} />
                  <Route path="users" element={<AdminUsersPage />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </ErrorBoundary>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
