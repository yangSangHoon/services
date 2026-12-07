import type { ReactNode } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router';
import { AuthProvider, useAuth } from './auth/AuthProvider';
import { Spinner } from './components/ui';
import { isConfigured } from './lib/supabase';
import Home from './pages/Home';
import Login from './pages/Login';
import ProfileSetup from './pages/ProfileSetup';
import Signup from './pages/Signup';

function Loading() {
  return (
    <div className="grid min-h-dvh place-items-center text-hint">
      <Spinner />
    </div>
  );
}

/** 로그인 필요. 닉네임이 없으면 프로필 설정으로 */
function RequireAuth({ children, allowNoProfile = false }: { children: ReactNode; allowNoProfile?: boolean }) {
  const { ready, session, profile } = useAuth();
  const location = useLocation();
  if (!ready) return <Loading />;
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!profile) return <Loading />;
  if (!allowNoProfile && !profile.username) return <Navigate to="/settings/profile" replace />;
  return <>{children}</>;
}

/** 로그인한 사람은 들어올 필요 없는 화면 */
function GuestOnly({ children }: { children: ReactNode }) {
  const { ready, session } = useAuth();
  if (!ready) return <Loading />;
  if (session) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function NotConfigured() {
  return (
    <div className="mx-auto grid min-h-dvh max-w-[480px] place-items-center px-6 text-center">
      <div>
        <h1 className="text-[20px] font-bold">Supabase 설정이 필요해요</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-sub">
          <code className="rounded bg-fill px-1">.env.local</code> 에 VITE_SUPABASE_URL 과 VITE_SUPABASE_ANON_KEY 를 넣고 다시 실행해 주세요.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  if (!isConfigured) return <NotConfigured />;
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
          <Route path="/signup" element={<GuestOnly><Signup /></GuestOnly>} />
          <Route path="/settings/profile" element={<RequireAuth allowNoProfile><ProfileSetup /></RequireAuth>} />
          <Route path="/" element={<RequireAuth><Home /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
}
