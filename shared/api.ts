export interface DemoResponse {
  message: string;
}

export type UserRole = "STUDENT" | "UNIVERSITY" | "EMPLOYER" | "ADMIN";
export type WorkModel = "REMOTE" | "HYBRID" | "ONSITE";
export type JobType = "INTERNSHIP" | "FRESHER" | "GRADUATE" | "JUNIOR";
export type ApplicationStatus = "SAVED" | "APPLIED" | "SCREENING" | "ASSESSMENT" | "INTERVIEW" | "OFFER" | "HIRED" | "REJECTED" | "WITHDRAWN";

export interface ApiError {
  error: string;
  code?: string;
  details?: unknown;
}

export interface UserSummary {
  id: string;
  email: string;
  role: UserRole;
  displayName: string;
  universityId?: string;
  companyId?: string;
}

export interface AuthResponse {
  user: UserSummary;
  accessToken: string;
  refreshToken: string;
}

export interface StudentSkill {
  skillId: string;
  name: string;
  level: number;
  evidence: string[];
}

export interface StudentProfile {
  id: string;
  userId: string;
  displayName?: string;
  email?: string;
  universityId: string;
  universityName: string;
  program: string;
  faculty?: string;
  gpa?: number;
  graduationYear: number;
  skills: StudentSkill[];
  experienceMonths: number;
  preferredLocations: string[];
  workModels: WorkModel[];
  employmentTypes: JobType[];
  profileCompletion: number;
  hasCv?: boolean;
  latestCv?: { id: string; fileName: string; mimeType: string; createdAt: string };
}

export interface JobSummary {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  type: JobType;
  location: string;
  workModel: WorkModel;
  salaryMin?: number;
  salaryMax?: number;
  currency: string;
  requiredSkills: string[];
  preferredSkills: string[];
  graduationYears: number[];
  deadline: string;
  verifiedEmployer: boolean;
  status: "DRAFT" | "PUBLISHED" | "CLOSED";
}

export interface MatchBreakdown {
  requiredSkillFit: number;
  preferredSkillFit: number;
  semanticSimilarity: number;
  educationCompatibility: number;
  projectEvidence: number;
  graduationAvailability: number;
  locationWorkModelFit: number;
  preferenceFit: number;
  reasons: string[];
  missingSkills: string[];
}

export interface JobRecommendation extends JobSummary {
  score: number;
  breakdown: MatchBreakdown;
}

export interface ApplicationSummary {
  id: string;
  studentName?: string;
  universityName?: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
}

export interface DashboardResponse {
  student: StudentProfile;
  recommendations: JobRecommendation[];
  applications: ApplicationSummary[];
  savedJobs: number;
  notifications: number;
}

export interface UniversityAnalytics {
  verifiedStudents: number;
  activeApplications: number;
  placementRate: number;
  employerPartners: number;
  funnel: Array<{ label: string; value: number }>;
  skillDemand: Array<{ skill: string; percentage: number }>;
}

export interface CompanySummary {
  id: string;
  name: string;
  industry: string;
  verified: boolean;
  activeJobs: number;
}

export interface ModerationCaseSummary {
  id: string;
  subjectType: "JOB" | "COMPANY";
  subjectId: string;
  subjectTitle: string;
  reason: string;
  risk: "LOW" | "MEDIUM" | "HIGH";
  status: "OPEN" | "APPROVED" | "REJECTED" | "ESCALATED";
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}
