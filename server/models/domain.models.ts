import type { ApplicationStatus, JobType, UserRole, WorkModel } from "@shared/api";

export interface AuthenticatedUser {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  universityId?: string;
  companyId?: string;
}

export interface StudentModel {
  id: string;
  userId: string;
  universityId: string;
  universityName: string;
  program: string;
  major: string;
  graduationYear: number;
  skills: Array<{ skillId: string; name: string; level: number; evidence: string[] }>;
  experienceMonths: number;
  preferredLocations: string[];
  workModels: WorkModel[];
  employmentTypes: JobType[];
  profileCompletion: number;
}

export interface JobModel {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  description?: string;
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

export interface ApplicationModel {
  id: string;
  studentId: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
}

export interface EventModel {
  id: string;
  universityId?: string;
  title: string;
  eventType: "CAREER_FAIR" | "COMPANY_TALK" | "WORKSHOP" | "INTERVIEW_DAY" | "RECRUITMENT_CAMPAIGN";
  startsAt: string;
  endsAt?: string;
  location?: string;
  description?: string;
  createdBy?: string;
}

export interface ModerationCaseModel {
  id: string;
  subjectType: "JOB" | "COMPANY";
  subjectId: string;
  subjectTitle: string;
  reason: string;
  risk: "LOW" | "MEDIUM" | "HIGH";
  status: "OPEN" | "APPROVED" | "REJECTED" | "ESCALATED";
  createdAt: string;
  resolvedAt?: string;
}
