import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BriefcaseBusiness,
  Check,
  FileCheck2,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import { toast } from "sonner";
import type { ModerationCaseSummary } from "@shared/api";

export function AdminModeration() {
  const [cases, setCases] = useState<ModerationCaseSummary[]>([]);
  useEffect(() => {
    Promise.all([api.moderateJobs(), api.moderateCompanies()])
      .then(([jobs, companies]) => setCases([...jobs.data, ...companies.data]))
      .catch(() => toast.error("Could not load moderation queue"));
  }, []);
  return (
    <AdminFrame
      eyebrow="Platform admin / Moderation queue"
      title="Keep every decision human-led."
      description="Review the signals that need platform judgment and resolve them with a clear audit trail."
    >
      <ModerationList cases={cases} setCases={setCases} />
    </AdminFrame>
  );
}

export function AdminCompanies() {
  const [cases, setCases] = useState<ModerationCaseSummary[]>([]);
  useEffect(() => {
    api
      .moderateCompanies()
      .then((response) => setCases(response.data))
      .catch(() => toast.error("Could not load company verification"));
  }, []);
  return (
    <AdminFrame
      eyebrow="Platform admin / Company verification"
      title="Verify the teams behind the opportunities."
      description="Review employer identity signals before students and universities rely on them."
    >
      <ModerationList cases={cases} setCases={setCases} companyOnly />
    </AdminFrame>
  );
}

export function AdminJobs() {
  const [cases, setCases] = useState<ModerationCaseSummary[]>([]);
  useEffect(() => {
    api
      .moderateJobs()
      .then((response) => setCases(response.data))
      .catch(() => toast.error("Could not load job quality cases"));
  }, []);
  return (
    <AdminFrame
      eyebrow="Platform admin / Job quality"
      title="Make every role worth applying to."
      description="Review job quality, compensation signals, and early-career policy fit before publication."
    >
      <ModerationList cases={cases} setCases={setCases} />
    </AdminFrame>
  );
}

export function AdminAudit() {
  const [logs, setLogs] = useState<Array<Record<string, unknown>>>([]);
  useEffect(() => {
    api
      .adminAudit()
      .then((response) => setLogs(response.data))
      .catch(() => toast.error("Could not load audit activity"));
  }, []);
  return (
    <AdminFrame
      eyebrow="Platform admin / Audit activity"
      title="See what changed and who changed it."
      description="Every consequential platform action should be traceable, reviewable, and easy to understand."
    >
      <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#c5d7f0]">
            <Activity size={18} />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#9aa5a0]">
              Recent activity
            </p>
            <h2 className="text-[18px] font-extrabold">
              {logs.length} recorded actions
            </h2>
          </div>
        </div>
        <div className="divide-y divide-[#edf0ea]">
          {logs.map((log, index) => (
            <div
              key={String(log.id ?? index)}
              className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#edf3de] text-[#648030]">
                <Check size={14} />
              </div>
              <div className="flex-1">
                <p className="text-[11px] font-bold text-[#24364a]">
                  {String(log.action ?? "Platform action")}
                </p>
                <p className="mt-1 text-[10px] text-[#8c989d]">
                  {String(log.actor ?? "System")} ·{" "}
                  {String(log.entityType ?? "Platform entity")}
                </p>
              </div>
              <span className="text-[10px] font-semibold text-[#9aa5a0]">
                {log.createdAt
                  ? new Date(String(log.createdAt)).toLocaleString()
                  : "Recent"}
              </span>
            </div>
          ))}
          {!logs.length && (
            <Empty
              icon={Activity}
              title="No audit activity yet"
              body="Moderation and management actions will appear here."
            />
          )}
        </div>
      </section>
    </AdminFrame>
  );
}

function ModerationList({
  cases,
  setCases,
  companyOnly = false,
}: {
  cases: ModerationCaseSummary[];
  setCases: (cases: ModerationCaseSummary[]) => void;
  companyOnly?: boolean;
}) {
  const resolve = async (
    item: ModerationCaseSummary,
    action: "approve" | "reject" | "escalate",
  ) => {
    try {
      await api.moderate(item.id, action);
      setCases(cases.filter((current) => current.id !== item.id));
      toast.success(
        `${action[0].toUpperCase()}${action.slice(1)}d ${item.subjectTitle}`,
      );
    } catch {
      toast.error("Moderation action could not be completed");
    }
  };
  return (
    <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#9aa5a0]">
            Human review required
          </p>
          <h2 className="text-[18px] font-extrabold">
            {cases.length} open {companyOnly ? "company" : "quality"} cases
          </h2>
        </div>
        <ShieldCheck className="text-[#91b04e]" size={22} />
      </div>
      <div className="space-y-3">
        {cases.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-4 rounded-2xl border border-[#edf0ea] p-4 sm:flex-row sm:items-center"
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.risk === "HIGH" ? "bg-[#f8dfd2] text-[#b45d51]" : item.risk === "MEDIUM" ? "bg-[#f3d6a2] text-[#9a6d32]" : "bg-[#e5f0fb] text-[#58779c]"}`}
            >
              {item.subjectType === "COMPANY" ? (
                <FileCheck2 size={17} />
              ) : (
                <AlertTriangle size={17} />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-[12px] font-bold text-[#24364a]">
                  {item.subjectTitle}
                </p>
                <span className="rounded-full bg-[#f4f6f1] px-2 py-0.5 text-[9px] font-bold text-[#7d8a87]">
                  {item.risk}
                </span>
              </div>
              <p className="mt-1 text-[10px] text-[#8c989d]">
                {item.reason} · {item.subjectType}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => void resolve(item, "approve")}
                className="rounded-lg bg-[#edf3de] px-3 py-2 text-[10px] font-bold text-[#648030]"
              >
                Approve
              </button>
              <button
                onClick={() => void resolve(item, "escalate")}
                className="rounded-lg border border-[#dfe6d8] px-3 py-2 text-[10px] font-bold text-[#536474]"
              >
                Escalate
              </button>
              <button
                onClick={() => void resolve(item, "reject")}
                className="rounded-lg bg-[#f8dfd2] px-3 py-2 text-[10px] font-bold text-[#b45d51]"
              >
                Reject
              </button>
            </div>
          </div>
        ))}
        {!cases.length && (
          <Empty
            icon={companyOnly ? FileCheck2 : BriefcaseBusiness}
            title="Queue is clear"
            body="New cases will appear here when the platform flags them."
          />
        )}
      </div>
    </section>
  );
}

function AdminFrame({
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
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#91a09e]">
            {eyebrow}
          </p>
          <h1 className="text-[31px] font-extrabold tracking-[-0.055em] text-[#132238]">
            {title}
          </h1>
          <p className="mt-2 text-[13px] text-[#71808e]">{description}</p>
        </div>
        {children}
      </div>
    </AppShell>
  );
}
function Empty({
  icon: Icon,
  title,
  body,
}: {
  icon: typeof Activity;
  title: string;
  body: string;
}) {
  return (
    <div className="py-10 text-center">
      <Icon className="mx-auto mb-3 text-[#91b04e]" size={25} />
      <p className="text-[13px] font-bold text-[#24364a]">{title}</p>
      <p className="mt-1 text-[11px] text-[#8c989d]">{body}</p>
    </div>
  );
}
