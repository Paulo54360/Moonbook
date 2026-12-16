import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { ToastProvider } from './components/Toast';
import { SyncRunner } from './features/sync/SyncRunner';
import { LibraryPage } from './features/library/LibraryPage';
import { OnboardingPage } from './features/onboarding/OnboardingPage';
import { BookLayout } from './features/book/BookLayout';
import { HomePage } from './features/home/HomePage';
import { SettingsPage } from './features/settings/SettingsPage';
import { DataPage } from './features/settings/DataPage';
import { PrivacyPage } from './features/settings/PrivacyPage';
import { LandingPage } from './features/landing/LandingPage';
import { SheetsPage } from './features/sheets/SheetsPage';
import { SheetPage } from './features/sheets/SheetPage';
import { InboxPage } from './features/notes/InboxPage';
import { SearchPage } from './features/search/SearchPage';
import { PlotsPage } from './features/plots/PlotsPage';
import { PlotPage } from './features/plots/PlotPage';
import { BookSettingsPage } from './features/book/BookSettingsPage';
import { AuthCallback } from './features/account/AuthCallback';
import { AcceptInvitePage } from './features/collab/AcceptInvitePage';
import { StartupRedirect } from './features/library/StartupRedirect';

const WritePage = lazy(() => import('./features/editor/WritePage'));
const PrintPage = lazy(() => import('./features/export/PrintPage'));
const MapPage = lazy(() => import('./features/map/MapPage'));

const router = createBrowserRouter([
  { path: '/', element: <StartupRedirect /> },
  { path: '/auth/callback', element: <AuthCallback /> },
  { path: '/invite/:token', element: <AcceptInvitePage /> },
  { path: '/library', element: <LibraryPage /> },
  { path: '/about', element: <LandingPage /> },
  { path: '/welcome', element: <OnboardingPage /> },
  { path: '/settings', element: <SettingsPage /> },
  { path: '/settings/data', element: <DataPage /> },
  { path: '/settings/privacy', element: <PrivacyPage /> },
  { path: '/book/:bookId/print', element: <PrintPage /> },
  {
    path: '/book/:bookId',
    element: <BookLayout />,
    children: [
      { index: true, element: <Navigate to="home" replace /> },
      { path: 'home', element: <HomePage /> },
      { path: 'write', element: <WritePage /> },
      { path: 'write/:chapterId', element: <WritePage /> },
      { path: 'sheets', element: <SheetsPage /> },
      { path: 'sheets/:sheetId', element: <SheetPage /> },
      { path: 'map', element: <MapPage /> },
      { path: 'map/:mapId', element: <MapPage /> },
      { path: 'plots', element: <PlotsPage /> },
      { path: 'plots/:plotId', element: <PlotPage /> },
      { path: 'inbox', element: <InboxPage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'settings', element: <BookSettingsPage /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);

export function App() {
  return (
    <ToastProvider>
      <Suspense fallback={null}>
        <RouterProvider router={router} />
        <SyncRunner />
      </Suspense>
    </ToastProvider>
  );
}
