import { useEffect, useMemo, useState } from 'react';
import {
    ArrowUpRight,
    BriefcaseBusiness,
    Check,
    ChevronRight,
    Clock3,
    Filter,
    MapPin,
    MoreHorizontal,
    Plus,
    Search,
    Sparkles,
    UsersRound,
    X,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/auth/AuthContext';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const initialRoles = [
    {
        title: 'Frontend Engineer Intern',
        location: 'Ho Chi Minh City · Hybrid',
        applicants: 48,
        stage: '12 new',
        days: 'Closes in 12 days',
        color: '#f3a54a',
        status: 'Open',
    },
    {
        title: 'Product Designer, Early Career',
        location: 'Da Nang · Remote',
        applicants: 36,
        stage: '8 new',
        days: 'Closes in 18 days',
        color: '#b8d86b',
        status: 'Open',
    },
    {
        title: 'Data Analyst Graduate',
        location: 'Ho Chi Minh City · On-site',
        applicants: 27,
        stage: '4 new',
        days: 'Closes in 24 days',
        color: '#c5d7f0',
        status: 'Open',
    },
    {
        title: 'Backend Developer Intern',
        location: 'Hanoi · Hybrid',
        applicants: 31,
        stage: 'Reviewing',
        days: 'Closes in 5 days',
        color: '#ef6f67',
        status: 'Urgent',
    },
];

const candidates = [
    {
        name: 'Nguyen Ha Linh',
        role: 'Frontend Engineer Intern',
        score: 96,
        stage: 'Interview',
        initials: 'NL',
        color: '#f4b8a7',
        school: 'RMIT University Vietnam',
    },
    {
        name: 'Tran Minh Khoa',
        role: 'Product Designer, Early Career',
        score: 92,
        stage: 'Shortlisted',
        initials: 'TK',
        color: '#c5d7f0',
        school: 'University of Economics HCMC',
    },
    { name: 'Le Anh Thu', role: 'Frontend Engineer Intern', score: 89, stage: 'New', initials: 'LT', color: '#dcebb1', school: 'FPT University' },
    {
        name: 'Pham Gia Huy',
        role: 'Data Analyst Graduate',
        score: 86,
        stage: 'Assessment',
        initials: 'PH',
        color: '#f3d6a2',
        school: 'Ton Duc Thang University',
    },
];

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
            <p className="mt-3 text-[10px] font-bold text-[#71913a]">{note}</p>
        </div>
    );
}

