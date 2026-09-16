import { useEffect, useState } from "react";
import { Building2, Check, GraduationCap, ShieldCheck, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import { toast } from "sonner";

type Verification = {
  id?: string;
  companyId?: string;
  universityId?: string;
  name: string;
  industry?: string;
  domain?: string;
  status: string;
};

export default function AdminOrganizationVerifications() {
  const [companies, setCompanies] = useState<Verification[]>([]);
  const [universities, setUniversities] = useState<Verification[]>([]);
  const load = () =>
    Promise.all([
      api.adminCompanyVerifications(),
      api.adminUniversityVerifications(),
    ])
      .then(([companyResponse, universityResponse]) => {
        setCompanies(companyResponse.data as Verification[]);
        setUniversities(universityResponse.data as Verification[]);
      })
      .catch(() => toast.error("Could not load organization verifications"));
  useEffect(() => {
    void load();
  }, []);
  // console.log("companies", companies);
  // console.log("universities", universities);
  const resolve = async (item: Verification, action: "approve" | "reject") => {
    try {
      if (item.companyId)
        await api.resolveCompanyVerification(item.companyId, action);
      else if (item.universityId)
        await api.resolveUniversityVerification(item.universityId, action);
      await load();
      toast.success(
        `${action === "approve" ? "Approved" : "Rejected"} ${item.name}`,
      );
    } catch {
      toast.error("Could not resolve verification");
    }
  };
  return (
    <AppShell>
      <div className="mx-auto max-w-[1200px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
        <div className="mb-8">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#91a09e]">
            Platform admin / Company verification
          </p>
          <h1 className="text-[31px] font-extrabold tracking-[-0.055em] text-[#132238]">
            Verify the organizations behind the network.
          </h1>
          <p className="mt-2 text-[13px] text-[#71808e]">
            Approve employer and university accounts before they manage
            students, jobs, or partnerships.
          </p>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <VerificationList
            title="Employer accounts"
            items={companies}
            icon={Building2}
            onResolve={resolve}
          />
          <VerificationList
            title="University accounts"
            items={universities}
            icon={GraduationCap}
            onResolve={resolve}
          />
        </div>
      </div>
    </AppShell>
  );
}

function VerificationList({
  title,
  items,
  icon: Icon,
  onResolve,
}: {
  title: string;
  items: Verification[];
  icon: typeof Building2;
  onResolve: (item: Verification, action: "approve" | "reject") => void;
}) {
  return (
    <section className="rounded-[22px] border border-[#e4e9df] bg-white p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#9aa5a0]">
            Pending review
          </p>
          <h2 className="text-[18px] font-extrabold">{title}</h2>
        </div>
        <Icon className="text-[#91b04e]" size={22} />
      </div>
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id ?? item.companyId ?? item.universityId}
            className="rounded-2xl bg-[#f7f9f4] p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3d6a2] font-extrabold">
                {item.name.slice(0, 1)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-bold text-[#24364a]">
                  {item.name}
                </p>
                <p className="mt-1 text-[10px] text-[#8c989d]">
                  {item.industry ??
                    item.domain ??
                    "Organization identity review"}
                </p>
              </div>
              <span className="rounded-full bg-[#f3d6a2] px-2 py-1 text-[9px] font-bold text-[#9a6d32]">
                {item.status}
              </span>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => onResolve(item, "approve")}
                className="flex-1 rounded-lg bg-[#edf3de] py-2 text-[10px] font-bold text-[#648030]"
              >
                <Check size={12} className="mr-1 inline" /> Approve
              </button>
              <button
                onClick={() => onResolve(item, "reject")}
                className="flex-1 rounded-lg bg-[#f8dfd2] py-2 text-[10px] font-bold text-[#b45d51]"
              >
                <X size={12} className="mr-1 inline" /> Reject
              </button>
            </div>
          </div>
        ))}
        {!items.length && (
          <div className="py-8 text-center">
            <ShieldCheck className="mx-auto mb-2 text-[#91b04e]" size={23} />
            <p className="text-[12px] font-bold text-[#24364a]">
              No pending accounts
            </p>
            <p className="mt-1 text-[10px] text-[#8c989d]">
              New registrations will appear here.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
