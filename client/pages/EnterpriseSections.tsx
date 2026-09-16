import { useEffect, useState } from 'react';
import { ArrowLeftToLineIcon, BriefcaseBusiness, Building2, CalendarDays, Check, Clock3, Copy, Edit, Save, Trash2, UsersRound } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/auth/AuthContext';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import type { JobSummary, JobType, WorkModel } from '@shared/api';

const companyId = (user?: { companyId?: string }) => user?.companyId ?? '50000000-0000-0000-0000-000000000001';

export function EnterpriseJobs() {
    const { user } = useAuth();
    const id = companyId(user);
    const [jobs, setJobs] = useState<JobSummary[]>([]);
    const [editMode, setEditMode] = useState<boolean>(false);
    const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
    useEffect(() => {
        api.companyJobs(id)
            .then((response) => setJobs(response.data))
            .catch(() => toast.error('Could not load roles'));
    }, [id]);
    const remove = async (jobId: string) => {
        try {
            await api.deleteJob(jobId);
            setJobs((current) => current.filter((job) => job.id !== jobId));
            toast.success('Role deleted');
        } catch {
            toast.error('Could not delete role');
        }
    };
    const editJob = (jobId: string) => {
        setEditMode(true);
        setSelectedJobId(jobId);
    };

    return (
        <EnterpriseFrame
            eyebrow="Hiring team / Roles & campaigns"
            title="Give every campaign a clear next step."
            description="Create, review, and manage the roles your hiring team takes to market."
        >
            <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
                {editMode ? (
                    <div className="mb-5 flex items-center justify-between">
                        <div className="flex items-center justify-center gap-4">
                            <button
                                onClick={() => {
                                    setEditMode(false);
                                    setSelectedJobId(null);
                                }}
                                className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#9aa5a0] hover:text-[#24364a]"
                            >
                                <ArrowLeftToLineIcon size={12} />
                                Go back
                            </button>
                            <h2 className="text-[18px] font-extrabold">Update role details</h2>
                        </div>
                    </div>
                ) : (
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#9aa5a0]">Company roles</p>
                            <h2 className="text-[18px] font-extrabold">{jobs.length} campaigns</h2>
                        </div>
                        <BriefcaseBusiness className="text-[#91b04e]" size={22} />
                    </div>
                )}
                {editMode ? (
                    <EditEnterpriseJob jobId={selectedJobId ?? ''} />
                ) : (
                    <div className="space-y-2">
                        {jobs.map((job) => (
                            <div key={job.id} className="flex flex-col gap-3 rounded-2xl border border-[#edf0ea] p-4 sm:flex-row sm:items-center">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3d6a2]">
                                    <BriefcaseBusiness size={17} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-[12px] font-bold text-[#24364a]">{job.title}</p>
                                    <p className="mt-1 text-[10px] text-[#8c989d]">
                                        {job.type} · {job.workModel} · {job.location}
                                    </p>
                                </div>
                                <span
                                    className={`rounded-full px-2.5 py-1 text-[9px] font-extrabold ${job.status === 'PUBLISHED' ? 'bg-[#edf3de] text-[#648030]' : 'bg-[#f0edf6] text-[#796c93]'}`}
                                >
                                    {job.status}
                                </span>
                                <button
                                    onClick={() => void remove(job.id)}
                                    className="rounded-lg p-2 text-[#a0aaa5] hover:bg-[#f8dfd2] hover:text-[#b45d51]"
                                    aria-label="Delete role"
                                >
                                    <Trash2 size={14} />
                                </button>
                                <button
                                    onClick={() => void editJob(job.id)}
                                    className="rounded-lg p-2 text-[#a0aaa5] hover:bg-[#f8dfd2] hover:text-[#b45d51]"
                                    aria-label="Edit role"
                                >
                                    <Edit size={14} />
                                </button>
                                <button
                                    onClick={() => void navigator.clipboard.writeText(`${window.location.origin}/jobs/${job.id}`)}
                                    className="rounded-lg p-2 text-[#a0aaa5] hover:bg-[#f8dfd2] hover:text-[#b45d51]"
                                    aria-label="Copy job link"
                                >
                                    <Copy size={14} />
                                </button>
                            </div>
                        ))}
                        {!jobs.length && (
                            <Empty icon={BriefcaseBusiness} title="No roles yet" body="Create a draft campaign from the enterprise overview." />
                        )}
                    </div>
                )}
            </section>
        </EnterpriseFrame>
    );
}

