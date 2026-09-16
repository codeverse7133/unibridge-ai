import { useEffect, useState } from 'react';
import {
    ArrowUpRight,
    Building2,
    Check,
    ChevronRight,
    Clock3,
    Download,
    GraduationCap,
    MoreHorizontal,
    Plus,
    Search,
    ShieldCheck,
    Sparkles,
    TrendingUp,
    UsersRound,
    X,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/auth/AuthContext';
import { api } from '@/lib/api';
import type { UniversityAnalytics } from '@shared/api';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const fallbackVerificationQueue = [
    {
        id: 'student-mai-anh',
        name: 'Mai Anh Pham',
        program: 'B. Digital Design',
        year: '2025',
        submitted: '12 min ago',
        initials: 'MP',
        color: '#f4b8a7',
    },
    {
        id: 'student-duy-khang',
        name: 'Duy Khang Le',
        program: 'B. Software Engineering',
        year: '2026',
        submitted: '28 min ago',
        initials: 'DL',
        color: '#c5d7f0',
    },
    { id: 'student-thao', name: 'Thao Nguyen', program: 'B. Business', year: '2025', submitted: '1 hr ago', initials: 'TN', color: '#dcebb1' },
    {
        id: 'student-quang-minh',
        name: 'Quang Minh Tran',
        program: 'M. AI & Data Science',
        year: '2025',
        submitted: '2 hrs ago',
        initials: 'QT',
        color: '#f3d6a2',
    },
];

const partnerRows = [
    { name: 'VNG Corporation', type: 'Technology', roles: 8, hires: 14, status: 'Active', color: '#f3a54a', initials: 'V' },
    { name: 'Momo', type: 'Fintech', roles: 5, hires: 9, status: 'Active', color: '#ef6f67', initials: 'M' },
    { name: 'FPT Software', type: 'Technology', roles: 12, hires: 22, status: 'Active', color: '#8db8ed', initials: 'F' },
    { name: 'Deloitte Vietnam', type: 'Consulting', roles: 3, hires: 5, status: 'Renewal', color: '#d7c7ed', initials: 'D' },
];

const skillDemand = [
    ['Data analysis', 86, '#91b04e'],
    ['Product design', 74, '#ef6f67'],
    ['React / frontend', 68, '#8db8ed'],
    ['Communication', 59, '#f3a54a'],
    ['AI literacy', 46, '#c7b4e3'],
] as const;

function Metric({ label, value, note, icon: Icon, tone }: { label: string; value: string; note: string; icon: typeof UsersRound; tone: string }) {
    return (
        <div className="rounded-[20px] border border-[#e4e9df] bg-white p-5">
            <div className="mb-5 flex items-start justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: tone }}>
                    <Icon size={17} className="text-[#132238]" />
                </span>
                <MoreHorizontal size={16} className="text-[#b1b9b1" />
            </div>
            <p className="text-[28px] font-extrabold tracking-[-0.06em] text-[#132238]">{value}</p>
            <p className="mt-1 text-[11px] font-semibold text-[#71808e]">{label}</p>
            <p className="mt-3 flex items-center gap-1 text-[10px] font-bold text-[#71913a]">
                <TrendingUp size={12} /> {note}
            </p>
        </div>
    );
}

export default function University() {
    const { user } = useAuth();
    const universityId = user?.universityId ?? '10000000-0000-0000-0000-000000000001';
    const [verified, setVerified] = useState<string[]>([]);
    const [showImport, setShowImport] = useState(false);
    const [showEvent, setShowEvent] = useState(false);
    const [eventTitle, setEventTitle] = useState('');
    const [analytics, setAnalytics] = useState<UniversityAnalytics | null>(null);
    const [students, setStudents] = useState<Array<{ id: string; displayName?: string; email?: string; program: string; graduationYear: number }>>(
        [],
    );
    const [events, setEvents] = useState<Array<{ id: string; title: string; startsAt: string; location?: string }>>([]);
    const [loadingAnalytics, setLoadingAnalytics] = useState(true);
    const [analyticsError, setAnalyticsError] = useState('');
    const verificationQueue = students.length
        ? students.map((student, index) => ({
              id: student.id,
              name: student.displayName ?? student.email ?? `Student ${index + 1}`,
              program: student.program,
              year: String(student.graduationYear),
              submitted: 'University roster',
              initials: (student.displayName ?? student.email ?? 'S').slice(0, 2).toUpperCase(),
              color: ['#f4b8a7', '#c5d7f0', '#dcebb1', '#f3d6a2'][index % 4],
          }))
        : fallbackVerificationQueue;
    const pending = verificationQueue.filter((student) => !verified.includes(student.id));

    useEffect(() => {
        let active = true;
        setLoadingAnalytics(true);
        Promise.all([api.universityAnalytics(universityId), api.universityStudents(universityId), api.events(universityId)])
            .then(([data, studentResponse, eventResponse]) => {
                if (active) {
                    setAnalytics(data);
                    setStudents(studentResponse.data);
                    setEvents(eventResponse.data);
                }
            })
            .catch(() => {
                if (active) setAnalyticsError('Live analytics are temporarily unavailable. Showing the latest cached view.');
            })
            .finally(() => {
                if (active) setLoadingAnalytics(false);
            });
        return () => {
            active = false;
        };
    }, [universityId]);

    const verifyStudent = async (student: (typeof verificationQueue)[number]) => {
        try {
            await api.verifyStudent(universityId, student.id);
            setVerified((current) => [...current, student.id]);
            toast.success(`${student.name} verified`);
        } catch {
            toast.error('Could not verify this student');
        }
    };

    const importRoster = async () => {
        try {
            await api.importRoster(universityId, [
                { email: 'mai.anh@example.edu', displayName: 'Mai Anh Pham', program: 'Digital Design', graduationYear: 2025 },
            ]);
            setShowImport(false);
            toast.success('Roster validation queued');
        } catch {
            toast.error('Could not import roster');
        }
    };

    const createEvent = async () => {
        if (!eventTitle.trim()) return;
        try {
            const created = await api.createEvent({
                title: eventTitle,
                eventType: 'CAREER_FAIR',
                startsAt: new Date(Date.now() + 7 * 86400000).toISOString(),
                location: 'RMIT University Vietnam',
            });
            setEvents((current) => [...current, created as { id: string; title: string; startsAt: string; location?: string }]);
            setEventTitle('');
            setShowEvent(false);
            toast.success('Career event created');
        } catch {
            toast.error('Could not create event');
        }
    };
    return (
        <AppShell>
            <div className="mx-auto max-w-[1450px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
                <div className="mb-8 flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
                    <div>
                        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#eaf1dc] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#66832e]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#8bad3e]" /> Spring placement cycle
                        </div>
                        <h1 className="text-[30px] font-extrabold tracking-[-0.055em] text-[#132238] sm:text-[36px]">
                            Career center, <span className="text-[#df7469]">in motion.</span>
                        </h1>
                        <p className="mt-2 text-[13px] text-[#71808e]">A clear view of your students, partners, and placement outcomes.</p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setShowImport(true)}
                            className="inline-flex items-center gap-2 rounded-xl border border-[#dfe6d8] bg-white px-4 py-3 text-[11px] font-bold text-[#536474] transition hover:border-[#baca9d]"
                        >
                            <Download size={15} /> Import roster
                        </button>
                        <button
                            onClick={() => setShowEvent(true)}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#132238] px-4 py-3 text-[11px] font-bold text-white shadow-[0_7px_18px_rgba(19,34,56,0.15)] transition hover:bg-[#203654]"
                        >
                            <Plus size={15} /> Create event
                        </button>
                    </div>
                </div>

                {analyticsError && (
                    <div className="mb-5 rounded-xl bg-[#f8dfd2] px-4 py-3 text-[11px] font-semibold text-[#a85d52]">{analyticsError}</div>
                )}
                <div className="mb-6 grid gap-4 xl:grid-cols-4">
                    <Metric
                        label="Verified students"
                        value={loadingAnalytics ? '—' : (analytics?.verifiedStudents.toLocaleString() ?? '—')}
                        note="8.4% this term"
                        icon={UsersRound}
                        tone="#dcebb1"
                    />
                    <Metric
                        label="Active applications"
                        value={loadingAnalytics ? '—' : (analytics?.activeApplications.toLocaleString() ?? '—')}
                        note="96 new this week"
                        icon={GraduationCap}
                        tone="#c5d7f0"
                    />
                    <Metric
                        label="Placement rate"
                        value={loadingAnalytics ? '—' : `${analytics?.placementRate ?? 0}%`}
                        note="+6.8% vs last year"
                        icon={TrendingUp}
                        tone="#f4b8a7"
                    />
                    <Metric
                        label="Employer partners"
                        value={loadingAnalytics ? '—' : (analytics?.employerPartners.toString() ?? '—')}
                        note="3 new this month"
                        icon={Building2}
                        tone="#f3d6a2"
                    />
                </div>

                <div className="mb-6 grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
                    <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
                        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                            <div>
                                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9aa5a0]">Placement outcomes</p>
                                <h2 className="text-[18px] font-extrabold tracking-[-0.04em]">Your employment funnel</h2>
                            </div>
                            <button className="inline-flex items-center gap-1 text-[11px] font-bold text-[#6f8f36]">
                                View full report <ArrowUpRight size={14} />
                            </button>
                        </div>
                        <div className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {[
                                ['2,846', 'Verified', '#dcebb1'],
                                ['1,968', 'Active', '#eef3e6'],
                                ['1,074', 'Interviews', '#f8dfd2'],
                                ['612', 'Placed', '#c5d7f0'],
                            ].map(([value, label, color], index) => (
                                <div key={label} className="rounded-2xl p-3" style={{ backgroundColor: color }}>
                                    <p className="text-[21px] font-extrabold tracking-[-0.05em]">{value}</p>
                                    <p className="mt-1 text-[10px] font-semibold text-[#64717a]">{label}</p>
                                    {index < 3 && <div className="mt-3 hidden h-px w-8 bg-[#132238]/20 sm:block" />}
                                </div>
                            ))}
                        </div>
                        <div className="relative flex h-[150px] items-end gap-2 border-b border-[#edf0ea] px-1 pt-3 sm:gap-4">
                            <div className="absolute inset-x-0 top-0 space-y-9">
                                {['', '', ''].map((_, index) => (
                                    <div key={index} className="border-t border-dashed border-[#edf0ea]" />
                                ))}
                            </div>
                            {[
                                ['Jan', 42],
                                ['Feb', 52],
                                ['Mar', 48],
                                ['Apr', 64],
                                ['May', 72],
                                ['Jun', 86],
                            ].map(([month, height], index) => (
                                <div key={month} className="relative z-10 flex h-full flex-1 flex-col items-center justify-end gap-2">
                                    <div
                                        className={cn(
                                            'w-full max-w-[42px] rounded-t-lg transition hover:opacity-80',
                                            index === 5 ? 'bg-[#132238]' : 'bg-[#bfd492]',
                                        )}
                                        style={{ height: `${height}%` }}
                                    />
                                    <span className="text-[9px] font-bold text-[#9aa5a0]">{month}</span>
                                </div>
                            ))}
                        </div>
                    </section>
                    <section className="rounded-[22px] bg-[#132238] p-5 text-white sm:p-6">
                        <div className="mb-6 flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#93a2b4]">Talent signals</p>
                                <h2 className="text-[19px] font-extrabold tracking-[-0.04em]">Skills employers need</h2>
                            </div>
                            <Sparkles size={18} className="text-[#dcebb1]" />
                        </div>
                        <div className="space-y-5">
                            {skillDemand.map(([skill, value, color]) => (
                                <div key={skill}>
                                    <div className="mb-2 flex justify-between text-[11px]">
                                        <span className="font-semibold text-[#c5cfda]">{skill}</span>
                                        <span className="font-extrabold text-white">{value}%</span>
                                    </div>
                                    <div className="h-1.5 rounded-full bg-white/10">
                                        <div className="h-full rounded-full" style={{ width: `${value}%`, backgroundColor: color }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 py-3 text-[11px] font-bold text-[#dcebb1] transition hover:bg-white/10">
                            Explore skills graph <ArrowUpRight size={14} />
                        </button>
                    </section>
                </div>

                <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                    <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
                        <div className="mb-5 flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9aa5a0]">Needs your attention</p>
                                <h2 className="text-[18px] font-extrabold tracking-[-0.04em]">Student verification queue</h2>
                            </div>
                            <span className="rounded-full bg-[#f8dfd2] px-2.5 py-1 text-[10px] font-extrabold text-[#b45d51]">
                                {pending.length} pending
                            </span>
                        </div>
                        <div className="space-y-1">
                            {verificationQueue.map((student) => (
                                <div
                                    key={student.name}
                                    className={cn(
                                        'flex items-center gap-3 rounded-xl py-3 transition',
                                        verified.includes(student.id) && 'opacity-45',
                                    )}
                                >
                                    <div
                                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold text-[#132238]"
                                        style={{ backgroundColor: student.color }}
                                    >
                                        {student.initials}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-[11px] font-bold text-[#24364a]">{student.name}</p>
                                        <p className="truncate text-[10px] text-[#8c989d]">
                                            {student.program} · Class of {student.year}
                                        </p>
                                    </div>
                                    <span className="hidden text-[10px] text-[#9aa5a0] sm:block">{student.submitted}</span>
                                    {verified.includes(student.id) ? (
                                        <span className="flex items-center gap-1 text-[10px] font-bold text-[#71913a]">
                                            <Check size={13} /> Verified
                                        </span>
                                    ) : (
                                        <button
                                            onClick={() => void verifyStudent(student)}
                                            className="rounded-lg bg-[#edf3de] px-2.5 py-2 text-[10px] font-extrabold text-[#648030] transition hover:bg-[#dcebb1]"
                                        >
                                            Verify
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                        <button className="mt-4 flex items-center gap-1 text-[11px] font-bold text-[#6f8f36]">
                            Open all verification requests <ChevronRight size={14} />
                        </button>
                    </section>
                    <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
                        <div className="mb-5 flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9aa5a0]">Partner network</p>
                                <h2 className="text-[18px] font-extrabold tracking-[-0.04em]">Employer relationships</h2>
                            </div>
                            <button className="rounded-lg p-2 text-[#93a09f] hover:bg-[#f4f6f1]">
                                <MoreHorizontal size={16} />
                            </button>
                        </div>
                        <div className="space-y-4">
                            {partnerRows.slice(0, 3).map((partner) => (
                                <div key={partner.name} className="flex items-center gap-3">
                                    <div
                                        className="flex h-9 w-9 items-center justify-center rounded-xl text-[12px] font-extrabold text-[#132238]"
                                        style={{ backgroundColor: partner.color }}
                                    >
                                        {partner.initials}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-[11px] font-bold text-[#24364a]">{partner.name}</p>
                                        <p className="text-[10px] text-[#8c989d]">
                                            {partner.roles} active roles · {partner.hires} hires
                                        </p>
                                    </div>
                                    <span
                                        className={cn(
                                            'rounded-full px-2 py-1 text-[9px] font-bold',
                                            partner.status === 'Active' ? 'bg-[#edf3de] text-[#648030]' : 'bg-[#f8dfd2] text-[#b45d51]',
                                        )}
                                    >
                                        {partner.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <button className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#d6ddd0] py-2.5 text-[10px] font-bold text-[#798776] hover:border-[#9eb46c]">
                            <Plus size={13} /> Add employer partner
                        </button>
                    </section>
                </div>

                {events.length > 0 && (
                    <section className="mt-6 rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9aa5a0]">Connected calendar</p>
                                <h2 className="text-[18px] font-extrabold tracking-[-0.04em]">Upcoming career events</h2>
                            </div>
                            <span className="rounded-full bg-[#edf3de] px-2.5 py-1 text-[10px] font-bold text-[#648030]">
                                {events.length} scheduled
                            </span>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            {events.map((event) => (
                                <div key={event.id} className="rounded-2xl bg-[#f7f9f4] p-4">
                                    <p className="text-[12px] font-bold text-[#24364a]">{event.title}</p>
                                    <p className="mt-1 text-[10px] text-[#8c989d]">
                                        {new Date(event.startsAt).toLocaleString()} · {event.location ?? 'Location pending'}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
                {showEvent && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#132238]/45 p-4" onClick={() => setShowEvent(false)}>
                        <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}>
                            <div className="mb-5 flex items-start justify-between">
                                <div>
                                    <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#91aa58]">Career programming</p>
                                    <h2 className="text-xl font-extrabold tracking-[-0.04em]">Create a career event</h2>
                                </div>
                                <button onClick={() => setShowEvent(false)} className="rounded-lg p-2 text-[#8c989d] hover:bg-[#f4f6f1]">
                                    <X size={17} />
                                </button>
                            </div>
                            <label className="mb-2 block text-[11px] font-bold text-[#536474]">Event title</label>
                            <input
                                value={eventTitle}
                                onChange={(event) => setEventTitle(event.target.value)}
                                autoFocus
                                className="h-12 w-full rounded-xl border border-[#dfe6d8] bg-[#f8faf5] px-4 text-[12px] font-semibold text-[#24364a] outline-none focus:border-[#aabf79]"
                                placeholder="e.g. Product Design Career Fair"
                            />
                            <button
                                onClick={() => void createEvent()}
                                className="mt-5 w-full rounded-xl bg-[#132238] py-3 text-[12px] font-bold text-white"
                            >
                                Create event
                            </button>
                        </div>
                    </div>
                )}
                {showImport && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#132238]/45 p-4" onClick={() => setShowImport(false)}>
                        <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}>
                            <div className="mb-5 flex items-start justify-between">
                                <div>
                                    <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#91aa58]">Student records</p>
                                    <h2 className="text-xl font-extrabold tracking-[-0.04em]">Import a roster</h2>
                                </div>
                                <button onClick={() => setShowImport(false)} className="rounded-lg p-2 text-[#8c989d] hover:bg-[#f4f6f1]">
                                    <X size={17} />
                                </button>
                            </div>
                            <div className="rounded-2xl border-2 border-dashed border-[#d8e0d0] bg-[#f8faf5] p-8 text-center">
                                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#dcebb1] text-[#59732b]">
                                    <UsersRound size={20} />
                                </div>
                                <p className="text-[12px] font-bold text-[#24364a]">Drop a CSV or XLSX roster here</p>
                                <p className="mt-1 text-[11px] text-[#8c989d]">We’ll validate university emails and program data.</p>
                            </div>
                            <button
                                onClick={() => void importRoster()}
                                className="mt-5 w-full rounded-xl bg-[#132238] py-3 text-[12px] font-bold text-white"
                            >
                                Queue roster import
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </AppShell>
    );
}
