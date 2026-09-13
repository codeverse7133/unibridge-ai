import { Navigate, useLocation } from 'react-router-dom';
import type { UserRole } from '@shared/api';
import { useAuth } from '@/auth/AuthContext';

const homeByRole: Record<UserRole, string> = { STUDENT: '/', UNIVERSITY: '/university', EMPLOYER: '/enterprise', ADMIN: '/admin' };

export function ProtectedRoute({ roles, children }: { roles: UserRole[]; children: React.ReactNode }) {
	const { user, loading } = useAuth();
	const location = useLocation();
	if (loading)
		return (
			<div className="flex min-h-screen items-center justify-center bg-[#f7f8f4] text-[12px] font-bold text-[#71808e]">
				Restoring your secure session…
			</div>
		);
	if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
	if (!roles.includes(user.role)) return <Navigate to={homeByRole[user.role]} replace />;
	return <>{children}</>;
}
