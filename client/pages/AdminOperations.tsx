import { useEffect, useState } from "react";
import {
  Check,
  Clock3,
  FileCheck2,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import { toast } from "sonner";

export function AdminStudentVerifications() {
  const [requests, setRequests] = useState<
    Array<{
      id: string;
      universityName: string;
      email: string;
      displayName: string;
      program: string;
      graduationYear: number;
    }>
  >([]);
  useEffect(() => {
    api
      .adminStudentVerifications()
      .then((response) => setRequests(response.data))
      .catch(() => toast.error("Could not load student verification requests"));
  }, []);
  const resolve = async (id: string, action: "approve" | "reject") => {
    try {
      await api.resolveStudentVerification(id, action);
      setRequests((current) => current.filter((request) => request.id !== id));
      toast.success(`Student request ${action}d`);
    } catch {
      toast.error("Could not resolve student request");
    }
  };
  return (
    <AdminFrame
      eyebrow="Platform admin / Student verification"
      title="Verify university roster imports."
      description="Approve student identities before they become visible to trusted employers."
    >
      <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#9aa5a0]">
              Pending requests
            </p>
            <h2 className="text-[18px] font-extrabold">
              {requests.length} students awaiting review
            </h2>
          </div>
          <UserCheck className="text-[#91b04e]" size={22} />
        </div>
        <div className="divide-y divide-[#edf0ea]">
          {requests.map((request) => (
            <div
              key={request.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#c5d7f0] text-[10px] font-extrabold">
                {request.displayName.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1">
                <p className="text-[12px] font-bold text-[#24364a]">
                  {request.displayName}
                </p>
                <p className="mt-1 text-[10px] text-[#8c989d]">
                  {request.email} · {request.program} · {request.graduationYear}
                </p>
                <p className="mt-1 text-[10px] font-semibold text-[#71913a]">
                  {request.universityName}
                </p>
              </div>
              <button
                onClick={() => void resolve(request.id, "approve")}
                className="rounded-lg bg-[#edf3de] px-3 py-2 text-[10px] font-bold text-[#648030]"
              >
                <Check size={13} className="mr-1 inline" /> Approve
              </button>
              <button
                onClick={() => void resolve(request.id, "reject")}
                className="rounded-lg bg-[#f8dfd2] px-3 py-2 text-[10px] font-bold text-[#b45d51]"
              >
                Reject
              </button>
            </div>
          ))}
          {!requests.length && (
            <Empty
              icon={UserCheck}
              title="No pending student requests"
              body="Approved roster imports will create verified student profiles."
            />
          )}
        </div>
      </section>
    </AdminFrame>
  );
}

export function AdminSessions() {
  const [logs, setLogs] = useState<Array<Record<string, unknown>>>([]);
  const [sessions, setSessions] = useState<Array<Record<string, unknown>>>([]);
  const load = () =>
    Promise.all([api.adminSessionLogs(), api.adminSessions()])
      .then(([logResponse, sessionResponse]) => {
        setLogs(logResponse.data);
        setSessions(sessionResponse.data);
      })
      .catch(() => toast.error("Could not load session activity"));
  useEffect(() => {
    void load();
  }, []);
  const revoke = async (id: string) => {
    try {
      await api.revokeSession(id);
      await load();
      toast.success("Session revoked");
    } catch {
      toast.error("Could not revoke session");
    }
  };
  return (
    <AdminFrame
      eyebrow="Platform admin / Session activity"
      title="Keep access accountable."
      description="Inspect active sessions, device metadata, and lifecycle events without exposing session tokens."
    >
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <ShieldCheck className="text-[#91b04e]" size={21} />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#9aa5a0]">
                Active sessions
              </p>
              <h2 className="text-[18px] font-extrabold">
                {sessions.filter((item) => !item.revokedAt).length}
              </h2>
            </div>
          </div>
          <div className="space-y-3">
            {sessions.map((session) => (
              <div
                key={String(session.id)}
                className="rounded-2xl bg-[#f7f9f4] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold text-[#24364a]">
                      {String(session.displayName ?? session.email)}
                    </p>
                    <p className="mt-1 text-[10px] text-[#8c989d]">
                      {String(session.role)} · created{" "}
                      {new Date(String(session.createdAt)).toLocaleString()}
                    </p>
                  </div>
                  {session.revokedAt ? (
                    <span className="text-[9px] font-bold text-[#b45d51]">
                      Revoked
                    </span>
                  ) : (
                    <button
                      onClick={() => void revoke(String(session.id))}
                      className="rounded-lg bg-[#f8dfd2] px-2.5 py-2 text-[9px] font-bold text-[#b45d51]"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <Clock3 className="text-[#71913a]" size={21} />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#9aa5a0]">
                Lifecycle log
              </p>
              <h2 className="text-[18px] font-extrabold">
                {logs.length} events
              </h2>
            </div>
          </div>
          <div className="divide-y divide-[#edf0ea]">
            {logs.map((log) => (
              <div key={String(log.id)} className="py-3">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold text-[#24364a]">
                    {String(log.event)} ·{" "}
                    {String(log.email ?? "Unknown account")}
                  </p>
                  <span className="text-[9px] text-[#9aa5a0]">
                    {new Date(String(log.createdAt)).toLocaleString()}
                  </span>
                </div>
                <p className="mt-1 text-[10px] text-[#8c989d]">
                  {String(log.ipAddress ?? "IP unavailable")} ·{" "}
                  {String(log.userAgent ?? "User agent unavailable")}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminFrame>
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
  icon: typeof FileCheck2;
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