export function EditEnterpriseJob({ jobId }: { jobId: string }) {
    const { user } = useAuth();
    const id = companyId(user);
    const [job, setJob] = useState<JobSummary | null>(null);
    const [formState, setFormState] = useState<Partial<JobSummary>>({});
    useEffect(() => {
        api.job(jobId)
            .then((response) => {
                setJob(response);
                setFormState({ title: response.title, type: response.type, status: response.status });
            })
            .catch(() => toast.error('Could not load job details'));
    }, [jobId]);

    const saveJob = async () => {
        if (!jobId) return;

        try {
            await api.updateJob(jobId, { ...formState });
            console.log('Saving job with data:', formState);
            toast.success('Job updated successfully');
        } catch (error) {
            toast.error('Could not update job');
        }
    };

    return (
        <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6 w-full">
            <div className="mb-5 flex flex-col items-center justify-between w-full *:rounded-[10px] p-3 gap-4">
                <div className="flex flex-col items-start justify-between w-full *:rounded-[10px] p-3 gap-2">
                    <p className="text-[14px] font-bold uppercase tracking-wider text-[#141414]">Title</p>
                    <input
                        type="text"
                        value={formState.title ?? job?.title ?? ''}
                        onChange={(e) => setFormState((prev: any) => ({ ...prev, title: e.target.value }))}
                        className="w-full border border-[#d1d5db] text-[#24364a] placeholder:text-[#a0aaa5] focus:outline-none focus:ring-2 focus:ring-[#b45d51] *:rounded-[10px] px-3 py-3 text-[14px] font-bold"
                        placeholder="Enter job title"
                    />
                </div>
                <div className="flex items-center justify-between w-full">
                    <div className="flex flex-col items-start justify-between w-full *:rounded-[10px] p-3 gap-2">
                        <p className="text-[14px] font-bold uppercase tracking-wider text-[#141414]">Type</p>
                        <select
                            id="job-type"
                            name="job-type"
                            value={formState.type ?? job?.type ?? ''}
                            onChange={(e) => setFormState((prev: any) => ({ ...prev, type: e.target.value }))}
                            className="w-full border border-[#d1d5db] text-[#24364a] placeholder:text-[#a0aaa5] focus:outline-none focus:ring-2 focus:ring-[#b45d51] *:rounded-[10px] px-3 py-3 text-[14px] font-bold"
                        >
                            <option value="">Select a type</option>
                            <option value="INTERNSHIP">Internship</option>
                            <option value="FRESHER">Fresher</option>
                            <option value="GRADUATE">Graduate</option>
                            <option value="JUNIOR">Junior</option>
                        </select>
                    </div>
                    <div className="flex flex-col items-start justify-between w-full *:rounded-[10px] p-3 gap-2">
                        <p className="text-[14px] font-bold uppercase tracking-wider text-[#141414]">Work Model</p>
                        <select
                            id="work-model"
                            name="work-model"
                            value={formState.workModel ?? job?.workModel ?? ''}
                            onChange={(e) => setFormState((prev: any) => ({ ...prev, workModel: e.target.value }))}
                            className="w-full border border-[#d1d5db] text-[#24364a] placeholder:text-[#a0aaa5] focus:outline-none focus:ring-2 focus:ring-[#b45d51] *:rounded-[10px] px-3 py-3 text-[14px] font-bold"
                        >
                            <option value="">Select a work model</option>
                            <option value="REMOTE">Remote</option>
                            <option value="HYBRID">Hybrid</option>
                            <option value="ONSITE">Onsite</option>
                        </select>
                    </div>
                </div>
                <div className="flex flex-col items-start justify-between w-full *:rounded-[10px] p-3 gap-2">
                    <p className="text-[14px] font-bold uppercase tracking-wider text-[#141414]">Location</p>
                    <input
                        type="text"
                        value={formState.location ?? job?.location ?? ''}
                        onChange={(e) => setFormState((prev: any) => ({ ...prev, location: e.target.value }))}
                        className="w-full border border-[#d1d5db] text-[#24364a] placeholder:text-[#a0aaa5] focus:outline-none focus:ring-2 focus:ring-[#b45d51] *:rounded-[10px] px-3 py-3 text-[14px] font-bold"
                        placeholder="Enter job location"
                    />
                </div>
                <div className="flex flex-col items-start justify-between w-full *:rounded-[10px] p-3 gap-2">
                    <p className="text-[14px] font-bold uppercase tracking-wider text-[#141414]">Currency</p>
                    <input
                        type="text"
                        value={formState.currency ?? job?.currency ?? ''}
                        onChange={(e) => setFormState((prev: any) => ({ ...prev, currency: e.target.value }))}
                        className="w-full border border-[#d1d5db] text-[#24364a] placeholder:text-[#a0aaa5] focus:outline-none focus:ring-2 focus:ring-[#b45d51] *:rounded-[10px] px-3 py-3 text-[14px] font-bold"
                        placeholder="Enter job currency"
                    />
                </div>
                <div className="flex flex-col items-start justify-between w-full *:rounded-[10px] p-3 gap-2">
                    <p className="text-[14px] font-bold uppercase tracking-wider text-[#141414]">Salary Range</p>
                    <div className="flex items-center justify-between gap-3 w-full">
                        <input
                            type="number"
                            value={formState.salaryMin ?? job?.salaryMin ?? ''}
                            onChange={(e) => setFormState((prev: any) => ({ ...prev, salaryMin: Number(e.target.value) }))}
                            className="w-full border border-[#d1d5db] text-[#24364a] placeholder:text-[#a0aaa5] focus:outline-none focus:ring-2 focus:ring-[#b45d51] *:rounded-[10px] px-3 py-3 text-[14px] font-bold"
                            placeholder="Minimum salary"
                        />
                        <input
                            type="number"
                            value={formState.salaryMax ?? job?.salaryMax ?? ''}
                            onChange={(e) => setFormState((prev: any) => ({ ...prev, salaryMax: Number(e.target.value) }))}
                            className="w-full border border-[#d1d5db] text-[#24364a] placeholder:text-[#a0aaa5] focus:outline-none focus:ring-2 focus:ring-[#b45d51] *:rounded-[10px] px-3 py-3 text-[14px] font-bold"
                            placeholder="Maximum salary"
                        />
                    </div>
                </div>
                <div className="flex flex-col items-start justify-between w-full *:rounded-[10px] p-3 gap-2">
                    <p className="text-[14px] font-bold uppercase tracking-wider text-[#141414]">Preferred Skills</p>
                    <textarea
                        value={formState.preferredSkills?.join(', ') ?? job?.preferredSkills.join(', ') ?? ''}
                        onChange={(e) => setFormState((prev: any) => ({ ...prev, preferredSkills: e.target.value.split(',').map((s) => s.trim()) }))}
                        className="w-full border border-[#d1d5db] text-[#24364a] placeholder:text-[#a0aaa5] focus:outline-none focus:ring-2 focus:ring-[#b45d51] *:rounded-[10px] px-3 py-3 text-[14px] font-bold"
                        placeholder="Enter preferred skills (comma-separated)"
                        rows={4}
                    />
                </div>
                <div className="flex flex-col items-start justify-between w-full *:rounded-[10px] p-3 gap-2">
                    <p className="text-[14px] font-bold uppercase tracking-wider text-[#141414]">Required Skills</p>
                    <textarea
                        value={formState.requiredSkills?.join(', ') ?? job?.requiredSkills.join(', ') ?? ''}
                        onChange={(e) => setFormState((prev: any) => ({ ...prev, requiredSkills: e.target.value.split(',').map((s) => s.trim()) }))}
                        className="w-full border border-[#d1d5db] text-[#24364a] placeholder:text-[#a0aaa5] focus:outline-none focus:ring-2 focus:ring-[#b45d51] *:rounded-[10px] px-3 py-3 text-[14px] font-bold"
                        placeholder="Enter required skills (comma-separated)"
                        rows={4}
                    />
                </div>
                <div className="flex flex-col items-start justify-between w-full *:rounded-[10px] p-3 gap-2">
                    <p className="text-[14px] font-bold uppercase tracking-wider text-[#141414]">Graduation Years</p>
                    <input
                        type="text"
                        value={formState.graduationYears?.join(', ') ?? job?.graduationYears.join(', ') ?? ''}
                        onChange={(e) => setFormState((prev: any) => ({ ...prev, graduationYears: e.target.value.split(',').map((s) => s.trim()) }))}
                        className="w-full border border-[#d1d5db] text-[#24364a] placeholder:text-[#a0aaa5] focus:outline-none focus:ring-2 focus:ring-[#b45d51] *:rounded-[10px] px-3 py-3 text-[14px] font-bold"
                        placeholder="Enter graduation years (comma-separated)"
                    />
                </div>
                <div className="flex flex-col items-start justify-between w-full *:rounded-[10px] p-3 gap-2">
                    <p className="text-[14px] font-bold uppercase tracking-wider text-[#141414]">Deadline</p>
                    <input
                        type="date"
                        value={formState.deadline ?? job?.deadline ?? ''}
                        onChange={(e) => setFormState((prev: any) => ({ ...prev, deadline: e.target.value }))}
                        className="w-full border border-[#d1d5db] text-[#24364a] placeholder:text-[#a0aaa5] focus:outline-none focus:ring-2 focus:ring-[#b45d51] *:rounded-[10px] px-3 py-3 text-[14px] font-bold"
                    />
                </div>
                <div className="flex flex-col items-start justify-between w-full *:rounded-[10px] p-3 gap-2">
                    <p className="text-[14px] font-bold uppercase tracking-wider text-[#141414]">Status</p>
                    <select
                        id="job-status"
                        name="job-status"
                        value={formState.status ?? job?.status ?? ''}
                        onChange={(e) => setFormState((prev: any) => ({ ...prev, status: e.target.value }))}
                        className="w-full border border-[#d1d5db] text-[#24364a] placeholder:text-[#a0aaa5] focus:outline-none focus:ring-2 focus:ring-[#b45d51] *:rounded-[10px] px-3 py-3 text-[14px] font-bold"
                    >
                        <option value="">Select a status</option>
                        <option value="DRAFT">Draft</option>
                        <option value="PUBLISHED">Published</option>
                        <option value="CLOSED">Closed</option>
                    </select>
                </div>
                <div className="flex items-center justify-center gap-3 w-full">
                    <button
                        onClick={saveJob}
                        className="bg-[#f0f0f0] text-[#141414] hover:bg-[#e0e0e0] py-2 px-4 rounded-[10px] text-[14px] font-bold w-[90%]"
                    >
                        Save
                    </button>
                </div>
            </div>
        </section>
    );
}