export default function Enterprise() {
    const { user } = useAuth();
    const companyId = user?.companyId ?? '50000000-0000-0000-0000-000000000001';
    const [roles, setRoles] = useState(initialRoles);
    const [pipelineCandidates, setPipelineCandidates] = useState(candidates);
    const [candidateFilter, setCandidateFilter] = useState('All candidates');
    const [showCreate, setShowCreate] = useState(false);
    const [roleTitle, setRoleTitle] = useState('');
    useEffect(() => {
        Promise.all([api.companyJobs(companyId), api.companyApplications(companyId)])
            .then(([jobResponse, applicationResponse]) => {
                const applicationCounts = applicationResponse.data.reduce<Record<string, number>>(
                    (counts, application) => ({ ...counts, [application.jobId]: (counts[application.jobId] ?? 0) + 1 }),
                    {},
                );
                setRoles(
                    jobResponse.data.map((job, index) => ({
                        title: job.title,
                        location: `${job.location} · ${job.workModel}`,
                        applicants: applicationCounts[job.id] ?? 0,
                        stage: job.status === 'DRAFT' ? 'Draft' : 'Open',
                        days: job.status === 'DRAFT' ? 'Not published' : `Closes ${job.deadline}`,
                        color: ['#f3a54a', '#b8d86b', '#c5d7f0', '#ef6f67'][index % 4],
                        status: job.status === 'DRAFT' ? 'Draft' : 'Open',
                    })),
                );
                setPipelineCandidates(
                    applicationResponse.data.map((application, index) => ({
                        name: application.studentName ?? 'Verified student',
                        role: application.jobTitle,
                        score: 0,
                        stage: application.status === 'INTERVIEW' ? 'Interview' : application.status === 'SCREENING' ? 'Shortlisted' : 'New',
                        initials: (application.studentName ?? 'VS').slice(0, 2).toUpperCase(),
                        color: ['#f4b8a7', '#c5d7f0', '#dcebb1', '#f3d6a2'][index % 4],
                        school: application.universityName ?? 'Verified university',
                    })),
                );
            })
            .catch(() => undefined);
    }, [companyId]);
    const filteredCandidates = useMemo(
        () =>
            candidateFilter === 'All candidates' ? pipelineCandidates : pipelineCandidates.filter((candidate) => candidate.stage === candidateFilter),
        [candidateFilter, pipelineCandidates],
    );
    const createRole = async () => {
        if (!roleTitle.trim()) return;
        try {
            await api.createJob({
                companyId,
                title: roleTitle,
                type: 'INTERNSHIP',
                workModel: 'HYBRID',
                location: 'Ho Chi Minh City',
                status: 'DRAFT',
                requiredSkills: [],
                preferredSkills: [],
            });
            setRoles((current) => [
                {
                    title: roleTitle,
                    location: 'Ho Chi Minh City · Hybrid',
                    applicants: 0,
                    stage: 'Draft',
                    days: 'Not published',
                    color: '#d7c7ed',
                    status: 'Draft',
                },
                ...current,
            ]);
            setRoleTitle('');
            setShowCreate(false);
            toast.success('Draft role created');
        } catch {
            toast.error('Could not create role');
        }
    };

    return (
        <AppShell>
            <div className="mx-auto max-w-[1450px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
                <div className="mb-8 flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
                    <div>
                        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#f8ead8] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#9a6d32]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#f3a54a]" /> Hiring workspace
                        </div>
                        <h1 className="text-[30px] font-extrabold tracking-[-0.055em] text-[#132238]">
                            Build the team that <span className="text-[#df7469]">moves forward.</span>
                        </h1>
                        <p className="mt-2 text-[13px] text-[#71808e]">Find verified early-career talent with less noise and more signal.</p>
                    </div>
                    <button
                        onClick={() => setShowCreate(true)}
                        className="inline-flex items-center gap-2 self-start rounded-xl bg-[#132238] px-4 py-3 text-[11px] font-bold text-white shadow-[0_7px_18px_rgba(19,34,56,0.15)] transition hover:bg-[#203654] xl:self-auto"
                    >
                        <Plus size={15} /> Post a new role
                    </button>
                </div>

                <div className="mb-6 grid gap-4 xl:grid-cols-4">
                    <Metric
                        label="Open roles"
                        value={`${roles.filter((role) => role.status !== 'Draft').length}`}
                        note="2 close this week"
                        icon={BriefcaseBusiness}
                        tone="#dcebb1"
                    />
                    <Metric label="Active candidates" value="142" note="18 added this week" icon={UsersRound} tone="#c5d7f0" />
                    <Metric label="Interviews this week" value="12" note="4 scheduled today" icon={Clock3} tone="#f4b8a7" />
                    <Metric label="Offer acceptance" value="84%" note="+9% vs last cycle" icon={Check} tone="#f3d6a2" />
                </div>

                <div className="mb-6 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
                    <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
                        <div className="mb-5 flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9aa5a0]">Your hiring campaigns</p>
                                <h2 className="text-[18px] font-extrabold tracking-[-0.04em]">Active roles</h2>
                            </div>
                            <button className="rounded-lg p-2 text-[#93a09f] hover:bg-[#f4f6f1]">
                                <MoreHorizontal size={16} />
                            </button>
                        </div>
                        <div className="space-y-1">
                            {roles.map((role) => (
                                <div
                                    key={role.title}
                                    className="group flex items-center gap-3 rounded-xl border-b border-[#edf0ea] py-4 last:border-0"
                                >
                                    <div
                                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[13px] font-extrabold text-[#132238]"
                                        style={{ backgroundColor: role.color }}
                                    >
                                        <BriefcaseBusiness size={16} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="mb-1 flex items-center gap-2">
                                            <p className="truncate text-[12px] font-bold text-[#24364a]">{role.title}</p>
                                            <span
                                                className={cn(
                                                    'hidden rounded-full px-2 py-0.5 text-[9px] font-bold sm:inline',
                                                    role.status === 'Urgent'
                                                        ? 'bg-[#f8dfd2] text-[#b45d51]'
                                                        : role.status === 'Draft'
                                                          ? 'bg-[#f0edf6] text-[#796c93]'
                                                          : 'bg-[#edf3de] text-[#648030]',
                                                )}
                                            >
                                                {role.status}
                                            </span>
                                        </div>
                                        <p className="truncate text-[10px] text-[#8c989d]">{role.location}</p>
                                        <div className="mt-2 flex items-center gap-3 text-[9px] font-semibold text-[#94a09f]">
                                            <span>{role.applicants} applicants</span>
                                            <span className="text-[#71913a]">{role.stage}</span>
                                            <span>{role.days}</span>
                                        </div>
                                    </div>
                                    <button
                                        className="rounded-lg p-2 text-[#abb5b3] opacity-0 transition group-hover:opacity-100 hover:bg-[#f4f6f1] hover:text-[#132238]"
                                        aria-label={`Open ${role.title}`}
                                    >
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button onClick={() => setShowCreate(true)} className="mt-4 flex items-center gap-1 text-[11px] font-bold text-[#6f8f36]">
                            <Plus size={14} /> Create another campaign
                        </button>
                    </section>
                    <section className="rounded-[22px] bg-[#132238] p-5 text-white sm:p-6">
                        <div className="mb-5 flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#93a2b4]">Talent radar</p>
                                <h2 className="text-[19px] font-extrabold tracking-[-0.04em]">Your best-fit talent pool</h2>
                            </div>
                            <Sparkles size={18} className="text-[#dcebb1]" />
                        </div>
                        <div className="mb-6 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                            <div className="mb-3 flex items-end justify-between">
                                <div>
                                    <p className="text-[10px] font-bold text-[#9eacbc]">Average match score</p>
                                    <p className="mt-1 text-[36px] font-extrabold leading-none tracking-[-0.08em] text-[#dcebb1]">
                                        89<span className="text-[18px]">%</span>
                                    </p>
                                </div>
                                <div className="flex h-14 w-14 items-center justify-center rounded-full border-[5px] border-[#dcebb1] border-r-white/10 text-[10px] font-bold text-[#dcebb1]">
                                    +14%
                                </div>
                            </div>
                            <div className="flex gap-1">
                                <span className="h-1.5 flex-1 rounded-full bg-[#dcebb1]" />
                                <span className="h-1.5 flex-1 rounded-full bg-[#dcebb1]" />
                                <span className="h-1.5 flex-1 rounded-full bg-[#dcebb1]" />
                                <span className="h-1.5 flex-1 rounded-full bg-[#dcebb1]" />
                                <span className="h-1.5 flex-1 rounded-full bg-white/15" />
                            </div>
                        </div>
                        <p className="mb-4 text-[11px] leading-5 text-[#b4c0cd]">
                            AI surfaced 12 candidates across 3 roles with strong project evidence and verified university status.
                        </p>
                        <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#dcebb1] py-3 text-[11px] font-extrabold text-[#132238] transition hover:bg-[#e8f2c7]">
                            Review talent pool <ArrowUpRight size={14} />
                        </button>
                    </section>
                </div>

                <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
                    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div>
                            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9aa5a0]">Pipeline activity</p>
                            <h2 className="text-[18px] font-extrabold tracking-[-0.04em]">Candidates needing your attention</h2>
                        </div>
                        <div className="flex gap-1 rounded-xl bg-[#f4f6f1] p-1">
                            {['All candidates', 'New', 'Shortlisted', 'Interview'].map((filter) => (
                                <button
                                    key={filter}
                                    onClick={() => setCandidateFilter(filter)}
                                    className={cn(
                                        'rounded-lg px-2.5 py-2 text-[10px] font-bold transition',
                                        candidateFilter === filter ? 'bg-white text-[#132238] shadow-sm' : 'text-[#8b9790]',
                                    )}
                                >
                                    {filter}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <div className="min-w-[700px]">
                            <div className="grid grid-cols-[1.3fr_1.3fr_0.5fr_0.7fr_0.2fr] gap-4 border-b border-[#edf0ea] px-3 pb-3 text-[9px] font-bold uppercase tracking-[0.14em] text-[#a0aaa5]">
                                <span>Candidate</span>
                                <span>Applied role</span>
                                <span>AI match</span>
                                <span>Stage</span>
                                <span />
                            </div>
                            {filteredCandidates.map((candidate) => (
                                <div
                                    key={candidate.name}
                                    className="grid grid-cols-[1.3fr_1.3fr_0.5fr_0.7fr_0.2fr] items-center gap-4 rounded-xl border-b border-[#edf0ea] px-3 py-4 last:border-0"
                                >
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="flex h-8 w-8 items-center justify-center rounded-full text-[9px] font-extrabold text-[#132238]"
                                            style={{ backgroundColor: candidate.color }}
                                        >
                                            {candidate.initials}
                                        </div>
                                        <div>
                                            <p className="text-[11px] font-bold text-[#24364a]">{candidate.name}</p>
                                            <p className="text-[9px] text-[#8c989d]">{candidate.school}</p>
                                        </div>
                                    </div>
                                    <p className="text-[10px] font-semibold text-[#657682]">{candidate.role}</p>
                                    <span className="text-[13px] font-extrabold text-[#6c8e34]">{candidate.score}%</span>
                                    <span
                                        className={cn(
                                            'w-fit rounded-full px-2.5 py-1 text-[9px] font-bold',
                                            candidate.stage === 'Interview'
                                                ? 'bg-[#f8dfd2] text-[#b45d51]'
                                                : candidate.stage === 'New'
                                                  ? 'bg-[#e5f0fb] text-[#5c7ca2]'
                                                  : 'bg-[#edf3de] text-[#648030]',
                                        )}
                                    >
                                        {candidate.stage}
                                    </span>
                                    <button className="text-[#a4afb1] hover:text-[#132238]" aria-label={`View ${candidate.name}`}>
                                        <ChevronRight size={15} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {showCreate && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#132238]/45 p-4" onClick={() => setShowCreate(false)}>
                        <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}>
                            <div className="mb-5 flex items-start justify-between">
                                <div>
                                    <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#91aa58]">New hiring campaign</p>
                                    <h2 className="text-xl font-extrabold tracking-[-0.04em]">Tell us who you’re looking for.</h2>
                                </div>
                                <button onClick={() => setShowCreate(false)} className="rounded-lg p-2 text-[#8c989d] hover:bg-[#f4f6f1]">
                                    <X size={17} />
                                </button>
                            </div>
                            <label className="mb-2 block text-[11px] font-bold text-[#536474]">Role title</label>
                            <input
                                value={roleTitle}
                                onChange={(event) => setRoleTitle(event.target.value)}
                                autoFocus
                                className="mb-4 h-12 w-full rounded-xl border border-[#dfe6d8] bg-[#f8faf5] px-4 text-[12px] font-semibold text-[#24364a] outline-none focus:border-[#aabf79]"
                                placeholder="e.g. Product Marketing Intern"
                            />
                            <div className="mb-5 grid gap-3 sm:grid-cols-2">
                                <div className="rounded-xl bg-[#f5f7f2] p-3">
                                    <p className="text-[10px] font-bold text-[#9aa5a0]">Suggested level</p>
                                    <p className="mt-1 text-[11px] font-bold text-[#435566]">Internship / Fresher</p>
                                </div>
                                <div className="rounded-xl bg-[#f5f7f2] p-3">
                                    <p className="text-[10px] font-bold text-[#9aa5a0]">AI assistance</p>
                                    <p className="mt-1 text-[11px] font-bold text-[#435566]">JD quality check on</p>
                                </div>
                            </div>
                            <button
                                onClick={() => void createRole()}
                                className="w-full rounded-xl bg-[#132238] py-3 text-[12px] font-bold text-white"
                            >
                                Create draft role
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </AppShell>
    );
}
