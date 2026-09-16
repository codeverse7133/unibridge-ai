import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowUpRight,
    BriefcaseBusiness,
    CalendarDays,
    Check,
    ChevronRight,
    Clock3,
    FileText,
    MapPin,
    MoreHorizontal,
    Plus,
    Sparkles,
    Target,
    TrendingUp,
    Upload,
    UsersRound,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { applications, events, jobs, profile } from '@/data/unibridge';
import { api } from '@/lib/api';
import type { DashboardResponse } from '@shared/api';
import { cn } from '@/lib/utils';

function SectionHeading({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: React.ReactNode }) {
    return (
        <div className="mb-4 flex items-end justify-between gap-4">
            <div>
                {eyebrow && <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9aa5a0]">{eyebrow}</p>}
                <h2 className="text-[17px] font-extrabold tracking-[-0.03em] text-[#132238]">{title}</h2>
            </div>
            {action}
        </div>
    );
}

function JobRow({ job }: { job: (typeof jobs)[number] }) {
    return (
        <Link to={`/jobs/${job.id}`} className="group flex items-center gap-3 border-b border-[#edf0ea] py-4 last:border-0 first:pt-1 last:pb-1">
            <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[14px] font-extrabold text-[#132238]"
                style={{ backgroundColor: job.companyColor }}
            >
                {job.companyMark}
            </div>
            <div className="min-w-0 flex-1">
                <div className="mb-0.5 flex items-center gap-2">
                    <h3 className="truncate text-[12px] font-bold text-[#24364a] group-hover:text-[#e06b60]">{job.title}</h3>
                    <span className="hidden rounded-full bg-[#edf3de] px-2 py-0.5 text-[9px] font-bold text-[#59732b] sm:inline-flex">
                        {job.type}
                    </span>
                </div>
                <p className="text-[11px] text-[#88949e]">
                    {job.company} · {job.location}
                </p>
            </div>
            <div className="text-right">
                <p className="text-[14px] font-extrabold text-[#59732b]">{job.match}%</p>
                <p className="text-[9px] font-bold uppercase tracking-wide text-[#a0aaa1]">match</p>
            </div>
            <ChevronRight size={15} className="text-[#b7c0b8] transition group-hover:translate-x-0.5 group-hover:text-[#132238]" />
        </Link>
    );
}

export default function Index() {
    const [activeTab, setActiveTab] = useState<'recommended' | 'recent'>('recommended');
    const [showUpload, setShowUpload] = useState(false);
    const [liveDashboard, setLiveDashboard] = useState<DashboardResponse | null>(null);
    const visibleJobs = activeTab === 'recommended' ? jobs.slice(0, 3) : jobs.slice(1, 4);

    useEffect(() => {
        api.dashboard()
            .then(setLiveDashboard)
            .catch(() => undefined);
    }, []);

    return (
        <AppShell>
            <div className="mx-auto max-w-[1450px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
                <div className="mb-8 flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
                    <div>
                        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#eaf1dc] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#66832e]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#8bad3e]" /> Tuesday, June 18, 2024
                        </div>
                        <h1 className="text-[30px] font-extrabold tracking-[-0.055em] text-[#132238] sm:text-[36px]">
                            Good morning, Linh<span className="text-[#ef6f67]">.</span>
                        </h1>
                        <p className="mt-2 text-[13px] text-[#71808e]">Here’s your path to the next opportunity.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="hidden items-center gap-3 rounded-2xl border border-[#e2e7dc] bg-white px-4 py-3 sm:flex">
                            <div className="relative h-9 w-9">
                                <svg className="h-9 w-9 -rotate-90" viewBox="0 0 36 36">
                                    <circle cx="18" cy="18" r="15" fill="none" stroke="#edf0e8" strokeWidth="4" />
                                    <circle
                                        cx="18"
                                        cy="18"
                                        r="15"
                                        fill="none"
                                        stroke="#91b04e"
                                        strokeWidth="4"
                                        strokeDasharray="94"
                                        strokeDashoffset="21"
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <span className="absolute inset-0 flex items-center justify-center text-[9px] font-extrabold text-[#59732b]">
                                    78%
                                </span>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-wide text-[#9aa5a0]">Profile strength</p>
                                <p className="text-[12px] font-bold text-[#24364a]">Almost there</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowUpload(true)}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#132238] px-4 py-3 text-[12px] font-bold text-white shadow-[0_7px_18px_rgba(19,34,56,0.15)] transition hover:-translate-y-0.5 hover:bg-[#1c304b]"
                        >
                            <Upload size={15} /> Update CV
                        </button>
                    </div>
                </div>

                <div className="mb-6 grid gap-4 xl:grid-cols-[1.35fr_1fr_1fr_1fr]">
                    <div className="relative overflow-hidden rounded-[22px] bg-[#132238] p-5 text-white sm:p-6">
                        <div className="absolute -right-8 -top-12 h-36 w-36 rounded-full border-[18px] border-[#ffffff0d]" />
                        <div className="absolute -bottom-16 right-16 h-40 w-40 rounded-full border-[22px] border-[#dcebb11a]" />
                        <div className="relative">
                            <div className="mb-6 flex items-center justify-between">
                                <span className="flex items-center gap-2 text-[11px] font-bold text-[#c0cbd8]">
                                    <Sparkles size={14} className="text-[#dcebb1]" /> Your AI match score
                                </span>
                                <span className="rounded-full bg-[#dcebb1]/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-[#dcebb1]">
                                    This week
                                </span>
                            </div>
                            <div className="flex items-end gap-3">
                                <span className="text-[54px] font-extrabold leading-[0.9] tracking-[-0.08em] text-[#dcebb1]">87</span>
                                <span className="mb-1 text-[20px] font-bold text-[#dcebb1]">%</span>
                                <span className="mb-1.5 text-[11px] text-[#9eacbc]">+12% from last week</span>
                            </div>
                            <p className="mt-4 max-w-[230px] text-[11px] leading-5 text-[#a8b5c5]">
                                Your skills are aligning with more roles in product and frontend.
                            </p>
                        </div>
                    </div>
                    {[
                        {
                            label: 'Active applications',
                            value: liveDashboard ? liveDashboard.applications.length.toString().padStart(2, '0') : '03',
                            icon: BriefcaseBusiness,
                            note: '+1 this week',
                            color: '#f4b8a7',
                        },
                        {
                            label: 'Saved opportunities',
                            value: liveDashboard ? liveDashboard.savedJobs.toString() : '12',
                            icon: Target,
                            note: '4 new matches',
                            color: '#dcebb1',
                        },
                        { label: 'Profile views', value: '28', icon: UsersRound, note: '+18% this week', color: '#c5d7f0' },
                    ].map((stat) => (
                        <div key={stat.label} className="rounded-[22px] border border-[#e5e9df] bg-white p-5">
                            <div className="mb-7 flex items-start justify-between">
                                <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: stat.color }}>
                                    <stat.icon size={17} className="text-[#132238]" />
                                </span>
                                <MoreHorizontal size={17} className="text-[#b1b9b1]" />
                            </div>
                            <p className="text-[30px] font-extrabold tracking-[-0.06em] text-[#132238]">{stat.value}</p>
                            <p className="mt-1 text-[11px] font-semibold text-[#697887]">{stat.label}</p>
                            <div className="mt-3 flex items-center gap-1 text-[10px] font-bold text-[#709137]">
                                <TrendingUp size={12} /> {stat.note}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid gap-6 xl:grid-cols-[1.32fr_0.68fr]">
                    <div className="space-y-6">
                        <section className="rounded-[22px] border border-[#e5e9df] bg-white p-5 sm:p-6">
                            <SectionHeading
                                eyebrow="Curated for your profile"
                                title="Recommended for you"
                                action={
                                    <Link
                                        to="/jobs"
                                        className="flex items-center gap-1 text-[11px] font-extrabold text-[#6f8f36] hover:text-[#4f6d21]"
                                    >
                                        View all <ArrowUpRight size={14} />
                                    </Link>
                                }
                            />
                            <div className="mb-4 flex gap-1 rounded-xl bg-[#f4f6f1] p-1">
                                <button
                                    onClick={() => setActiveTab('recommended')}
                                    className={cn(
                                        'rounded-lg px-3 py-2 text-[11px] font-bold transition',
                                        activeTab === 'recommended' ? 'bg-white text-[#132238] shadow-sm' : 'text-[#8b978e]',
                                    )}
                                >
                                    Top matches
                                </button>
                                <button
                                    onClick={() => setActiveTab('recent')}
                                    className={cn(
                                        'rounded-lg px-3 py-2 text-[11px] font-bold transition',
                                        activeTab === 'recent' ? 'bg-white text-[#132238] shadow-sm' : 'text-[#8b978e]',
                                    )}
                                >
                                    Recently added
                                </button>
                            </div>
                            {visibleJobs.map((job) => (
                                <JobRow key={job.id} job={job} />
                            ))}
                        </section>

                        <section className="rounded-[22px] border border-[#e5e9df] bg-white p-5 sm:p-6">
                            <SectionHeading
                                eyebrow="Keep moving"
                                title="Application progress"
                                action={
                                    <Link to="/applications" className="text-[11px] font-extrabold text-[#6f8f36]">
                                        See all applications
                                    </Link>
                                }
                            />
                            <div className="space-y-5">
                                {applications.map((application) => (
                                    <div key={application.company} className="flex items-center gap-3">
                                        <div
                                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[12px] font-extrabold text-[#132238]"
                                            style={{ backgroundColor: application.color }}
                                        >
                                            {application.logo}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="mb-1 flex justify-between gap-3">
                                                <p className="truncate text-[11px] font-bold text-[#24364a]">{application.role}</p>
                                                <span className="shrink-0 text-[10px] font-bold text-[#7a8892]">{application.status}</span>
                                            </div>
                                            <div className="h-1.5 overflow-hidden rounded-full bg-[#edf0e8]">
                                                <div className="h-full rounded-full bg-[#90ad4d]" style={{ width: `${application.progress}%` }} />
                                            </div>
                                            <p className="mt-1.5 text-[10px] text-[#9aa5a0]">{application.company}</p>
                                        </div>
                                        <span className="hidden text-[11px] font-extrabold text-[#688433] sm:block">{application.progress}%</span>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>

                    <div className="space-y-6">
                        <section className="rounded-[22px] bg-[#dcebb1] p-5 sm:p-6">
                            <div className="mb-5 flex items-start justify-between">
                                <div>
                                    <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#718d3c]">Next best action</p>
                                    <h2 className="max-w-[200px] text-[20px] font-extrabold leading-6 tracking-[-0.04em] text-[#132238]">
                                        Make your profile work harder.
                                    </h2>
                                </div>
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#132238] text-[#dcebb1]">
                                    <Sparkles size={18} />
                                </div>
                            </div>
                            <p className="mb-5 text-[11px] leading-5 text-[#5c7136]">
                                Adding your latest project could unlock 6 more high-fit opportunities.
                            </p>
                            <div className="mb-4 flex items-center gap-3 rounded-2xl bg-white/60 p-3">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f4b8a7]">
                                    <FileText size={15} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-[11px] font-bold text-[#24364a]">Add a featured project</p>
                                    <p className="text-[10px] text-[#79905a]">Takes about 3 minutes</p>
                                </div>
                                <ChevronRight size={15} />
                            </div>
                            <button
                                onClick={() => setShowUpload(true)}
                                className="w-full rounded-xl bg-[#132238] py-3 text-[11px] font-bold text-white transition hover:bg-[#203654]"
                            >
                                Improve my profile
                            </button>
                        </section>

                        <section className="rounded-[22px] border border-[#e5e9df] bg-white p-5 sm:p-6">
                            <SectionHeading
                                eyebrow="Don't miss out"
                                title="Upcoming events"
                                action={
                                    <Link to="/events" className="text-[11px] font-extrabold text-[#6f8f36]">
                                        Calendar
                                    </Link>
                                }
                            />
                            <div className="space-y-4">
                                {events.map((event) => (
                                    <Link key={event.title} to="/events" className="group flex gap-3">
                                        <div
                                            className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl"
                                            style={{ backgroundColor: event.color }}
                                        >
                                            <span className="text-[17px] font-extrabold leading-4 text-[#132238]">{event.day}</span>
                                            <span className="text-[8px] font-extrabold tracking-wider text-[#667459]">{event.month}</span>
                                        </div>
                                        <div className="min-w-0 pt-0.5">
                                            <p className="truncate text-[11px] font-bold text-[#24364a] group-hover:text-[#e06b60]">{event.title}</p>
                                            <p className="mt-1 flex items-center gap-1 text-[10px] text-[#8a969c]">
                                                <Clock3 size={11} /> {event.meta}
                                            </p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                            <Link
                                to="/events"
                                className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#d6ddd0] py-2.5 text-[10px] font-bold text-[#798776] transition hover:border-[#9eb46c] hover:text-[#59732b]"
                            >
                                <Plus size={13} /> Browse all events
                            </Link>
                        </section>
                    </div>
                </div>

                {showUpload && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#132238]/45 p-4" onClick={() => setShowUpload(false)}>
                        <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}>
                            <div className="mb-5 flex items-start justify-between">
                                <div>
                                    <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#91aa58]">Profile booster</p>
                                    <h2 className="text-xl font-extrabold tracking-[-0.04em]">Add your latest CV</h2>
                                </div>
                                <button onClick={() => setShowUpload(false)} className="rounded-lg p-2 text-[#8c989d] hover:bg-[#f4f6f1]">
                                    ×
                                </button>
                            </div>
                            <div className="rounded-2xl border-2 border-dashed border-[#d8e0d0] bg-[#f8faf5] p-8 text-center">
                                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#dcebb1] text-[#59732b]">
                                    <Upload size={20} />
                                </div>
                                <p className="text-[12px] font-bold text-[#24364a]">Drop your CV here</p>
                                <p className="mt-1 text-[11px] text-[#8c989d]">PDF or DOCX · up to 10MB</p>
                            </div>
                            <button
                                onClick={() => setShowUpload(false)}
                                className="mt-5 w-full rounded-xl bg-[#132238] py-3 text-[12px] font-bold text-white"
                            >
                                Upload & analyze CV
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </AppShell>
    );
}
