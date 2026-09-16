import { useEffect, useState } from 'react';
import { ArrowUpRight, BriefcaseBusiness, Check, Clock3, RotateCcw, X } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import type { ApplicationSummary, ApplicationStatus } from '@shared/api';

const stages: ApplicationStatus[] = ['APPLIED', 'SCREENING', 'ASSESSMENT', 'INTERVIEW', 'OFFER', 'HIRED'];
const stageLabel = (status: string) => status.charAt(0) + status.slice(1).toLowerCase();

export default function StudentApplications() {
    const [applications, setApplications] = useState<ApplicationSummary[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.applications()
            .then((response) => setApplications(response.data))
            .catch(() => toast.error('Could not load applications'))
            .finally(() => setLoading(false));
    }, []);

    const withdraw = async (application: ApplicationSummary) => {
        try {
            await api.updateApplicationStatus(application.id, 'WITHDRAWN');
            setApplications((current) => current.map((item) => (item.id === application.id ? { ...item, status: 'WITHDRAWN' } : item)));
            toast.success('Application withdrawn');
        } catch {
            toast.error('Could not update this application');
        }
    };

    return (
        <AppShell>
            <div className="mx-auto max-w-[1200px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
                <div className="mb-8 flex items-end justify-between gap-4">
                    <div>
                        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#91a09e]">Student workspace / My applications</p>
                        <h1 className="text-[32px] font-extrabold tracking-[-0.055em] text-[#132238]">
                            Your application <span className="text-[#df7469]">journey.</span>
                        </h1>
                        <p className="mt-2 text-[13px] text-[#71808e]">Track every conversation, assessment, and next step in one place.</p>
                    </div>
                    <div className="hidden rounded-2xl bg-[#dcebb1] px-4 py-3 text-right sm:block">
                        <p className="text-[22px] font-extrabold text-[#132238]">
                            {applications.filter((item) => !['REJECTED', 'WITHDRAWN'].includes(item.status)).length}
                        </p>
                        <p className="text-[10px] font-bold text-[#66832e]">active applications</p>
                    </div>
                </div>
                {loading ? (
                    <LoadingState />
                ) : applications.length === 0 ? (
                    <EmptyState />
                ) : (
                    <div className="space-y-4">
                        {applications.map((application) => (
                            <ApplicationCard key={application.id} application={application} onWithdraw={() => void withdraw(application)} />
                        ))}
                    </div>
                )}
            </div>
        </AppShell>
    );
}

function ApplicationCard({ application, onWithdraw }: { application: ApplicationSummary; onWithdraw: () => void }) {
    const currentStage = stages.indexOf(application.status as ApplicationStatus);
    const canWithdraw = !['REJECTED', 'WITHDRAWN', 'HIRED'].includes(application.status);
    return (
        <article className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f3d6a2] text-[15px] font-extrabold text-[#132238]">
                        {application.companyName.slice(0, 1)}
                    </div>
                    <div>
                        <p className="text-[15px] font-extrabold tracking-[-0.03em] text-[#24364a]">{application.jobTitle}</p>
                        <p className="mt-1 text-[11px] font-semibold text-[#89959c]">{application.companyName}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span
                        className={`rounded-full px-3 py-1.5 text-[10px] font-extrabold ${application.status === 'REJECTED' ? 'bg-[#f8dfd2] text-[#b45d51]' : application.status === 'WITHDRAWN' ? 'bg-[#f0edf6] text-[#796c93]' : 'bg-[#edf3de] text-[#648030]'}`}
                    >
                        {stageLabel(application.status)}
                    </span>
                    {canWithdraw && (
                        <button
                            onClick={onWithdraw}
                            className="rounded-lg p-2 text-[#9aa5a0] transition hover:bg-[#f8dfd2] hover:text-[#b45d51]"
                            aria-label="Withdraw application"
                        >
                            <X size={15} />
                        </button>
                    )}
                </div>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {stages.map((stage, index) => (
                    <div key={stage}>
                        <div
                            className={`mb-2 h-1.5 rounded-full ${application.status === 'REJECTED' ? 'bg-[#f2c4bb]' : index <= currentStage ? 'bg-[#91b04e]' : 'bg-[#edf0e8]'}`}
                        />
                        <p className={`text-[9px] font-bold ${index <= currentStage ? 'text-[#5f7832]' : 'text-[#a0aaa5]'}`}>{stageLabel(stage)}</p>
                    </div>
                ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-[10px] font-semibold text-[#8c989d]">
                <span className="flex items-center gap-1">
                    <Clock3 size={12} /> Applied {new Date(application.appliedAt).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-1">
                    <RotateCcw size={12} /> Updated {new Date(application.updatedAt).toLocaleDateString()}
                </span>
                <a href={`/jobs/${application.jobId}`} className="ml-auto flex items-center gap-1 font-bold text-[#6f8f36]">
                    View role <ArrowUpRight size={13} />
                </a>
            </div>
        </article>
    );
}

function LoadingState() {
    return (
        <div className="rounded-[22px] border border-[#e4e9df] bg-white p-8 text-center text-[12px] font-semibold text-[#8c989d]">
            Loading your applications…
        </div>
    );
}
function EmptyState() {
    return (
        <div className="rounded-[22px] border border-dashed border-[#d7dfd0] bg-white p-12 text-center">
            <BriefcaseBusiness className="mx-auto mb-4 text-[#91b04e]" size={28} />
            <h2 className="text-[19px] font-extrabold text-[#132238]">No applications yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-[12px] leading-5 text-[#839099]">
                When you find a role that feels right, your application progress will appear here.
            </p>
            <a href="/jobs" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#132238] px-4 py-3 text-[11px] font-bold text-white">
                <Check size={14} /> Explore opportunities
            </a>
        </div>
    );
}
