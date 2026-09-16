import { DataStore } from "../repositories/store";
import type { ApplicationStatus } from "@shared/api";
import { AuthService } from "./auth.service";

export class StudentService {
  constructor(private readonly repository: DataStore) {}
  getByUserId(userId: string) {
    return this.repository.getStudentByUserId(userId);
  }
  dashboard(studentId: string) {
    return this.repository.toDashboard(studentId);
  }
  get(studentId: string) {
    return this.repository.getStudent(studentId);
  }
  update(studentId: string, patch: Parameters<DataStore["updateStudent"]>[1]) {
    return this.repository.updateStudent(studentId, patch);
  }
  skills(studentId: string) {
    return this.repository.getSkills(studentId);
  }
  createCv(
    studentId: string,
    input: { fileName: string; mimeType: string; content: string },
  ) {
    return this.repository.createCv(studentId, input);
  }
}

export class UniversityService {
  constructor(private readonly repository: DataStore) {}
  list() {
    return this.repository.listUniversities();
  }
  get(id: string) {
    return this.repository.getUniversity(id);
  }
  create(input: Parameters<DataStore["createUniversity"]>[0]) {
    return this.repository.createUniversity(input);
  }
  update(id: string, patch: Parameters<DataStore["updateUniversity"]>[1]) {
    return this.repository.updateUniversity(id, patch);
  }
  remove(id: string) {
    return this.repository.deleteUniversity(id);
  }
  analytics(id: string) {
    return this.repository.universityAnalytics(id);
  }
  students(id: string) {
    return this.repository.listStudents(id);
  }
  partners(id: string) {
    return this.repository.listPartnerships(id);
  }
  addPartner(universityId: string, companyId: string) {
    return this.repository.addPartnership(universityId, companyId);
  }
  removePartner(universityId: string, companyId: string) {
    return this.repository.removePartnership(universityId, companyId);
  }
  verifyStudent(studentId: string, verified: boolean, universityId: string) {
    return this.repository.verifyStudent(studentId, verified, universityId);
  }
  importStudents(
    universityId: string,
    students: Array<{
      email: string;
      displayName: string;
      program: string;
      graduationYear: number;
    }>,
  ) {
    return this.repository.importStudents(universityId, students);
  }
  verificationRequests(status?: string, universityId?: string) {
    return this.repository.listStudentVerificationRequests(
      status,
      universityId,
    );
  }
  listEvents(universityId?: string) {
    return this.repository.listEvents(universityId);
  }
  getEvent(id: string) {
    return this.repository.getEvent(id);
  }
  createEvent(input: Parameters<DataStore["createEvent"]>[0]) {
    return this.repository.createEvent(input);
  }
  updateEvent(id: string, patch: Parameters<DataStore["updateEvent"]>[1]) {
    return this.repository.updateEvent(id, patch);
  }
  removeEvent(id: string) {
    return this.repository.deleteEvent(id);
  }
  registerForEvent(eventId: string, userId: string) {
    return this.repository.registerForEvent(eventId, userId);
  }
}

export class CompanyService {
  constructor(private readonly repository: DataStore) {}
  list() {
    return this.repository.companiesList();
  }
  get(id: string) {
    return this.repository.getCompany(id);
  }
  create(
    input: Parameters<DataStore["createCompany"]>[0],
    ownerUserId?: string,
  ) {
    return this.repository.createCompany(input, ownerUserId);
  }
  update(id: string, patch: Parameters<DataStore["updateCompany"]>[1]) {
    return this.repository.updateCompany(id, patch);
  }
  remove(id: string) {
    return this.repository.deleteCompany(id);
  }
  verify(id: string, verified: boolean) {
    return this.repository.verifyCompany(id, verified);
  }
}

export class JobService {
  constructor(private readonly repository: DataStore) {}
  list(filters: Parameters<DataStore["listJobs"]>[0]) {
    return this.repository.listJobs(filters);
  }
  get(id: string) {
    return this.repository.getJob(id);
  }
  getStored(id: string) {
    return this.repository.getStoredJob(id);
  }
  create(input: Parameters<DataStore["createJob"]>[0]) {
    return this.repository.createJob(input);
  }
  update(id: string, patch: Parameters<DataStore["updateJob"]>[1]) {
    return this.repository.updateJob(id, patch);
  }
  remove(id: string) {
    return this.repository.deleteJob(id);
  }
  forCompany(companyId: string) {
    return this.repository.listCompanyJobs(companyId);
  }
  save(studentId: string, jobId: string) {
    return this.repository.saveJob(studentId, jobId);
  }
  unsave(studentId: string, jobId: string) {
    return this.repository.unsaveJob(studentId, jobId);
  }
  recommendations(studentId: string) {
    return this.repository.recommendations(studentId);
  }
  skillGap(studentId: string, jobId: string) {
    return this.repository.skillGap(studentId, jobId);
  }
}

export class ApplicationService {
  constructor(private readonly repository: DataStore) {}
  apply(
    studentId: string,
    job: NonNullable<Awaited<ReturnType<DataStore["getStoredJob"]>>>,
    coverLetter?: string,
  ) {
    return this.repository.apply(studentId, job, coverLetter);
  }
  listForStudent(studentId: string) {
    return this.repository.listApplications(studentId);
  }
  get(id: string, studentId?: string) {
    return this.repository.getApplication(id, studentId);
  }
  listForCompany(companyId: string) {
    return this.repository.listCompanyApplications(companyId);
  }
  updateStatus(
    id: string,
    status: ApplicationStatus,
    studentId?: string,
    actorUserId?: string,
  ) {
    return this.repository.updateApplication(
      id,
      status,
      studentId,
      actorUserId,
    );
  }
}

export class AdminService {
  constructor(private readonly repository: DataStore) {}
  audit(limit?: number) {
    return this.repository.listAudit(limit);
  }
  moderation(status: string) {
    return this.repository.listModeration(status);
  }
  companyVerifications(status?: string) {
    return this.repository.listCompanyVerifications(status);
  }
  resolveCompanyVerification(
    companyId: string,
    status: "APPROVED" | "REJECTED",
    reviewedBy: string,
    notes?: string,
  ) {
    return this.repository.resolveCompanyVerification(
      companyId,
      status,
      reviewedBy,
      notes,
    );
  }
  universityVerifications(status?: string) {
    return this.repository.listUniversityVerifications(status);
  }
  studentVerificationRequests(status?: string) {
    return this.repository.listStudentVerificationRequests(status);
  }
  resolveStudentVerification(
    requestId: string,
    status: "APPROVED" | "REJECTED",
    reviewedBy: string,
  ) {
    return this.repository.resolveStudentVerification(
      requestId,
      status,
      reviewedBy,
    );
  }
  resolveUniversityVerification(
    universityId: string,
    status: "APPROVED" | "REJECTED",
    reviewedBy: string,
    notes?: string,
  ) {
    return this.repository.resolveUniversityVerification(
      universityId,
      status,
      reviewedBy,
      notes,
    );
  }
  resolve(
    id: string,
    status: "APPROVED" | "REJECTED" | "ESCALATED",
    actorUserId?: string,
  ) {
    return this.repository.resolveModeration(id, status, actorUserId);
  }
}
