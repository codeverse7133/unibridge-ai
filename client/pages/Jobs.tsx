import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Bookmark, Check, ChevronDown, Clock3, Filter, MapPin, Search, Sparkles, SlidersHorizontal, X } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { jobs, type Job } from '@/data/unibridge';
import { cn } from '@/lib/utils';

const filters = ['All opportunities', 'Internship', 'Fresher', 'Remote-friendly'];

const toUiJob = (job: any): Job => ({
    id: job.id,
    company: job.companyName,
    companyMark: job.companyName.slice(0, 1),
    companyColor: '#dcebb1',
    title: job.title,
    type: job.type === 'INTERNSHIP' ? 'Internship' : job.type === 'FRESHER' ? 'Fresher' : 'Graduate',
    location: job.location,
    workModel: job.workModel === 'ONSITE' ? 'On-site' : job.workModel === 'REMOTE' ? 'Remote' : 'Hybrid',
    salary: job.salaryMin && job.salaryMax ? `${job.currency} ${job.salaryMin} – ${job.salaryMax}` : 'Salary not listed',
    posted: job.deadline,
    match: job.score ?? 0,
    skills: [...job.requiredSkills, ...job.preferredSkills],
});

export default function Jobs() {
    const { jobId } = useParams();
    const [activeFilter, setActiveFilter] = useState('All opportunities');
    const [query, setQuery] = useState('');
    const [saved, setSaved] = useState<string[]>([]);
    const [liveJobs, setLiveJobs] = useState<Job[]>([]);
    useEffect(() => {
        api.recommendations()
            .then((response) => setLiveJobs(response.data.map(toUiJob)))
            .catch(() => undefined);
    }, []);
    const sourceJobs = liveJobs.length ? liveJobs : jobs;
    const selected = sourceJobs.find((job) => job.id === jobId);
    const filteredJobs = useMemo(
        () =>
            sourceJobs.filter((job) => {
                const matchesQuery = `${job.title} ${job.company} ${job.skills.join(' ')}`.toLowerCase().includes(query.toLowerCase());
                const matchesFilter =
                    activeFilter === 'All opportunities' || activeFilter === 'Remote-friendly'
                        ? activeFilter === 'All opportunities' || job.workModel !== 'On-site'
                        : job.type === activeFilter;
                return matchesQuery && matchesFilter;
            }),
        [activeFilter, query, sourceJobs],
    );

    const toggleSaved = async (id: string) => {
        const isSaved = saved.includes(id);
        try {
            if (isSaved) await api.unsaveJob(id);
            else await api.saveJob(id);
            setSaved((current) => (isSaved ? current.filter((savedId) => savedId !== id) : [...current, id]));
            toast.success(isSaved ? 'Removed from saved jobs' : 'Saved to your opportunities');
        } catch {
            toast.error('Could not update saved jobs');
        }
    };

    const applyToJob = async (id: string) => {
        try {
            await api.apply(id);
            toast.success('Application submitted');
        } catch {
            toast.error('Could not submit application');
        }
    };

    return (
        <AppShell>
            <div className="mx-auto max-w-[1450px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
                {selected ? (
                    <JobDetail
                        job={selected}
                        saved={saved.includes(selected.id)}
                        onSave={() => void toggleSaved(selected.id)}
                        onApply={() => void applyToJob(selected.id)}
                    />
                ) : (
                    <>
                        <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
                            <div>
                                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#91a09e]">Opportunity finder</p>
                                <h1 className="text-[31px] font-extrabold tracking-[-0.055em] text-[#132238] sm:text-[38px]">
                                    Find your next <span className="text-[#df7469]">good fit.</span>
                                </h1>
                                <p className="mt-2 text-[13px] text-[#71808e]">Personalized opportunities from verified employers.</p>
                            </div>
                            <div className="flex items-center gap-2 text-[11px] font-bold text-[#7f8d93]">
                                <span className="h-2 w-2 rounded-full bg-[#91b04e]" /> 248 new roles this week
                            </div>
                        </div>
                        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#e4e9df] bg-white p-3 shadow-[0_4px_20px_rgba(24,43,63,0.03)] sm:flex-row">
                            <div className="flex flex-1 items-center gap-3 rounded-xl bg-[#f6f8f3] px-4">
                                <Search size={17} className="text-[#8c989d]" />
                                <input
                                    value={query}
                                    onChange={(event) => setQuery(event.target.value)}
                                    className="h-11 w-full bg-transparent text-[12px] font-semibold text-[#24364a] outline-none placeholder:text-[#a4aeae]"
                                    placeholder="Search roles, skills or companies"
                                />
                            </div>
                            <div className="flex gap-2">
                                <button className="flex items-center gap-2 rounded-xl border border-[#e4e9df] px-4 py-3 text-[11px] font-bold text-[#566675]">
                                    <MapPin size={14} /> Any location <ChevronDown size={14} />
                                </button>
                                <button className="flex items-center gap-2 rounded-xl border border-[#e4e9df] px-4 py-3 text-[11px] font-bold text-[#566675]">
                                    <SlidersHorizontal size={14} /> <span className="hidden sm:inline">More filters</span>
                                    <span className="sm:hidden">Filter</span>
                                </button>
                            </div>
                        </div>
                        <div className="mb-7 flex gap-2 overflow-x-auto pb-1">
                            {filters.map((filter) => (
                                <button
                                    key={filter}
                                    onClick={() => setActiveFilter(filter)}
                                    className={cn(
                                        'whitespace-nowrap rounded-full px-4 py-2 text-[11px] font-bold transition',
                                        activeFilter === filter
                                            ? 'bg-[#132238] text-white'
                                            : 'border border-[#e1e7dc] bg-white text-[#70808b] hover:border-[#baca9d] hover:text-[#132238]',
                                    )}
                                >
                                    {filter}
                                </button>
                            ))}
                        </div>
                        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_350px]">
                            <section>
                                <div className="mb-3 flex items-center justify-between">
                                    <p className="text-[12px] font-bold text-[#4c5f70]">
                                        <span className="text-[#132238]">{filteredJobs.length * 36}</span> opportunities for you
                                    </p>
                                    <button className="flex items-center gap-1 text-[11px] font-bold text-[#71808e]">
                                        Sort: Best match <ChevronDown size={14} />
                                    </button>
                                </div>
                                <div className="space-y-3">
                                    {filteredJobs.map((job) => (
                                        <JobCard key={job.id} job={job} saved={saved.includes(job.id)} onSave={() => toggleSaved(job.id)} />
                                    ))}
                                </div>
                            </section>
                            <aside className="space-y-4">
                                <div className="rounded-[22px] bg-[#132238] p-5 text-white">
                                    <div className="mb-5 flex items-center justify-between">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#dcebb1] text-[#132238]">
                                            <Sparkles size={17} />
                                        </div>
                                        <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9eadbd]">AI powered</span>
                                    </div>
                                    <h2 className="text-[20px] font-extrabold leading-6 tracking-[-0.04em]">Let your profile do the searching.</h2>
                                    <p className="mt-3 text-[11px] leading-5 text-[#aab7c5]">
                                        We found 12 roles where your skills and graduation timeline align.
                                    </p>
                                    <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
                                        <div className="flex -space-x-2">
                                            <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#132238] bg-[#f4b8a7] text-[8px] font-extrabold text-[#132238]">
                                                V
                                            </span>
                                            <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#132238] bg-[#b8d86b] text-[8px] font-extrabold text-[#132238]">
                                                N
                                            </span>
                                            <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#132238] bg-[#8db8ed] text-[8px] font-extrabold text-[#132238]">
                                                M
                                            </span>
                                        </div>
                                        <span className="text-[10px] font-semibold text-[#c4ced8]">Matched to your profile</span>
                                    </div>
                                </div>
                                <div className="rounded-[22px] border border-[#e4e9df] bg-white p-5">
                                    <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9aa5a0]">Your preferences</p>
                                    <div className="space-y-3">
                                        {[
                                            ['Experience level', 'Internship · Fresher'],
                                            ['Work model', 'Remote · Hybrid'],
                                            ['Preferred cities', 'HCMC · Da Nang'],
                                        ].map(([label, value]) => (
                                            <div key={label} className="flex items-start justify-between gap-3">
                                                <span className="text-[11px] text-[#8b979e]">{label}</span>
                                                <span className="text-right text-[11px] font-bold text-[#435566]">{value}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <Link
                                        to="/profile"
                                        className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-[#dfe6d8] py-2.5 text-[11px] font-bold text-[#658334]"
                                    >
                                        Edit preferences <ArrowUpRight size={13} />
                                    </Link>
                                </div>
                            </aside>
                        </div>
                    </>
                )}
            </div>
        </AppShell>
    );
}

function JobCard({ job, saved, onSave }: { job: (typeof jobs)[number]; saved: boolean; onSave: () => void }) {
    return (
        <div className="group rounded-[20px] border border-[#e4e9df] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#c8d6ae] hover:shadow-[0_8px_24px_rgba(24,43,63,0.06)] sm:p-5">
            <div className="flex gap-4">
                <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[15px] font-extrabold text-[#132238]"
                    style={{ backgroundColor: job.companyColor }}
                >
                    {job.companyMark}
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <Link
                                to={`/jobs/${job.id}`}
                                className="text-[14px] font-extrabold tracking-[-0.02em] text-[#24364a] hover:text-[#d96f64]"
                            >
                                {job.title}
                            </Link>
                            <p className="mt-1 text-[11px] font-semibold text-[#87939b]">
                                {job.company} <span className="mx-1 text-[#c5cec5]">·</span> {job.posted}
                            </p>
                        </div>
                        <button
                            onClick={onSave}
                            className={cn(
                                'rounded-lg p-2 transition',
                                saved ? 'bg-[#eaf1dc] text-[#6a8c32]' : 'text-[#a4afb1] hover:bg-[#f4f6f1] hover:text-[#132238]',
                            )}
                            aria-label={saved ? 'Unsave job' : 'Save job'}
                        >
                            <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
                        </button>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-semibold text-[#7e8b92]">
                        <span className="flex items-center gap-1">
                            <MapPin size={12} /> {job.location}
                        </span>
                        <span className="flex items-center gap-1">
                            <Clock3 size={12} /> {job.workModel}
                        </span>
                        <span>{job.salary}</span>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-1.5">
                        {job.skills.map((skill) => (
                            <span key={skill} className="rounded-md bg-[#f3f6ef] px-2 py-1 text-[9px] font-bold text-[#687a61]">
                                {skill}
                            </span>
                        ))}
                        <span className="rounded-full bg-[#edf3de] px-2.5 py-1 text-[9px] font-extrabold text-[#648030]">{job.type}</span>
                    </div>
                </div>
                <div className="hidden w-[84px] shrink-0 flex-col items-end justify-center border-l border-[#edf0ea] pl-4 sm:flex">
                    <span className="text-[25px] font-extrabold tracking-[-0.06em] text-[#6b8d34]">{job.match}%</span>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-[#a1aba2]">match</span>
                </div>
            </div>
        </div>
    );
}

function JobDetail({ job, saved, onSave, onApply }: { job: (typeof jobs)[number]; saved: boolean; onSave: () => void; onApply: () => void }) {
    return (
        <div>
            <Link to="/jobs" className="mb-6 inline-flex items-center gap-2 text-[11px] font-bold text-[#71808e] hover:text-[#132238]">
                <ArrowLeft size={15} /> Back to opportunities
            </Link>
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
                <div className="rounded-[24px] border border-[#e4e9df] bg-white p-6 sm:p-8">
                    <div className="flex flex-col gap-5 border-b border-[#edf0ea] pb-7 sm:flex-row sm:items-start">
                        <div
                            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-[23px] font-extrabold text-[#132238]"
                            style={{ backgroundColor: job.companyColor }}
                        >
                            {job.companyMark}
                        </div>
                        <div className="flex-1">
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-[#edf3de] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-[#648030]">
                                    {job.type}
                                </span>
                                <span className="text-[10px] font-bold text-[#94a09f]">Posted {job.posted}</span>
                            </div>
                            <h1 className="text-[28px] font-extrabold tracking-[-0.05em] text-[#132238] sm:text-[34px]">{job.title}</h1>
                            <p className="mt-2 text-[12px] font-semibold text-[#73818b]">
                                {job.company} · {job.location}
                            </p>
                        </div>
                        <button
                            onClick={onSave}
                            className={cn(
                                'rounded-xl border p-3',
                                saved ? 'border-[#c8d9a9] bg-[#edf3de] text-[#648030]' : 'border-[#e2e8df] text-[#81908f]',
                            )}
                            aria-label="Save job"
                        >
                            <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
                        </button>
                    </div>
                    <div className="grid gap-3 border-b border-[#edf0ea] py-6 sm:grid-cols-3">
                        <div>
                            <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-[#a1aaa4]">Salary range</p>
                            <p className="text-[12px] font-extrabold text-[#24364a]">{job.salary}</p>
                        </div>
                        <div>
                            <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-[#a1aaa4]">Work model</p>
                            <p className="text-[12px] font-extrabold text-[#24364a]">{job.workModel}</p>
                        </div>
                        <div>
                            <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-[#a1aaa4]">Your match</p>
                            <p className="text-[12px] font-extrabold text-[#6a8d33]">{job.match}% · Strong fit</p>
                        </div>
                    </div>
                    <div className="space-y-7 pt-7">
                        <div>
                            <h2 className="mb-3 text-[15px] font-extrabold text-[#132238]">About the role</h2>
                            <p className="max-w-2xl text-[12px] leading-6 text-[#687986]">
                                Join a collaborative team building thoughtful digital products for millions of people. This role is designed for
                                early-career talent who want hands-on mentorship, meaningful ownership, and a clear path to grow.
                            </p>
                        </div>
                        <div>
                            <h2 className="mb-3 text-[15px] font-extrabold text-[#132238]">What you’ll bring</h2>
                            <div className="grid gap-2 sm:grid-cols-2">
                                {job.skills.map((skill) => (
                                    <div key={skill} className="flex items-center gap-2 text-[12px] font-semibold text-[#637582]">
                                        <Check size={14} className="text-[#84a63f]" /> {skill} experience or coursework
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
                <aside className="space-y-4">
                    <div className="rounded-[22px] bg-[#132238] p-5 text-white">
                        <div className="mb-4 flex items-center gap-2 text-[#dcebb1]">
                            <Sparkles size={16} />
                            <span className="text-[11px] font-bold">Why this is a match</span>
                        </div>
                        <div className="mb-5 flex items-end gap-2">
                            <span className="text-[44px] font-extrabold leading-none tracking-[-0.08em] text-[#dcebb1]">{job.match}%</span>
                            <span className="mb-1 text-[10px] font-bold text-[#9eacbc]">great fit</span>
                        </div>
                        <ul className="space-y-3 text-[11px] leading-4 text-[#b7c3cf]">
                            <li className="flex gap-2">
                                <Check size={14} className="mt-0.5 shrink-0 text-[#dcebb1]" /> Your project experience maps well to this role.
                            </li>
                            <li className="flex gap-2">
                                <Check size={14} className="mt-0.5 shrink-0 text-[#dcebb1]" /> Location and graduation timeline match.
                            </li>
                            <li className="flex gap-2">
                                <X size={14} className="mt-0.5 shrink-0 text-[#f4b8a7]" /> Consider adding {job.missing} to your profile.
                            </li>
                        </ul>
                        <button
                            onClick={onApply}
                            className="mt-6 w-full rounded-xl bg-[#dcebb1] py-3 text-[11px] font-extrabold text-[#132238] transition hover:bg-[#e8f2c7]"
                        >
                            Apply now <ArrowUpRight size={14} className="ml-1 inline" />
                        </button>
                    </div>
                    <div className="rounded-[22px] border border-[#e4e9df] bg-white p-5">
                        <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9aa5a0]">Company snapshot</p>
                        <p className="text-[13px] font-extrabold text-[#24364a]">{job.company}</p>
                        <p className="mt-2 text-[11px] leading-5 text-[#849197]">
                            Verified employer · 4.8 rating
                            <br />
                            Technology & product · 500+ employees
                        </p>
                    </div>
                </aside>
            </div>
        </div>
    );
}