export function EnterpriseCandidates() {
    const { user } = useAuth();
    const id = companyId(user);
    const [applications, setApplications] = useState<
        Array<{ id: string; jobTitle: string; studentName?: string; universityName?: string; status: string }>
    >([]);
    useEffect(() => {
        api.companyApplications(id)
            .then((response) => setApplications(response.data))
            .catch(() => toast.error('Could not load candidate pipeline'));
    }, [id]);
    const advance = async (application: (typeof applications)[number]) => {
        const next = application.status === 'APPLIED' ? 'SCREENING' : application.status === 'SCREENING' ? 'INTERVIEW' : 'OFFER';
        try {
            await api.updateApplicationStatus(application.id, next);
            setApplications((current) => current.map((item) => (item.id === application.id ? { ...item, status: next } : item)));
            toast.success('Candidate stage updated');
        } catch {
            toast.error('Could not update candidate stage');
        }
    };
    return (
        <EnterpriseFrame
            eyebrow="Hiring team / Candidate pipeline"
            title="Move high-fit candidates forward."
            description="Review verified applicants and keep every stage connected to the role that started it."
        >
            <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#9aa5a0]">Live pipeline</p>
                        <h2 className="text-[18px] font-extrabold">{applications.length} applications</h2>
                    </div>
                    <UsersRound className="text-[#91b04e]" size={22} />
                </div>
                <div className="space-y-3">
                    {applications.map((application) => (
                        <div key={application.id} className="rounded-2xl border border-[#edf0ea] p-4">
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#c5d7f0] text-[10px] font-extrabold">
                                        {(application.studentName ?? 'VS').slice(0, 2).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="text-[12px] font-bold text-[#24364a]">{application.studentName ?? 'Verified student'}</p>
                                        <p className="mt-1 text-[10px] text-[#8c989d]">
                                            {application.jobTitle} · {application.universityName ?? 'Verified university'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="rounded-full bg-[#edf3de] px-2.5 py-1 text-[9px] font-extrabold text-[#648030]">
                                        {application.status}
                                    </span>
                                    {!['OFFER', 'HIRED', 'REJECTED', 'WITHDRAWN'].includes(application.status) && (
                                        <button
                                            onClick={() => void advance(application)}
                                            className="inline-flex items-center gap-1 rounded-lg bg-[#132238] px-3 py-2 text-[10px] font-bold text-white"
                                        >
                                            <Check size={12} /> Advance
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                    {!applications.length && (
                        <Empty icon={UsersRound} title="Pipeline is clear" body="Applications will appear here when students apply to your roles." />
                    )}
                </div>
            </section>
        </EnterpriseFrame>
    );
}

export function EnterpriseInterviews() {
    const { user } = useAuth();
    const id = companyId(user);
    const [interviews, setInterviews] = useState<
        Array<{ id: string; jobTitle: string; studentName?: string; universityName?: string; status: string }>
    >([]);
    useEffect(() => {
        api.companyApplications(id)
            .then((response) => setInterviews(response.data.filter((application) => ['INTERVIEW', 'OFFER', 'HIRED'].includes(application.status))))
            .catch(() => toast.error('Could not load interviews'));
    }, [id]);
    return (
        <EnterpriseFrame
            eyebrow="Hiring team / Interviews"
            title="Keep every conversation on track."
            description="See candidates who have reached interview and offer stages across your campaigns."
        >
            <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#9aa5a0]">Interview calendar</p>
                        <h2 className="text-[18px] font-extrabold">{interviews.length} active conversations</h2>
                    </div>
                    <CalendarDays className="text-[#91b04e]" size={22} />
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                    {interviews.map((interview) => (
                        <div key={interview.id} className="rounded-2xl bg-[#f7f9f4] p-4">
                            <div className="flex items-center justify-between">
                                <Clock3 className="text-[#ef6f67]" size={18} />
                                <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#648030]">{interview.status}</span>
                            </div>
                            <p className="mt-4 text-[12px] font-bold text-[#24364a]">{interview.studentName ?? 'Verified student'}</p>
                            <p className="mt-1 text-[10px] text-[#8c989d]">
                                {interview.jobTitle} · {interview.universityName ?? 'University partner'}
                            </p>
                            <button className="mt-4 w-full rounded-xl border border-[#dfe6d8] py-2.5 text-[10px] font-bold text-[#536474]">
                                Add interview details
                            </button>
                        </div>
                    ))}
                </div>
                {!interviews.length && (
                    <Empty
                        icon={CalendarDays}
                        title="No interviews scheduled"
                        body="Advance a candidate from screening to interview to see the conversation here."
                    />
                )}
            </section>
        </EnterpriseFrame>
    );
}

export function EnterpriseSettings() {
    const { user } = useAuth();
    const id = companyId(user);
    const [company, setCompany] = useState<{ id: string; name: string; industry: string; verified: boolean; activeJobs: number } | null>(null);
    const [name, setName] = useState('');
    const [industry, setIndustry] = useState('');
    useEffect(() => {
        api.company(id)
            .then((data) => {
                setCompany(data);
                setName(data.name);
                setIndustry(data.industry);
            })
            .catch(() => toast.error('Could not load company profile'));
    }, [id]);
    const save = async () => {
        try {
            const updated = (await api.updateCompany(id, { name, industry })) as typeof company;
            setCompany(updated);
            toast.success('Company profile updated');
        } catch {
            toast.error('Could not update company profile');
        }
    };
    return (
        <EnterpriseFrame
            eyebrow="Hiring team / Company profile"
            title="Make the company behind the role clear."
            description="Keep your employer identity, industry, and hiring presence accurate for students and universities."
        >
            <section className="max-w-2xl rounded-[22px] border border-[#e4e9df] bg-white p-6 sm:p-7">
                {company ? (
                    <>
                        <div className="mb-6 flex items-center gap-4">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f3d6a2] text-xl font-extrabold">
                                {company.name.slice(0, 1)}
                            </div>
                            <div>
                                <h2 className="text-xl font-extrabold text-[#24364a]">{company.name}</h2>
                                <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-[#648030]">
                                    <Check size={12} /> {company.verified ? 'Verified employer' : 'Verification pending'}
                                </p>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <Field label="Company name" value={name} onChange={setName} />
                            <Field label="Industry" value={industry} onChange={setIndustry} />
                        </div>
                        <div className="mt-6 flex items-center justify-between rounded-2xl bg-[#f7f9f4] p-4">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-[#9aa5a0]">Active published roles</p>
                                <p className="mt-1 text-2xl font-extrabold">{company.activeJobs}</p>
                            </div>
                            <button
                                onClick={() => void save()}
                                className="inline-flex items-center gap-2 rounded-xl bg-[#132238] px-4 py-3 text-[11px] font-bold text-white"
                            >
                                <Save size={14} /> Save profile
                            </button>
                        </div>
                    </>
                ) : (
                    <p className="text-[12px] text-[#8c989d]">Loading company profile…</p>
                )}
            </section>
        </EnterpriseFrame>
    );
}

function EnterpriseFrame({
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
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9aa09e]">{eyebrow}</p>
                    <h1 className="text-[31px] font-extrabold tracking-[-0.055em] text-[#132238]">{title}</h1>
                    <p className="mt-2 text-[13px] text-[#71808e]">{description}</p>
                </div>
                {children}
            </div>
        </AppShell>
    );
}
function Empty({ icon: Icon, title, body }: { icon: typeof BriefcaseBusiness; title: string; body: string }) {
    return (
        <div className="py-10 text-center">
            <Icon className="mx-auto mb-3 text-[#91b04e]" size={25} />
            <p className="text-[13px] font-bold text-[#24364a]">{title}</p>
            <p className="mt-1 text-[11px] text-[#8c989d]">{body}</p>
        </div>
    );
}
function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
    return (
        <label className="block">
            <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-[#8d999e]">{label}</span>
            <input
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="h-11 w-full rounded-xl border border-[#dfe6d8] bg-[#f8faf5] px-3 text-[12px] font-semibold text-[#24364a] outline-none focus:border-[#aabf79]"
            />
        </label>
    );
}
