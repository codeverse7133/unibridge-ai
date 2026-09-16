import { FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, GraduationCap, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { ApiRequestError } from '@/lib/api';
import type { UserRole } from '@shared/api';

const demos: Array<{ label: string; role: string; email: string; icon: typeof UserRound; color: string }> = [
    { label: 'Student', role: 'STUDENT', email: 'linh.nguyen@example.com', icon: UserRound, color: '#f4b8a7' },
    { label: 'University', role: 'UNIVERSITY', email: 'career.center@rmit.edu.vn', icon: GraduationCap, color: '#dcebb1' },
    { label: 'Enterprise', role: 'EMPLOYER', email: 'hiring@vng.example.com', icon: Building2, color: '#f3d6a2' },
    { label: 'Admin', role: 'ADMIN', email: 'ops@unibridge.example.com', icon: ShieldCheck, color: '#c5d7f0' },
];

const homeByRole: Record<UserRole, string> = { STUDENT: '/', UNIVERSITY: '/university', EMPLOYER: '/enterprise', ADMIN: '/admin' };

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState('career.center@rmit.edu.vn');
    const [password, setPassword] = useState('demo-password');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const from = (location.state as { from?: string } | null)?.from;

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            const user = await login(email, password);
            navigate(from ?? homeByRole[user.role], { replace: true });
        } catch (requestError) {
            setError(requestError instanceof ApiRequestError ? requestError.message : 'Unable to sign in right now.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f7f8f4] px-5 py-8 text-[#132238] sm:px-8">
            <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-[1100px] items-center justify-center">
                <div className="grid w-full overflow-hidden rounded-[30px] border border-[#e4e9df] bg-white shadow-[0_20px_70px_rgba(19,34,56,0.08)] lg:grid-cols-[0.95fr_1.05fr]">
                    <div className="relative overflow-hidden bg-[#132238] p-7 text-white sm:p-10">
                        <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full border-[28px] border-white/[0.04]" />
                        <div className="absolute -bottom-28 -left-20 h-64 w-64 rounded-full border-[36px] border-[#dcebb1]/[0.06]" />
                        <Link to="/login" className="relative flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-[#dcebb1] text-[#132238]">
                                <Sparkles size={18} />
                            </span>
                            <span className="text-[17px] font-extrabold tracking-[-0.04em]">
                                unibridge<span className="text-[#dcebb1]">.</span>
                            </span>
                        </Link>
                        <div className="relative mt-20 max-w-sm">
                            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#a6b4c5]">University × enterprise × student</p>
                            <h1 className="text-[35px] font-extrabold leading-[1.06] tracking-[-0.06em]">
                                Every next step, <span className="text-[#dcebb1]">connected.</span>
                            </h1>
                            <p className="mt-5 text-[12px] leading-6 text-[#aebbc8]">
                                One trusted workspace for discovering talent, guiding careers, and turning potential into placement.
                            </p>
                        </div>
                        <div className="relative mt-16 flex items-center gap-3">
                            <div className="flex -space-x-2">
                                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#132238] bg-[#f4b8a7] text-[9px] font-extrabold text-[#132238]">
                                    LN
                                </span>
                                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#132238] bg-[#dcebb1] text-[9px] font-extrabold text-[#132238]">
                                    RC
                                </span>
                                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#132238] bg-[#f3d6a2] text-[9px] font-extrabold text-[#132238]">
                                    VN
                                </span>
                            </div>
                            <span className="text-[10px] font-semibold text-[#b7c3cf]">A shared view of better outcomes.</span>
                        </div>
                    </div>
                    <div className="p-7 sm:p-10">
                        <div className="mx-auto max-w-[390px]">
                            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#91a05f]">Welcome back</p>
                            <h2 className="text-[27px] font-extrabold tracking-[-0.05em]">Sign in to your workspace</h2>
                            <p className="mt-2 text-[12px] text-[#7c8992]">Choose a demo role or use your own account.</p>
                            <form onSubmit={submit} className="mt-7 space-y-4">
                                <label className="block">
                                    <span className="mb-2 block text-[11px] font-bold text-[#536474]">Email address</span>
                                    <input
                                        value={email}
                                        onChange={(event) => setEmail(event.target.value)}
                                        type="email"
                                        className="h-12 w-full rounded-xl border border-[#dfe6d8] bg-[#f8faf5] px-4 text-[12px] font-semibold outline-none transition focus:border-[#aabf79]"
                                    />
                                </label>
                                <label className="block">
                                    <span className="mb-2 block text-[11px] font-bold text-[#536474]">Password</span>
                                    <input
                                        value={password}
                                        onChange={(event) => setPassword(event.target.value)}
                                        type="password"
                                        className="h-12 w-full rounded-xl border border-[#dfe6d8] bg-[#f8faf5] px-4 text-[12px] font-semibold outline-none transition focus:border-[#aabf79]"
                                    />
                                </label>
                                {error && <p className="rounded-xl bg-[#f8dfd2] px-3 py-2 text-[11px] font-semibold text-[#b45d51]">{error}</p>}
                                <button
                                    disabled={submitting}
                                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#132238] text-[12px] font-bold text-white transition hover:bg-[#203654] disabled:opacity-60"
                                >
                                    {submitting ? 'Signing in…' : 'Sign in securely'} <ArrowRight size={15} />
                                </button>
                            </form>
                            <div className="my-7 flex items-center gap-3">
                                <div className="h-px flex-1 bg-[#edf0ea]" />
                                <span className="text-[10px] font-bold uppercase tracking-widest text-[#a4aeae]">Demo access</span>
                                <div className="h-px flex-1 bg-[#edf0ea]" />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                {demos.map((demo) => (
                                    <button
                                        key={demo.role}
                                        onClick={() => {
                                            setEmail(demo.email);
                                            setPassword('demo-password');
                                            setError('');
                                        }}
                                        className="flex items-center gap-2 rounded-xl border border-[#e4e9df] p-2.5 text-left transition hover:border-[#baca9d] hover:bg-[#f8faf5]"
                                    >
                                        <span className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ backgroundColor: demo.color }}>
                                            <demo.icon size={13} />
                                        </span>
                                        <span>
                                            <span className="block text-[10px] font-extrabold text-[#435566]">{demo.label}</span>
                                            <span className="block text-[9px] text-[#99a4a6]">demo account</span>
                                        </span>
                                    </button>
                                ))}
                            </div>
                            <p className="mt-7 text-center text-[10px] leading-5 text-[#9aa5a0]">
                                Sessions use secure HttpOnly cookies. Your role controls the workspace and API permissions.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
