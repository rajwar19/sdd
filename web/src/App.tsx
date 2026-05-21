import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { RequireAuth } from './auth/RequireAuth';
import AppShell from './shell/AppShell';
import LoginPage from './pages/LoginPage';
import DraftsPage from './pages/DraftsPage';
import AnnouncementNewPage from './pages/AnnouncementNewPage';
import AnnouncementEditorPage from './pages/AnnouncementEditorPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            element={
              <RequireAuth>
                <AppShell />
              </RequireAuth>
            }
          >
            <Route path="/drafts" element={<DraftsPage />} />
            <Route path="/announcements/new" element={<AnnouncementNewPage />} />
            <Route path="/announcements/:id" element={<AnnouncementEditorPage />} />
            <Route path="/" element={<Navigate to="/drafts" replace />} />
          </Route>
          <Route path="*" element={<Navigate to="/drafts" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
