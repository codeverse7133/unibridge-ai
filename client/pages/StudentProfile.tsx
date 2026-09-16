import { useEffect, useState } from "react";
import {
  Award,
  Check,
  FileText,
  GraduationCap,
  MapPin,
  Save,
  Sparkles,
  Upload,
  UserRound,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import { toast } from "sonner";
import type { JobType, StudentProfile, WorkModel } from "@shared/api";

const workModelOptions: WorkModel[] = ["REMOTE", "HYBRID", "ONSITE"];
const employmentOptions: JobType[] = [
  "INTERNSHIP",
  "FRESHER",
  "GRADUATE",
  "JUNIOR",
];

export default function StudentProfile() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [program, setProgram] = useState("");
  const [faculty, setFaculty] = useState("");
  const [gpa, setGpa] = useState("");
  const [graduationYear, setGraduationYear] = useState("");
  const [experienceMonths, setExperienceMonths] = useState("");
  const [locations, setLocations] = useState("");
  const [workModels, setWorkModels] = useState<WorkModel[]>([]);
  const [employmentTypes, setEmploymentTypes] = useState<JobType[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api
      .student()
      .then((data) => {
        setProfile(data);
        setProgram(data.program);
        setFaculty(data.faculty ?? "");
        setGpa(data.gpa ? String(data.gpa) : "");
        setGraduationYear(String(data.graduationYear));
        setExperienceMonths(String(data.experienceMonths));
        setLocations(data.preferredLocations.join(", "));
        setWorkModels(data.workModels);
        setEmploymentTypes(data.employmentTypes);
      })
      .catch(() => toast.error("Could not load your profile"));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const updated = await api.updateStudent({
        program,
        faculty,
        gpa: gpa ? Number(gpa) : undefined,
        graduationYear: Number(graduationYear),
        experienceMonths: Number(experienceMonths),
        preferredLocations: locations
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        workModels,
        employmentTypes,
      });
      setProfile(updated);
      toast.success("Profile updated");
    } catch {
      toast.error("Could not save your profile");
    } finally {
      setSaving(false);
    }
  };

  const uploadCv = async (file?: File) => {
    if (!file) return;
    if (
      ![
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ].includes(file.type)
    ) {
      toast.error("Please upload a PDF or DOCX file");
      return;
    }
    if (file.size > 1_400_000) {
      toast.error("CV must be smaller than 1.4MB");
      return;
    }
    setUploading(true);
    try {
      const content = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      await api.uploadCv({ fileName: file.name, mimeType: file.type, content });
      const updated = await api.student();
      setProfile(updated);
      toast.success("CV uploaded and queued for extraction");
    } catch {
      toast.error("Could not upload your CV");
    } finally {
      setUploading(false);
    }
  };

  const toggle = <T extends string>(
    value: T,
    values: T[],
    setter: (next: T[]) => void,
  ) =>
    setter(
      values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value],
    );

  return (
    <AppShell>
      <div className="mx-auto max-w-[1200px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#91a09e]">
              Student workspace / My profile
            </p>
            <h1 className="text-[32px] font-extrabold tracking-[-0.055em] text-[#132238]">
              Make your profile{" "}
              <span className="text-[#df7469]">work harder.</span>
            </h1>
            <p className="mt-2 text-[13px] text-[#71808e]">
              Complete your profile and CV so matching and applications use
              stronger evidence.
            </p>
          </div>
          <button
            onClick={() => void save()}
            disabled={saving || !profile}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#132238] px-5 py-3 text-[11px] font-bold text-white disabled:opacity-50"
          >
            <Save size={14} /> {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
        {profile ? (
          <div className="grid gap-6 lg:grid-cols-[0.82fr_1.18fr]">
            <section className="rounded-[22px] bg-[#132238] p-6 text-white sm:p-7">
              <div className="mb-8 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f4b8a7] text-lg font-extrabold text-[#132238]">
                  {(profile.displayName ?? "LN")
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)}
                </div>
                <div>
                  <h2 className="text-xl font-extrabold">
                    {profile.displayName ?? "Student profile"}
                  </h2>
                  <p className="mt-1 text-[11px] text-[#aab7c5]">
                    {profile.email ?? "Verified student account"}
                  </p>
                </div>
              </div>
              <div className="mb-8 rounded-2xl bg-white/10 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#c1cbd5]">
                    Profile completion
                  </span>
                  <span className="text-lg font-extrabold text-[#dcebb1]">
                    {profile.profileCompletion}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#dcebb1]"
                    style={{ width: `${profile.profileCompletion}%` }}
                  />
                </div>
              </div>
              <div className="space-y-4 text-[11px] text-[#c1cbd5]">
                <p className="flex items-center gap-3">
                  <GraduationCap size={16} className="text-[#dcebb1]" />{" "}
                  {profile.universityName}
                </p>
                <p className="flex items-center gap-3">
                  <Award size={16} className="text-[#dcebb1]" />{" "}
                  {profile.experienceMonths} months of experience
                </p>
                <p className="flex items-center gap-3">
                  <MapPin size={16} className="text-[#dcebb1]" />{" "}
                  {profile.preferredLocations.join(" · ") ||
                    "Add preferred locations"}
                </p>
              </div>
              <label className="mt-8 block cursor-pointer rounded-2xl border border-dashed border-white/20 bg-white/[0.06] p-4">
                <div className="flex items-center gap-3">
                  <Upload size={17} className="text-[#dcebb1]" />
                  <div>
                    <p className="text-[11px] font-bold text-white">
                      {uploading
                        ? "Uploading CV…"
                        : profile.latestCv
                          ? profile.latestCv.fileName
                          : "Upload your CV"}
                    </p>
                    <p className="mt-1 text-[10px] text-[#aab7c5]">
                      PDF or DOCX · max 1.4MB
                    </p>
                  </div>
                </div>
                <input
                  type="file"
                  accept="application/pdf,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="hidden"
                  disabled={uploading}
                  onChange={(event) => void uploadCv(event.target.files?.[0])}
                />
              </label>
            </section>
            <div className="space-y-6">
              <section className="rounded-[22px] border border-[#e4e9df] bg-white p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#dcebb1]">
                    <UserRound size={16} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#9aa5a0]">
                      Application profile
                    </p>
                    <h2 className="text-[17px] font-extrabold">
                      Your direction
                    </h2>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Program"
                    value={program}
                    onChange={setProgram}
                  />
                  <Field
                    label="Faculty"
                    value={faculty}
                    onChange={setFaculty}
                  />
                  <Field
                    label="GPA"
                    value={gpa}
                    onChange={setGpa}
                    type="number"
                  />
                  <Field
                    label="Graduation year"
                    value={graduationYear}
                    onChange={setGraduationYear}
                    type="number"
                  />
                  <Field
                    label="Experience months"
                    value={experienceMonths}
                    onChange={setExperienceMonths}
                    type="number"
                  />
                  <Field
                    label="Preferred locations"
                    value={locations}
                    onChange={setLocations}
                    className="sm:col-span-2"
                  />
                </div>
                <ChoiceGroup
                  label="Work model"
                  values={workModels}
                  options={workModelOptions}
                  onToggle={(value) => toggle(value, workModels, setWorkModels)}
                />
                <ChoiceGroup
                  label="Employment type"
                  values={employmentTypes}
                  options={employmentOptions}
                  onToggle={(value) =>
                    toggle(value, employmentTypes, setEmploymentTypes)
                  }
                />
              </section>
              <section className="rounded-[22px] border border-[#e4e9df] bg-white p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f8dfd2]">
                    <Sparkles size={16} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#9aa5a0]">
                      Verified skills
                    </p>
                    <h2 className="text-[17px] font-extrabold">
                      Evidence used for matching
                    </h2>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill) => (
                    <span
                      key={skill.skillId}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#f4f6f1] px-3 py-2 text-[10px] font-bold text-[#536474]"
                    >
                      <Check size={12} className="text-[#71913a]" />{" "}
                      {skill.name} · {skill.level}/5
                    </span>
                  ))}
                </div>
                <p className="mt-4 flex items-center gap-2 text-[10px] text-[#8c989d]">
                  <FileText size={13} />{" "}
                  {profile.hasCv
                    ? "CV is ready for applications"
                    : "Upload a CV before applying to a role"}
                </p>
              </section>
            </div>
          </div>
        ) : (
          <div className="rounded-[22px] bg-white p-8 text-center text-[12px] text-[#8c989d]">
            Loading your profile…
          </div>
        )}
      </div>
    </AppShell>
  );
}

function ChoiceGroup({
  label,
  values,
  options,
  onToggle,
}: {
  label: string;
  values: string[];
  options: string[];
  onToggle: (value: any) => void;
}) {
  return (
    <div className="mt-5">
      <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-[#8d999e]">
        {label}
      </span>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            type="button"
            key={option}
            onClick={() => onToggle(option)}
            className={`rounded-full px-3 py-2 text-[10px] font-bold ${values.includes(option) ? "bg-[#dcebb1] text-[#536d27]" : "bg-[#f4f6f1] text-[#8c989d]"}`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
function Field({
  label,
  value,
  onChange,
  type = "text",
  className = "",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  className?: string;
}) {
  return (
    <label className={className}>
      <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-[#8d999e]">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-xl border border-[#dfe6d8] bg-[#f8faf5] px-3 text-[12px] font-semibold text-[#24364a] outline-none transition focus:border-[#aabf79]"
      />
    </label>
  );
}
