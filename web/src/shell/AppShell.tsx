import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-full">
      <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-8 py-3">
        <div className="text-sm font-semibold">Bridge Bar Announcements</div>
        {user ? (
          <div className="flex items-center gap-4 text-sm">
            <span>
              <span className="font-medium">{user.user}</span>
              <span className="ml-2 text-neutral-500">{user.roles.join(', ')}</span>
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded border border-neutral-300 px-3 py-1 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Sign out
            </button>
          </div>
        ) : null}
      </header>
      <Outlet />
    </div>
  );
}
