import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Construction, Sparkles } from 'lucide-react';
import { AppShell } from '@/components/AppShell';

const pageCopy: Record<string, { title: string; body: string }> = {
    '/applications': { title: 'Your application journey', body: 'Track every conversation, assessment, and next step in one place.' },
    '/events': { title: 'Career events', body: 'Meet the teams and people who can help shape your next chapter.' },
    '/profile': { title: 'Your profile', body: 'Keep your skills, projects, preferences, and CV ready for the right opportunity.' },
    '/university': { title: 'University workspace', body: 'A connected view of your university-to-employment journey is coming next.' },
};

export default function Placeholder() {
    const location = useLocation();
    const copy = pageCopy[location.pathname] ?? { title: 'Workspace', body: 'This part of your workspace is being prepared.' };
    return (
        <AppShell>
            <div className="mx-auto flex min-h-[calc(100vh-73px)] max-w-[700px] items-center justify-center px-5 py-12">
                <div className="w-full rounded-[28px] border border-[#e4e9df] bg-white p-8 text-center shadow-[0_14px_50px_rgba(24,43,63,0.05)] sm:p-12">
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-[20px] bg-[#dcebb1] text-[#132238]">
                        <Construction size={27} />
                    </div>
                    <p className="mb-2 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#91a05f]">
                        <Sparkles size={12} /> UniBridge workspace
                    </p>
                    <h1 className="text-[30px] font-extrabold tracking-[-0.055em] text-[#132238]">{copy.title}</h1>
                    <p className="mx-auto mt-3 max-w-md text-[13px] leading-6 text-[#71808e]">{copy.body}</p>
                    <Link
                        to="/"
                        className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#132238] px-5 py-3 text-[11px] font-bold text-white transition hover:bg-[#203654]"
                    >
                        <ArrowLeft size={14} /> Back to overview
                    </Link>
                </div>
            </div>
        </AppShell>
    );
}
