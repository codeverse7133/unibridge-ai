import type {
  ApplicationStatus,
  ApplicationSummary,
  AuthResponse,
  DashboardResponse,
  JobRecommendation,
  JobSummary,
  ModerationCaseSummary,
  StudentProfile,
  UniversityAnalytics,
  UserSummary,
} from "@shared/api";

export class ApiRequestError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
  }
}

async function request<T>(path: string, init: RequestInit = {}) {
  const response = await fetch(path, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json;application/pdf", ...(init.headers ?? {}) },
  });
  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : undefined;
  if (!response.ok)
    throw new ApiRequestError(
      payload?.error ?? "Request failed",
      response.status,
      payload?.code,
    );
  return payload as T;
}

const json = (method: string, body?: unknown): RequestInit => ({
  method,
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});

export const api = {
  me: () => request<{ user: UserSummary }>("/api/v1/auth/me"),
  login: (email: string, password: string) =>
    request<{ user: UserSummary }>(
      "/api/v1/auth/login",
      json("POST", { email, password }),
    ),
  register: (displayName: string, email: string, password: string) =>
    request<{ user: UserSummary }>(
      "/api/v1/auth/register",
      json("POST", { displayName, email, password }),
    ),
  registerOrganization: (input: {
    role: "UNIVERSITY" | "EMPLOYER";
    email: string;
    password: string;
    displayName: string;
    organizationName: string;
    slug: string;
    domain?: string;
    industry?: string;
  }) =>
    request<{ user: UserSummary; verificationRequired: boolean }>(
      "/api/v1/auth/register/organization",
      json("POST", input),
    ),
  refresh: () =>
    request<{ user: UserSummary }>("/api/v1/auth/refresh", json("POST")),
  logout: () => request<void>("/api/v1/auth/logout", json("POST")),
  dashboard: () => request<DashboardResponse>("/api/v1/dashboard"),
  student: () => request<StudentProfile>("/api/v1/students/me"),
  updateStudent: (input: Record<string, unknown>) =>
    request<StudentProfile>("/api/v1/students/me", json("PATCH", input)),
  uploadCv: (input: { fileName: string; mimeType: string; content: string }) =>
    request("/api/v1/students/me/cv", json("POST", input)),
  jobs: (query = "") =>
    request<{ data: JobSummary[]; total: number }>(
      `/api/v1/jobs${query ? `?${query}` : ""}`,
    ),
  job: (jobId: string) => request<JobSummary>(`/api/v1/jobs/${jobId}`),
  jobApplications: (jobId: string) =>
    request<{
      data: Array<{
        id: string;
        studentId: string;
        studentName?: string;
        universityName?: string;
        status: ApplicationStatus;
      }>;
    }>(`/api/v1/jobs/${jobId}/applications`),
  jobApplication: (jobId: string, studentId: string) =>
    request<{
      id: string;
      studentId: string;
      studentName?: string;
      universityName?: string;
      status: ApplicationStatus;
    }>(`/api/v1/jobs/${jobId}/applications/${studentId}`),
  jobApplicationUpdateStatus: (
    jobId: string,
    studentId: string,
    status: ApplicationStatus,
  ) =>
    request(
      `/api/v1/jobs/${jobId}/applications/${studentId}/status`,
      json("PATCH", { status }),
    ),
  recommendations: () =>
    request<{ data: JobRecommendation[] }>("/api/v1/ai/recommendations"),
  applications: () =>
    request<{ data: Array<ApplicationSummary & { studentId?: string }> }>(
      "/api/v1/applications",
    ),
  apply: (jobId: string, coverLetter?: string) =>
    request(`/api/v1/jobs/${jobId}/apply`, json("POST", { coverLetter })),
  uploadCV: (
    jobId: string,
    cv: { fileName: string; mimeType: string; content: string },
  ) => request(`/api/v1/jobs/${jobId}/apply/cv`, json("POST", cv)),
  withdraw: (applicationId: string) =>
    request(`/api/v1/applications/${applicationId}/withdraw`, json("POST")),
  saveJob: (jobId: string) =>
    request(`/api/v1/jobs/${jobId}/save`, json("POST")),
  unsaveJob: (jobId: string) =>
    request(`/api/v1/jobs/${jobId}/save`, json("DELETE")),
  universityAnalytics: (universityId: string) =>
    request<UniversityAnalytics>(
      `/api/v1/universities/${universityId}/analytics`,
    ),
  verifyStudent: (universityId: string, studentId: string, verified = true) =>
    request(
      `/api/v1/universities/${universityId}/verify-student`,
      json("POST", { studentId, verified }),
    ),
  importRoster: (
    universityId: string,
    students: Array<{
      email: string;
      displayName: string;
      program: string;
      graduationYear: number;
    }>,
  ) =>
    request(
      `/api/v1/universities/${universityId}/students/import`,
      json("POST", { students }),
    ),
  universityStudents: (universityId: string) =>
    request<{ data: StudentProfile[] }>(
      `/api/v1/universities/${universityId}/students`,
    ),
  universityVerificationRequests: (universityId: string) =>
    request<{
      data: Array<{
        id: string;
        universityId: string;
        universityName: string;
        email: string;
        displayName: string;
        program: string;
        graduationYear: number;
        status: string;
      }>;
    }>(`/api/v1/universities/${universityId}/verification-requests`),
  universityPartners: (universityId: string) =>
    request<{
      data: Array<{
        universityId: string;
        companyId: string;
        status: string;
        company: {
          id: string;
          name: string;
          industry: string;
          verified: boolean;
          activeJobs: number;
        };
      }>;
    }>(`/api/v1/universities/${universityId}/companies`),
  addUniversityPartner: (universityId: string, companyId: string) =>
    request(
      `/api/v1/universities/${universityId}/companies`,
      json("POST", { companyId }),
    ),
  removeUniversityPartner: (universityId: string, companyId: string) =>
    request<void>(
      `/api/v1/universities/${universityId}/companies/${companyId}`,
      json("DELETE"),
    ),
  events: (universityId?: string) =>
    request<{
      data: Array<{
        id: string;
        title: string;
        eventType: string;
        startsAt: string;
        location?: string;
      }>;
    }>(
      `/api/v1/events${universityId ? `?universityId=${encodeURIComponent(universityId)}` : ""}`,
    ),
  createEvent: (input: {
    title: string;
    eventType: string;
    startsAt: string;
    location?: string;
  }) => request("/api/v1/events", json("POST", input)),
  updateEvent: (eventId: string, input: Record<string, unknown>) =>
    request(`/api/v1/events/${eventId}`, json("PATCH", input)),
  deleteEvent: (eventId: string) =>
    request<void>(`/api/v1/events/${eventId}`, json("DELETE")),
  registerForEvent: (eventId: string) =>
    request(`/api/v1/events/${eventId}/register`, json("POST")),
  updateApplicationStatus: (applicationId: string, status: ApplicationStatus) =>
    request(
      `/api/v1/applications/${applicationId}/status`,
      json("PATCH", { status }),
    ),
  createJob: (input: Record<string, unknown>) =>
    request<JobSummary>("/api/v1/jobs", json("POST", input)),
  company: (companyId: string) =>
    request<{
      id: string;
      name: string;
      industry: string;
      verified: boolean;
      activeJobs: number;
    }>(`/api/v1/companies/${companyId}`),
  updateCompany: (companyId: string, input: Record<string, unknown>) =>
    request(`/api/v1/companies/${companyId}`, json("PATCH", input)),
  companyJobs: (companyId: string) =>
    request<{ data: JobSummary[] }>(`/api/v1/companies/${companyId}/jobs`),
  updateJob: (jobId: string, input: Record<string, unknown>) =>
    request<JobSummary>(`/api/v1/jobs/${jobId}`, json("PATCH", input)),
  deleteJob: (jobId: string) =>
    request<void>(`/api/v1/jobs/${jobId}`, json("DELETE")),
  companyApplications: (companyId: string) =>
    request<{
      data: Array<{
        id: string;
        jobId: string;
        jobTitle: string;
        companyName: string;
        studentName?: string;
        universityName?: string;
        status: string;
      }>;
    }>(`/api/v1/companies/${companyId}/applications`),
  moderateJobs: () =>
    request<{ data: ModerationCaseSummary[] }>("/api/v1/admin/moderation/jobs"),
  moderateCompanies: () =>
    request<{ data: ModerationCaseSummary[] }>(
      "/api/v1/admin/moderation/companies",
    ),
  moderate: (caseId: string, action: "approve" | "reject" | "escalate") =>
    request(`/api/v1/admin/moderation/${caseId}/${action}`, json("POST")),
  adminAudit: () =>
    request<{ data: Array<Record<string, unknown>> }>("/api/v1/admin/audit"),
  adminSessionLogs: () =>
    request<{ data: Array<Record<string, unknown>> }>(
      "/api/v1/admin/sessions/logs",
    ),
  adminSessions: () =>
    request<{ data: Array<Record<string, unknown>> }>("/api/v1/admin/sessions"),
  revokeSession: (sessionId: string) =>
    request(`/api/v1/admin/sessions/${sessionId}/revoke`, json("POST")),
  adminCompanyVerifications: () =>
    request<{ data: Array<Record<string, unknown>> }>(
      "/api/v1/admin/verifications/companies",
    ),
  adminUniversityVerifications: () =>
    request<{ data: Array<Record<string, unknown>> }>(
      "/api/v1/admin/verifications/universities",
    ),
  adminStudentVerifications: () =>
    request<{
      data: Array<{
        id: string;
        universityName: string;
        email: string;
        displayName: string;
        program: string;
        graduationYear: number;
        status: string;
      }>;
    }>("/api/v1/admin/verifications/students"),
  adminStudentVerificationRequests: (universityId: string) =>
    request<{
      data: Array<{
        id: string;
        universityId: string;
        universityName: string;
        email: string;
        displayName: string;
        program: string;
        graduationYear: number;
        status: string;
      }>;
    }>(`/api/v1/admin/verifications/universities/${universityId}/students`),
  resolveStudentVerification: (
    requestId: string,
    action: "approve" | "reject",
  ) =>
    request(
      `/api/v1/admin/verifications/students/${requestId}/${action}`,
      json("POST"),
    ),
  resolveCompanyVerification: (
    companyId: string,
    action: "approve" | "reject",
  ) =>
    request(
      `/api/v1/admin/verifications/companies/${companyId}/${action}`,
      json("POST"),
    ),
  resolveUniversityVerification: (
    universityId: string,
    action: "approve" | "reject",
  ) =>
    request(
      `/api/v1/admin/verifications/universities/${universityId}/${action}`,
      json("POST"),
    ),
  companies: () =>
    request<{
      data: Array<{
        id: string;
        name: string;
        industry: string;
        verified: boolean;
        activeJobs: number;
      }>;
    }>("/api/v1/companies"),
};
