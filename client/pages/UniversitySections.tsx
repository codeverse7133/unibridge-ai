import { useEffect, useState } from 'react';
import { Activity, Building2, CalendarDays, Check, ClipboardCheck, GraduationCap, Plus, ShieldCheck, Trash2, UsersRound } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/auth/AuthContext';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import type { StudentProfile, UniversityAnalytics } from '@shared/api';

const universityId = (user?: { universityId?: string }) => user?.universityId ?? '10000000-0000-0000-0000-000000000001';

export function UniversityStudents() {
    const { user } = useAuth();
    const id = universityId(user);
    const [students, setStudents] = useState<StudentProfile[]>([]);
    useEffect(() => {
        api.universityStudents(id)
            .then((response) => setStudents(response.data))
            .catch(() => toast.error('Could not load student verification'));
    }, [id]);
    const verify = async (studentId: string) => {
        try {
            await api.verifyStudent(id, studentId);
            toast.success('Student verified');
            setStudents((current) => current.filter((student) => student.id !== studentId));
        } catch {
            toast.error('Could not verify student');
        }
    };
    return (
        <UniversityFrame
            eyebrow="Career center / Student verification"
            title="Verify the people behind the profiles."
            description="Review university-linked student records before employers see their strongest signals."
        >
            <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#9aa5a0]">Verification queue</p>
                        <h2 className="text-[18px] font-extrabold">{students.length} student records</h2>
                    </div>
                    <span className="rounded-full bg-[#f8dfd2] px-3 py-1 text-[10px] font-bold text-[#b45d51]">Needs review</span>
                </div>
                {students.length ? (
                    <div className="divide-y divide-[#edf0ea]">
                        {students.map((student) => (
                            <div key={student.id} className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#c5d7f0] text-[11px] font-extrabold">
                                    {(student.displayName ?? 'ST').slice(0, 2).toUpperCase()}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-[12px] font-bold text-[#24364a]">
                                        {student.displayName ?? student.email ?? 'Student profile'}
                                    </p>
                                    <p className="mt-1 text-[10px] text-[#8c989d]">
                                        {student.program} · Class of {student.graduationYear}
                                    </p>
                                </div>
                                <span className="text-[10px] font-semibold text-[#8c989d]">{student.email ?? 'University record'}</span>
                                <button
                                    onClick={() => void verify(student.id)}
                                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#edf3de] px-3 py-2 text-[10px] font-bold text-[#648030]"
                                >
                                    <Check size={13} /> Verify
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <Empty icon={Check} title="Verification queue is clear" body="New university-linked student records will appear here." />
                )}
            </section>
        </UniversityFrame>
    );
}

export function UniversityEmployers() {
    const { user } = useAuth();
    const id = universityId(user);
    const [partners, setPartners] = useState<
        Array<{ companyId: string; status: string; company: { id: string; name: string; industry: string; verified: boolean; activeJobs: number } }>
    >([]);
    const [companies, setCompanies] = useState<Array<{ id: string; name: string; industry: string; verified: boolean; activeJobs: number }>>([]);
    useEffect(() => {
        Promise.all([api.universityPartners(id), api.companies()])
            .then(([partnerResponse, companyResponse]) => {
                setPartners(partnerResponse.data);
                setCompanies(companyResponse.data);
            })
            .catch(() => toast.error('Could not load employer partners'));
    }, [id]);
    const add = async (companyId: string) => {
        try {
            const response = (await api.addUniversityPartner(id, companyId)) as {
                company: (typeof companies)[number];
                companyId: string;
                status: string;
            };
            setPartners((current) => (current.some((item) => item.companyId === companyId) ? current : [...current, response]));
            toast.success('Employer partner added');
        } catch {
            toast.error('Could not add employer partner');
        }
    };
    const remove = async (companyId: string) => {
        try {
            await api.removeUniversityPartner(id, companyId);
            setPartners((current) => current.filter((item) => item.companyId !== companyId));
            toast.success('Partnership removed');
        } catch {
            toast.error('Could not remove partnership');
        }
    };
    const available = companies.filter((company) => !partners.some((partner) => partner.companyId === company.id));
    return (
        <UniversityFrame
            eyebrow="Career center / Employer partners"
            title="Build the network around your students."
            description="Manage verified employer relationships and the opportunities they bring to campus."
        >
            <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#9aa5a0]">Active partnerships</p>
                        <h2 className="text-[18px] font-extrabold">{partners.length} connected employers</h2>
                    </div>
                    <Building2 className="text-[#91b04e]" size={22} />
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                    {partners.map((partner) => (
                        <div key={partner.companyId} className="rounded-2xl border border-[#edf0ea] p-4">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3d6a2] font-extrabold">
                                        {partner.company.name.slice(0, 1)}
                                    </div>
                                    <div>
                                        <p className="text-[12px] font-bold text-[#24364a]">{partner.company.name}</p>
                                        <p className="mt-1 text-[10px] text-[#8c989d]">
                                            {partner.company.industry} · {partner.company.activeJobs} active roles
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => void remove(partner.companyId)}
                                    className="rounded-lg p-2 text-[#a0aaa5] hover:bg-[#f8dfd2] hover:text-[#b45d51]"
                                    aria-label="Remove partnership"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                            <p className="mt-4 inline-flex items-center gap-1 text-[10px] font-bold text-[#648030]">
                                <ShieldCheck size={12} /> {partner.status.toLowerCase()}
                            </p>
                        </div>
                    ))}
                </div>
            </section>
            <section className="mt-5 rounded-[22px] border border-dashed border-[#d7dfd0] bg-white p-5 sm:p-6">
                <p className="mb-3 text-[10px] font-bold uppercase tracking-wider text-[#9aa5a0]">Available employers</p>
                <div className="flex flex-wrap gap-2">
                    {available.map((company) => (
                        <button
                            key={company.id}
                            onClick={() => void add(company.id)}
                            className="inline-flex items-center gap-2 rounded-xl border border-[#dfe6d8] px-3 py-2 text-[10px] font-bold text-[#536474] hover:border-[#aabf79]"
                        >
                            <Plus size={13} /> {company.name}
                        </button>
                    ))}
                    {!available.length && <p className="text-[11px] text-[#8c989d]">All available employers are connected.</p>}
                </div>
            </section>
        </UniversityFrame>
    );
}

export function UniversityEvents() {
    const { user } = useAuth();
    const id = universityId(user);
    const [events, setEvents] = useState<
        Array<{ id: string; title: string; eventType: string; startsAt: string; location?: string; description?: string }>
    >([]);
    const [title, setTitle] = useState('');
    useEffect(() => {
        api.events(id)
            .then((response) => setEvents(response.data))
            .catch(() => toast.error('Could not load events'));
    }, [id]);
    const create = async () => {
        if (!title.trim()) return;
        try {
            const event = (await api.createEvent({
                title,
                eventType: 'CAREER_FAIR',
                startsAt: new Date(Date.now() + 7 * 86400000).toISOString(),
                location: 'University campus',
            })) as (typeof events)[number];
            setEvents((current) => [...current, event]);
            setTitle('');
            toast.success('Career event created');
        } catch {
            toast.error('Could not create event');
        }
    };
    const remove = async (eventId: string) => {
        try {
            await api.deleteEvent(eventId);
            setEvents((current) => current.filter((event) => event.id !== eventId));
            toast.success('Event deleted');
        } catch {
            toast.error('Could not delete event');
        }
    };
    return (
        <UniversityFrame
            eyebrow="Career center / Career events"
            title="Make career programming visible."
            description="Create and maintain the events that connect students with teams, mentors, and employers."
        >
            <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
                <div className="mb-5 flex flex-col gap-3 sm:flex-row">
                    <input
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        placeholder="Event title"
                        className="h-11 flex-1 rounded-xl border border-[#dfe6d8] bg-[#f8faf5] px-3 text-[12px] font-semibold outline-none focus:border-[#aabf79]"
                    />
                    <button
                        onClick={() => void create()}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#132238] px-4 py-3 text-[11px] font-bold text-white"
                    >
                        <Plus size={14} /> Create event
                    </button>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                    {events.map((event) => (
                        <div key={event.id} className="rounded-2xl bg-[#f7f9f4] p-4">
                            <div className="flex items-start justify-between">
                                <CalendarDays className="text-[#91b04e]" size={18} />
                                <button
                                    onClick={() => void remove(event.id)}
                                    className="text-[#a0aaa5] hover:text-[#b45d51]"
                                    aria-label="Delete event"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                            <p className="mt-4 text-[13px] font-bold text-[#24364a]">{event.title}</p>
                            <p className="mt-1 text-[10px] text-[#8c989d]">
                                {new Date(event.startsAt).toLocaleString()} · {event.location ?? 'Location pending'}
                            </p>
                        </div>
                    ))}
                </div>
                {!events.length && (
                    <Empty icon={CalendarDays} title="No career events yet" body="Create the first event for your students and employer partners." />
                )}
            </section>
        </UniversityFrame>
    );
}

export function UniversityAnalytics() {
    const { user } = useAuth();
    const id = universityId(user);
    const [analytics, setAnalytics] = useState<UniversityAnalytics | null>(null);
    useEffect(() => {
        api.universityAnalytics(id)
            .then(setAnalytics)
            .catch(() => toast.error('Could not load analytics'));
    }, [id]);
    const metrics: Array<{ label: string; value: string | number; Icon: typeof UsersRound }> = analytics
        ? [
              ['Verified students', analytics.verifiedStudents, UsersRound],
              ['Active applications', analytics.activeApplications, Activity],
              ['Placement rate', `${analytics.placementRate}%`, GraduationCap],
              ['Employer partners', analytics.employerPartners, Building2],
          ].map(([label, value, Icon]) => ({ label: String(label), value: value as string | number, Icon: Icon as typeof UsersRound }))
        : [];
    return (
        <UniversityFrame
            eyebrow="Career center / Placement analytics"
            title="See where momentum is building."
            description="Use verified student and employer signals to guide the next placement decision."
        >
            {analytics ? (
                <>
                    <div className="grid gap-4 md:grid-cols-4">
                        {metrics.map(({ label, value, Icon }) => (
                            <div key={String(label)} className="rounded-[20px] border border-[#e4e9df] bg-white p-5">
                                <Icon size={18} className="mb-6 text-[#71913a]" />
                                <p className="text-[27px] font-extrabold tracking-[-0.05em]">{value}</p>
                                <p className="mt-1 text-[10px] font-bold text-[#7c898f]">{label}</p>
                            </div>
                        ))}
                    </div>
                    <div className="mt-6 grid gap-6 lg:grid-cols-2">
                        <AnalyticsPanel title="Placement funnel">
                            <div className="space-y-4">
                                {analytics.funnel.map((item) => (
                                    <div key={item.label}>
                                        <div className="mb-1 flex justify-between text-[10px] font-bold">
                                            <span>{item.label}</span>
                                            <span>{item.value.toLocaleString()}</span>
                                        </div>
                                        <div className="h-2 rounded-full bg-[#edf0e8]">
                                            <div
                                                className="h-full rounded-full bg-[#91b04e]"
                                                style={{
                                                    width: `${Math.min(100, (item.value / Math.max(analytics.funnel[0]?.value ?? 1, 1)) * 100)}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </AnalyticsPanel>
                        <AnalyticsPanel title="Employer skill demand">
                            <div className="space-y-4">
                                {analytics.skillDemand.map((item) => (
                                    <div key={item.skill}>
                                        <div className="mb-1 flex justify-between text-[10px] font-bold">
                                            <span>{item.skill}</span>
                                            <span>{item.percentage}%</span>
                                        </div>
                                        <div className="h-2 rounded-full bg-[#edf0e8]">
                                            <div className="h-full rounded-full bg-[#ef6f67]" style={{ width: `${item.percentage}%` }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </AnalyticsPanel>
                    </div>
                </>
            ) : (
                <div className="rounded-[22px] bg-white p-8 text-center text-[12px] text-[#8c989d]">Loading placement analytics…</div>
            )}
        </UniversityFrame>
    );
}

function AnalyticsPanel({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
            <p className="mb-5 text-[10px] font-bold uppercase tracking-wider text-[#9aa5a0]">{title}</p>
            {children}
        </section>
    );
}
function UniversityFrame({
    eyebrow,
    title,
    description,
    children,
}: {
    eyebrow: string;
    title: string;
    description: string;
    children: React.ReactNode;
}) {
    return (
        <AppShell>
            <div className="mx-auto max-w-[1200px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
                <div className="mb-8">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#91a09e]">{eyebrow}</p>
                    <h1 className="text-[31px] font-extrabold tracking-[-0.055em] text-[#132238]">{title}</h1>
                    <p className="mt-2 text-[13px] text-[#71808e]">{description}</p>
                </div>
                {children}
            </div>
        </AppShell>
    );
}
function Empty({ icon: Icon, title, body }: { icon: typeof Check; title: string; body: string }) {
    return (
        <div className="py-10 text-center">
            <Icon className="mx-auto mb-3 text-[#91b04e]" size={25} />
            <p className="text-[13px] font-bold text-[#24364a]">{title}</p>
            <p className="mt-1 text-[11px] text-[#8c989d]">{body}</p>
        </div>
    );
}
