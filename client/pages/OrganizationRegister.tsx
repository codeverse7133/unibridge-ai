import { useState } from "react";
import { ArrowLeft, Building2, GraduationCap, Sparkles } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { ApiRequestError } from "@/lib/api";
import type { UserRole } from "@shared/api";

export default function OrganizationRegister() {
  const navigate = useNavigate();
  const [role, setRole] = useState<"UNIVERSITY" | "EMPLOYER">("EMPLOYER");
  const [form, setForm] = useState({
    organizationName: "",
    slug: "",
    email: "",
    displayName: "",
    password: "",
    domain: "",
    industry: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const update = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.registerOrganization({ ...form, role });
      navigate("/login", {
        replace: true,
        state: { organizationRegistered: true },
      });
    } catch (requestError) {
      setError(
        requestError instanceof ApiRequestError
          ? requestError.message
          : "Could not create organization account",
      );
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="min-h-screen bg-[#f7f8f4] px-5 py-8 text-[#132238] sm:px-8">
      <div className="mx-auto max-w-2xl">
        <Link
          to="/login"
          className="mb-6 inline-flex items-center gap-2 text-[11px] font-bold text-[#71808e]"
        >
          <ArrowLeft size={14} /> Back to sign in
        </Link>
        <div className="rounded-[28px] border border-[#e4e9df] bg-white p-6 shadow-[0_20px_70px_rgba(19,34,56,0.08)] sm:p-9">
          <div className="mb-7 flex items-start justify-between">
            <div>
              <p className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#91a05f]">
                <Sparkles size={12} /> UniBridge organizations
              </p>
              <h1 className="text-[28px] font-extrabold tracking-[-0.055em]">
                Create a trusted workspace.
              </h1>
              <p className="mt-2 text-[12px] text-[#71808e]">
                Organization accounts stay pending until Platform Operations
                verifies the identity.
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#dcebb1]">
              {role === "EMPLOYER" ? (
                <Building2 size={19} />
              ) : (
                <GraduationCap size={19} />
              )}
            </div>
          </div>
          <div className="mb-6 grid grid-cols-2 gap-2 rounded-2xl bg-[#f4f6f1] p-1">
            {(
              [
                ["EMPLOYER", "Enterprise", Building2],
                ["UNIVERSITY", "University", GraduationCap],
              ] as const
            ).map(([value, label, Icon]) => (
              <button
                type="button"
                key={value}
                onClick={() => setRole(value)}
                className={`flex items-center justify-center gap-2 rounded-xl py-3 text-[11px] font-bold ${role === value ? "bg-white text-[#132238] shadow-sm" : "text-[#8b9790]"}`}
              >
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>
          {error && (
            <div className="mb-4 rounded-xl bg-[#f8dfd2] px-3 py-2 text-[11px] font-semibold text-[#a85d52]">
              {error}
            </div>
          )}
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <Field
              label={role === "EMPLOYER" ? "Company name" : "University name"}
              value={form.organizationName}
              onChange={(value) => update("organizationName", value)}
            />
            <Field
              label="URL slug"
              value={form.slug}
              onChange={(value) => update("slug", value)}
            />
            <Field
              label="Your name"
              value={form.displayName}
              onChange={(value) => update("displayName", value)}
            />
            <Field
              label="Work email"
              value={form.email}
              onChange={(value) => update("email", value)}
              type="email"
            />
            <Field
              label="Password"
              value={form.password}
              onChange={(value) => update("password", value)}
              type="password"
            />
            <Field
              label="Domain"
              value={form.domain}
              onChange={(value) => update("domain", value)}
              placeholder="example.com"
            />
            {role === "EMPLOYER" && (
              <Field
                label="Industry"
                value={form.industry}
                onChange={(value) => update("industry", value)}
                className="sm:col-span-2"
              />
            )}
            <button
              disabled={submitting}
              className="sm:col-span-2 mt-2 rounded-xl bg-[#132238] py-3.5 text-[11px] font-bold text-white disabled:opacity-50"
            >
              {submitting ? "Creating workspace…" : "Create workspace"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder = "",
  className = "",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  className?: string;
}) {
  return (
    <label className={className}>
      <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-[#8d999e]">
        {label}
      </span>
      <input
        required
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-xl border border-[#dfe6d8] bg-[#f8faf5] px-3 text-[12px] font-semibold text-[#24364a] outline-none focus:border-[#aabf79]"
      />
    </label>
  );
}
