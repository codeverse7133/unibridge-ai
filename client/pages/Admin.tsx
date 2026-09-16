import { useEffect, useMemo, useState } from 'react';
import {
    AlertTriangle,
    ArrowUpRight,
    Check,
    ChevronDown,
    Clock3,
    FileCheck2,
    MoreHorizontal,
    Search,
    ShieldAlert,
    ShieldCheck,
    Sparkles,
    UsersRound,
    X,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const initialQueue = [
    {
        id: 'MOD-2491',
        type: 'Job post',
        title: 'Work from anywhere — earn $8,000/month',
        owner: 'Bright Future LLC',
        reason: 'Unrealistic salary claim',
        age: '8 min ago',
        risk: 'High',
        color: '#f8dfd2',
        icon: AlertTriangle,
    },
    {
        id: 'MOD-2490',
        type: 'Company',
        title: 'Nova Technologies',
        owner: 'Business verification',
        reason: 'Registration document review',
        age: '24 min ago',
        risk: 'Medium',
        color: '#f3d6a2',
        icon: FileCheck2,
    },
    {
        id: 'MOD-2488',
        type: 'Job post',
        title: 'Senior AI Architect Intern',
        owner: 'Kiteworks Vietnam',
        reason: 'Possible seniority mismatch',
        age: '41 min ago',
        risk: 'Low',
        color: '#e5f0fb',
        icon: ShieldAlert,
    },
    {
        id: 'MOD-2485',
        type: 'Company',
        title: 'Southeast Asia Ventures',
        owner: 'Business verification',
        reason: 'Domain does not match',
        age: '1 hr ago',
        risk: 'High',
        color: '#f8dfd2',
        icon: ShieldAlert,
    },
    {
        id: 'MOD-2481',
        type: 'Job post',
        title: 'Unpaid full-time developer role',
        owner: 'Pixel Junction',
        reason: 'Policy: compensation missing',
        age: '2 hrs ago',
        risk: 'Medium',
        color: '#f3d6a2',
        icon: AlertTriangle,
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

export default function Admin() {
    const [queue, setQueue] = useState<typeof initialQueue>([]);
    const [activeTab, setActiveTab] = useState('All items');
    const [query, setQuery] = useState('');
    const [toastMessage, setToastMessage] = useState('');
    const tabs = ['All items', 'Job posts', 'Companies'];

    useEffect(() => {
        Promise.all([api.moderateJobs(), api.moderateCompanies()])
            .then(([jobsResponse, companiesResponse]) => {
                const cases = [...jobsResponse.data, ...companiesResponse.data].map((item) => ({
                    id: item.id,
                    type: item.subjectType === 'JOB' ? 'Job post' : 'Company',
                    title: item.subjectTitle,
                    owner: item.subjectType === 'JOB' ? 'Verified employer' : 'Business verification',
                    reason: item.reason,
                    age: 'just now',
                    risk: item.risk,
                    color: item.risk === 'HIGH' ? '#f8dfd2' : item.risk === 'MEDIUM' ? '#f3d6a2' : '#e5f0fb',
                    icon: item.risk === 'HIGH' ? ShieldAlert : item.subjectType === 'COMPANY' ? FileCheck2 : AlertTriangle,
                }));
                setQueue(cases);
            })
            .catch(() => undefined);
    }, []);
    const filteredQueue = useMemo(
        () =>
            queue.filter(
                (item) =>
                    (activeTab === 'All items' || (activeTab === 'Job posts' ? item.type === 'Job post' : item.type === 'Company')) &&
                    `${item.title} ${item.owner} ${item.reason}`.toLowerCase().includes(query.toLowerCase()),
            ),
        [activeTab, query, queue],
    );
    const resolve = async (id: string, action: 'approve' | 'reject' | 'escalate') => {
        try {
            await api.moderate(id, action);
            setQueue((current) => current.filter((item) => item.id !== id));
            setToastMessage(`${id} ${action}d`);
            setTimeout(() => setToastMessage(''), 2200);
        } catch {
            toast.error('Moderation action could not be completed');
        }
    };
    return (
        <AppShell>
            <div className="mx-auto max-w-[1450px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
                <div className="mb-8 flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
                    <div>
                        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#e5f0fb] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#58779c]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#78a1d0]" /> Systems operational
                        </div>
                        <h1 className="text-[30px] font-extrabold tracking-[-0.055em] text-[#132238] sm:text-[36px]">
                            Platform control <span className="text-[#df7469]">room.</span>
                        </h1>
                        <p className="mt-2 text-[13px] text-[#71808e]">Keep the talent network trusted, healthy, and moving.</p>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-bold text-[#71808e]">
                        <span className="h-2 w-2 rounded-full bg-[#8bad3e]" /> Last synced just now{' '}
                        <button className="ml-2 rounded-xl border border-[#dfe6d8] bg-white p-2 text-[#6d7c87]">
                            <MoreHorizontal size={16} />
                        </button>
                    </div>
                </div>

                <div className="mb-6 grid gap-4 xl:grid-cols-4">
                    <Metric label="Items to review" value={`${queue.length}`} note="6 high-risk flags" icon={ShieldAlert} tone="#f8dfd2" />
                    <Metric label="Pending companies" value="08" note="3 high risk" icon={FileCheck2} tone="#f3d6a2" />
                    <Metric label="Active users" value="18.4k" note="+12% this month" icon={UsersRound} tone="#c5d7f0" />
                    <Metric label="AI runs today" value="2,486" note="99.4% healthy" icon={Sparkles} tone="#dcebb1" />
                </div>

                <div className="mb-6 grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
                    <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
                        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                            <div>
                                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9aa5a0]">Human review required</p>
                                <h2 className="text-[18px] font-extrabold tracking-[-0.04em]">Moderation queue</h2>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="flex items-center gap-2 rounded-xl bg-[#f5f7f2] px-3">
                                    <Search size={14} className="text-[#9aa5a0]" />
                                    <input
                                        value={query}
                                        onChange={(event) => setQuery(event.target.value)}
                                        className="h-9 w-28 bg-transparent text-[10px] font-semibold outline-none placeholder:text-[#a4aeae] sm:w-36"
                                        placeholder="Search queue"
                                    />
                                </div>
                                <button className="rounded-xl border border-[#e2e8df] p-2.5 text-[#7b898f]">
                                    <ChevronDown size={15} />
                                </button>
                            </div>
                        </div>
                        <div className="mb-3 flex gap-1 rounded-xl bg-[#f4f6f1] p-1">
                            {tabs.map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={cn(
                                        'rounded-lg px-3 py-2 text-[10px] font-bold transition',
                                        activeTab === tab ? 'bg-white text-[#132238] shadow-sm' : 'text-[#8b9790]',
                                    )}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>
                        <div className="space-y-2">
                            {filteredQueue.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.id}
                                        className="flex flex-col gap-3 rounded-2xl border border-[#edf0ea] p-3.5 transition hover:border-[#d5dfc8] sm:flex-row sm:items-center"
                                    >
                                        <div
                                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                                            style={{ backgroundColor: item.color }}
                                        >
                                            <Icon size={16} className="text-[#132238]" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="mb-1 flex flex-wrap items-center gap-2">
                                                <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#a0aaa5]">{item.id}</span>
                                                <span
                                                    className={cn(
                                                        'rounded-full px-2 py-0.5 text-[9px] font-extrabold',
                                                        item.risk === 'High'
                                                            ? 'bg-[#f8dfd2] text-[#b45d51]'
                                                            : item.risk === 'Medium'
                                                              ? 'bg-[#f8ead8] text-[#a47536]'
                                                              : 'bg-[#e5f0fb] text-[#5e7ea3]',
                                                    )}
                                                >
                                                    {item.risk} risk
                                                </span>
                                            </div>
                                            <p className="truncate text-[11px] font-bold text-[#24364a]">{item.title}</p>
                                            <p className="mt-1 truncate text-[10px] text-[#8c989d]">
                                                {item.owner} · {item.reason} · {item.age}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 gap-2">
                                            <button
                                                onClick={() => void resolve(item.id, 'approve')}
                                                className="inline-flex items-center gap-1 rounded-lg bg-[#edf3de] px-2.5 py-2 text-[10px] font-extrabold text-[#648030] transition hover:bg-[#dcebb1]"
                                            >
                                                <Check size={13} /> Approve
                                            </button>
                                            <button
                                                onClick={() => void resolve(item.id, 'escalate')}
                                                className="inline-flex items-center gap-1 rounded-lg border border-[#e4e9df] px-2.5 py-2 text-[10px] font-extrabold text-[#b45d51] transition hover:bg-[#f8dfd2]"
                                            >
                                                <X size={13} /> Escalate
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                            {filteredQueue.length === 0 && (
                                <div className="rounded-2xl bg-[#f5f7f2] p-8 text-center text-[12px] font-semibold text-[#8c989d]">
                                    No moderation items match this view.
                                </div>
                            )}
                        </div>
                        <button className="mt-5 flex items-center gap-1 text-[11px] font-bold text-[#6f8f36]">
                            Open full moderation queue <ArrowUpRight size={14} />
                        </button>
                    </section>
                    <aside className="space-y-6">
                        <section className="rounded-[22px] bg-[#132238] p-5 text-white sm:p-6">
                            <div className="mb-5 flex items-center justify-between">
                                <div>
                                    <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#93a2b4]">System health</p>
                                    <h2 className="text-[19px] font-extrabold tracking-[-0.04em]">Everything is live.</h2>
                                </div>
                                <ShieldCheck size={19} className="text-[#dcebb1]" />
                            </div>
                            <div className="space-y-4">
                                {[
                                    ['API response time', '184ms', 86],
                                    ['AI extraction accuracy', '99.4%', 99],
                                    ['Queue processing', 'On track', 73],
                                ].map(([label, value, width]) => (
                                    <div key={label}>
                                        <div className="mb-2 flex justify-between text-[10px]">
                                            <span className="font-semibold text-[#aebac7]">{label}</span>
                                            <span className="font-extrabold text-[#dcebb1]">{value}</span>
                                        </div>
                                        <div className="h-1.5 rounded-full bg-white/10">
                                            <div className="h-full rounded-full bg-[#dcebb1]" style={{ width: `${width}%` }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <button className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 py-3 text-[10px] font-bold text-[#c5cfda]">
                                View observability <ArrowUpRight size={13} />
                            </button>
                        </section>
                        <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
                            <div className="mb-5 flex items-start justify-between">
                                <div>
                                    <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9aa5a0]">Audit trail</p>
                                    <h2 className="text-[17px] font-extrabold tracking-[-0.04em]">Recent activity</h2>
                                </div>
                                <Clock3 size={16} className="text-[#9aa5a0]" />
                            </div>
                            <div className="space-y-4">
                                {[
                                    ['Nguyen Thanh', 'verified VNG Corporation', '2m ago'],
                                    ['AI quality check', 'flagged 4 duplicate jobs', '18m ago'],
                                    ['Platform Ops', 'updated skill taxonomy', '1h ago'],
                                    ['Le Mai', 'suspended a user account', '2h ago'],
                                ].map(([name, action, time], index) => (
                                    <div key={`${name}-${action}`} className="flex gap-3">
                                        <div className={cn('mt-1 h-2 w-2 shrink-0 rounded-full', index === 1 ? 'bg-[#ef6f67]' : 'bg-[#91b04e]')} />
                                        <div className="min-w-0">
                                            <p className="text-[10px] font-semibold text-[#435566]">
                                                <span className="font-extrabold">{name}</span> {action}
                                            </p>
                                            <p className="mt-1 text-[9px] text-[#a0aaa5]">{time}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </aside>
                </div>

                <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9aa5a0]">Responsible AI</p>
                            <h2 className="text-[17px] font-extrabold tracking-[-0.04em]">Recommendations stay explainable and human-led.</h2>
                            <p className="mt-1 text-[11px] text-[#849197]">
                                No candidate is automatically rejected by AI. All consequential actions remain with verified people.
                            </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2 rounded-xl bg-[#edf3de] px-3 py-2 text-[10px] font-extrabold text-[#648030]">
                            <ShieldCheck size={14} /> Policy checks healthy
                        </div>
                    </div>
                </section>
                {toastMessage && (
                    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#132238] px-4 py-3 text-[11px] font-bold text-white shadow-xl">
                        <Check size={14} className="text-[#dcebb1]" /> {toastMessage}
                    </div>
                )}
            </div>
        </AppShell>
    );
}
