import { Pool } from "pg";
import type {
  ApplicationStatus,
  ApplicationSummary,
  CompanySummary,
  JobRecommendation,
  JobSummary,
  StudentProfile,
  UniversityAnalytics,
  WorkModel,
} from "@shared/api";
import type { EventModel, ModerationCaseModel } from "../models";
import { AuthService, hashPassword } from "../auth";

export interface StoredUser {
  id: string;
  email: string;
  displayName: string;
  role: "STUDENT" | "UNIVERSITY" | "EMPLOYER" | "ADMIN";
  universityId?: string;
  companyId?: string;
}

export interface StoredCompany extends CompanySummary {
  industry: string;
}

export interface StoredStudent extends StudentProfile {
  userId: string;
  major: string;
}

export interface StoredJob extends JobSummary {
  description?: string;
  requiredEducation: string[];
  major: string;
  projectEvidence: string[];
}

export interface StoredApplication extends ApplicationSummary {
  studentId: string;
}

export interface StoredModerationCase extends ModerationCaseModel {}

export interface DashboardData {
  student: StoredStudent;
  recommendations: JobRecommendation[];
  applications: StoredApplication[];
  savedJobs: number;
  notifications: number;
}

export type StoredEvent = EventModel;

const skillAliases: Record<string, string> = {
  js: "javascript",
  ecmascript: "javascript",
  node: "node.js",
  nodejs: "node.js",
  postgres: "postgresql",
  postgresql: "postgresql",
  reactjs: "react",
};

const normalizeSkill = (skill: string) =>
  skillAliases[skill.toLowerCase().replace(/[\s-]/g, "")] ??
  skill.toLowerCase().trim();
const unique = (values: string[]) => [...new Set(values.map(normalizeSkill))];
const asArray = <T>(value: unknown): T[] => (Array.isArray(value) ? value : []);
const iso = (value: unknown) =>
  value instanceof Date ? value.toISOString() : String(value);

export function calculateMatch(
  student: StoredStudent,
  job: StoredJob,
): JobRecommendation {
  const studentSkills = unique(student.skills.map((skill) => skill.name));
  const required = unique(job.requiredSkills);
  const preferred = unique(job.preferredSkills);
  const requiredMatches = required.filter((skill) =>
    studentSkills.includes(skill),
  );
  const preferredMatches = preferred.filter((skill) =>
    studentSkills.includes(skill),
  );
  const missingSkills = required.filter(
    (skill) => !studentSkills.includes(skill),
  );
  const requiredSkillFit = required.length
    ? (requiredMatches.length / required.length) * 100
    : 100;
  const preferredSkillFit = preferred.length
    ? (preferredMatches.length / preferred.length) * 100
    : 100;
  const educationCompatibility =
    student.major.toLowerCase().includes(job.major.toLowerCase()) ||
    job.requiredEducation.some((field) =>
      student.major.toLowerCase().includes(field.toLowerCase()),
    )
      ? 100
      : 55;
  const projectEvidence = requiredMatches.some((skill) =>
    job.projectEvidence.map(normalizeSkill).includes(skill),
  )
    ? 100
    : requiredMatches.length
      ? 72
      : 35;
  const graduationAvailability =
    job.graduationYears.length === 0 ||
    job.graduationYears.includes(student.graduationYear)
      ? 100
      : 20;
  const locationFit = student.preferredLocations.some(
    (location) => location.toLowerCase() === job.location.toLowerCase(),
  )
    ? 100
    : job.workModel === "REMOTE" && student.workModels.includes("REMOTE")
      ? 100
      : 55;
  const preferenceFit =
    student.employmentTypes.includes(job.type) &&
    student.workModels.includes(job.workModel)
      ? 100
      : student.employmentTypes.includes(job.type) ||
          student.workModels.includes(job.workModel)
        ? 65
        : 35;
  const semanticSimilarity = Math.min(
    100,
    45 +
      requiredMatches.length * 18 +
      preferredMatches.length * 8 +
      (job.projectEvidence.length ? 7 : 0),
  );
  const score = Math.round(
    requiredSkillFit * 0.35 +
      preferredSkillFit * 0.15 +
      semanticSimilarity * 0.15 +
      educationCompatibility * 0.1 +
      projectEvidence * 0.1 +
      graduationAvailability * 0.05 +
      locationFit * 0.05 +
      preferenceFit * 0.05,
  );
  const reasons = [
    requiredMatches.length
      ? `${requiredMatches.length}/${required.length || requiredMatches.length} required skills matched`
      : "Profile is still building required skill evidence",
    graduationAvailability >= 80
      ? "Graduation window matches"
      : "Graduation window may need confirmation",
    locationFit >= 80
      ? "Location or work model matches"
      : "Location preference is not an exact match",
  ];
  return {
    ...toSummary(job),
    score,
    breakdown: {
      requiredSkillFit: Math.round(requiredSkillFit),
      preferredSkillFit: Math.round(preferredSkillFit),
      semanticSimilarity: Math.round(semanticSimilarity),
      educationCompatibility: Math.round(educationCompatibility),
      projectEvidence: Math.round(projectEvidence),
      graduationAvailability: Math.round(graduationAvailability),
      locationWorkModelFit: Math.round(locationFit),
      preferenceFit: Math.round(preferenceFit),
      reasons,
      missingSkills,
    },
  };
}

export class DataStore {
  readonly pool: Pool;
  readonly mode = "postgres" as const;
  readonly authService: AuthService

  constructor(
    databaseUrl = process.env.DATABASE_URL
  ) {
    if (!databaseUrl)
      throw new Error(
        "DATABASE_URL is required. Run PostgreSQL migrations and configure DATABASE_URL before starting the API.",
      );
    this.pool = new Pool({
      connectionString: databaseUrl,
      max: 10,
      idleTimeoutMillis: 30_000,
    });
  }

  async health() {
    try {
      await this.pool.query("SELECT 1");
      return { mode: this.mode, connected: true };
    } catch {
      return { mode: this.mode, connected: false };
    }
  }

  async listUniversities() {
    const { rows } = await this.pool.query(
      "SELECT id, name, slug, domain, verified FROM universities ORDER BY name",
    );
    return rows;
  }

  async getUniversity(id: string) {
    const { rows } = await this.pool.query(
      "SELECT id, name, slug, domain, verified FROM universities WHERE id = $1",
      [id],
    );
    return rows[0];
  }

  async createUniversity(input: {
    name: string;
    slug: string;
    domain?: string;
  }) {
    const { rows } = await this.pool.query(
      "INSERT INTO universities (name, slug, domain) VALUES ($1, $2, $3) RETURNING id, name, slug, domain, verified",
      [input.name, input.slug, input.domain ?? null],
    );
    return rows[0];
  }

  async updateUniversity(
    id: string,
    patch: Partial<{
      name: string;
      slug: string;
      domain?: string;
      verified: boolean;
    }>,
  ) {
    const { rows } = await this.pool.query(
      "UPDATE universities SET name = COALESCE($2, name), slug = COALESCE($3, slug), domain = COALESCE($4, domain), verified = COALESCE($5, verified) WHERE id = $1 RETURNING id, name, slug, domain, verified",
      [
        id,
        patch.name ?? null,
        patch.slug ?? null,
        patch.domain ?? null,
        patch.verified ?? null,
      ],
    );
    return rows[0];
  }

  async deleteUniversity(id: string) {
    const result = await this.pool.query(
      "DELETE FROM universities WHERE id = $1",
      [id],
    );
    return result.rowCount > 0;
  }

  async listPartnerships(universityId: string) {
    const { rows } = await this.pool.query(
      'SELECT p.university_id AS "universityId", p.company_id AS "companyId", p.status, c.id, c.name, c.industry, c.verified, (SELECT COUNT(*)::int FROM jobs j WHERE j.company_id = c.id AND j.status = \'PUBLISHED\') AS "activeJobs" FROM university_company_partnerships p JOIN companies c ON c.id = p.company_id WHERE p.university_id = $1 ORDER BY c.name',
      [universityId],
    );
    return rows.map(
      ({
        universityId,
        companyId,
        status,
        id,
        name,
        industry,
        verified,
        activeJobs,
      }) => ({
        universityId,
        companyId,
        status,
        company: {
          id,
          name,
          industry: industry ?? "Other",
          verified,
          activeJobs,
        },
      }),
    );
  }

  async addPartnership(universityId: string, companyId: string) {
    const { rows } = await this.pool.query(
      'INSERT INTO university_company_partnerships (university_id, company_id) SELECT $1, $2 WHERE EXISTS (SELECT 1 FROM universities WHERE id = $1) AND EXISTS (SELECT 1 FROM companies WHERE id = $2) ON CONFLICT (university_id, company_id) DO UPDATE SET status = \'ACTIVE\' RETURNING university_id AS "universityId", company_id AS "companyId", status',
      [universityId, companyId],
    );
    if (!rows[0]) return undefined;
    const company = await this.getCompany(companyId);
    return { ...rows[0], company };
  }

  async removePartnership(universityId: string, companyId: string) {
    const result = await this.pool.query(
      "DELETE FROM university_company_partnerships WHERE university_id = $1 AND company_id = $2",
      [universityId, companyId],
    );
    return result.rowCount > 0;
  }

  async getStudent(id: string) {
    const { rows } = await this.pool.query(this.studentQuery("s.id = $1"), [
      id,
    ]);
    return rows[0] ? this.mapStudent(rows[0]) : undefined;
  }

  async getStudentByUserId(userId: string) {
    const { rows } = await this.pool.query(
      this.studentQuery("s.user_id = $1"),
      [userId],
    );
    return rows[0] ? this.mapStudent(rows[0]) : undefined;
  }

  async updateStudent(
    id: string,
    patch: Partial<
      Pick<
        StoredStudent,
        | "program"
        | "faculty"
        | "gpa"
        | "graduationYear"
        | "experienceMonths"
        | "preferredLocations"
        | "workModels"
        | "employmentTypes"
        | "profileCompletion"
      >
    >,
  ) {
    const { rows } = await this.pool.query(
      "UPDATE students SET program = COALESCE($2, program), faculty = COALESCE($3, faculty), gpa = COALESCE($4, gpa), graduation_year = COALESCE($5, graduation_year), experience_months = COALESCE($6, experience_months), preferred_locations = COALESCE($7::jsonb, preferred_locations), work_models = COALESCE($8::jsonb, work_models), employment_types = COALESCE($9::jsonb, employment_types), profile_completion = COALESCE($10, profile_completion), updated_at = NOW() WHERE id = $1 RETURNING id",
      [
        id,
        patch.program ?? null,
        patch.faculty ?? null,
        patch.gpa ?? null,
        patch.graduationYear ?? null,
        patch.experienceMonths ?? null,
        patch.preferredLocations
          ? JSON.stringify(patch.preferredLocations)
          : null,
        patch.workModels ? JSON.stringify(patch.workModels) : null,
        patch.employmentTypes ? JSON.stringify(patch.employmentTypes) : null,
        patch.profileCompletion ?? null,
      ],
    );
    return rows[0] ? this.getStudent(id) : undefined;
  }

  async createCv(
    studentId: string,
    input: { fileName: string; mimeType: string; content: string },
  ) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const cv = await client.query(
        'INSERT INTO cvs (student_id, original_file_url, file_name, mime_type) VALUES ($1, $2, $3, $4) RETURNING id, file_name AS "fileName", mime_type AS "mimeType", created_at AS "createdAt"',
        [studentId, input.content, input.fileName, input.mimeType],
      );
      await client.query(
        "INSERT INTO cv_versions (cv_id, label, parser_status) VALUES ($1, $2, 'PENDING')",
        [cv.rows[0].id, input.fileName],
      );
      await client.query("COMMIT");
      return { ...cv.rows[0], status: "PENDING" as const };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async getSkills(studentId: string) {
    const { rows } = await this.pool.query(
      'SELECT sk.id AS "skillId", sk.name, ss.proficiency AS level, ss.evidence FROM student_skills ss JOIN skills sk ON sk.id = ss.skill_id WHERE ss.student_id = $1 ORDER BY sk.name',
      [studentId],
    );
    return rows.map((row) => ({
      ...row,
      evidence: asArray<string>(row.evidence),
    }));
  }

  async getJob(id: string) {
    const job = await this.getStoredJob(id);
    return job ? toSummary(job) : undefined;
  }

  async getStoredJob(id: string) {
    const { rows } = await this.pool.query(this.jobQuery("j.id = $1"), [id]);
    return rows[0] ? this.mapJob(rows[0]) : undefined;
  }

  async listJobs(filters: {
    query?: string;
    type?: string;
    location?: string;
    workModel?: WorkModel;
    verified?: boolean;
  }) {
    const conditions = ["j.status = 'PUBLISHED'"];
    const params: unknown[] = [];
    const add = (condition: string, value: unknown) => {
      params.push(value);
      conditions.push(condition.replace("?", `$${params.length}`));
    };
    if (filters.query)
      add(
        "(LOWER(j.title || ' ' || c.name || ' ' || COALESCE(j.description, '')) LIKE LOWER('%' || ? || '%'))",
        filters.query,
      );
    if (filters.type) add("j.job_type = ?", filters.type);
    if (filters.location)
      add(
        "EXISTS (SELECT 1 FROM job_locations jl WHERE jl.job_id = j.id AND LOWER(jl.location) LIKE LOWER('%' || ? || '%'))",
        filters.location,
      );
    if (filters.workModel) add("j.work_model = ?", filters.workModel);
    if (filters.verified !== undefined) add("c.verified = ?", filters.verified);
    const { rows } = await this.pool.query(
      `${this.jobQuery(conditions.join(" AND "))} ORDER BY j.created_at DESC`,
      params,
    );
    return rows.map((row) => toSummary(this.mapJob(row)));
  }

  async createJob(
    input: Partial<StoredJob> &
      Pick<StoredJob, "companyId" | "title" | "type" | "workModel">,
  ) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const company = await client.query(
        "SELECT id, name, verified FROM companies WHERE id = $1",
        [input.companyId],
      );
      if (!company.rows[0]) return undefined;
      const job = await client.query(
        "INSERT INTO jobs (company_id, title, description, job_type, work_model, salary_min, salary_max, currency, deadline, status, required_education, graduation_years) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12::jsonb) RETURNING id",
        [
          input.companyId,
          input.title,
          input.description ?? "",
          input.type,
          input.workModel,
          input.salaryMin ?? null,
          input.salaryMax ?? null,
          input.currency ?? "USD",
          input.deadline ?? null,
          input.status ?? "DRAFT",
          JSON.stringify(input.requiredEducation ?? []),
          JSON.stringify(input.graduationYears ?? []),
        ],
      );
      const jobId = job.rows[0].id;
      await this.replaceJobSkills(
        client,
        jobId,
        input.requiredSkills ?? [],
        input.preferredSkills ?? [],
      );
      await client.query("COMMIT");
      return this.getJob(jobId);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async updateJob(id: string, patch: Partial<StoredJob>) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const result = await client.query(
        "UPDATE jobs SET title = COALESCE($2, title), description = COALESCE($3, description), job_type = COALESCE($4, job_type), work_model = COALESCE($5, work_model), salary_min = COALESCE($6, salary_min), salary_max = COALESCE($7, salary_max), currency = COALESCE($8, currency), deadline = COALESCE($9, deadline), status = COALESCE($10, status), required_education = COALESCE($11::jsonb, required_education), graduation_years = COALESCE($12::jsonb, graduation_years), updated_at = NOW() WHERE id = $1 RETURNING id",
        [
          id,
          patch.title ?? null,
          patch.description ?? null,
          patch.type ?? null,
          patch.workModel ?? null,
          patch.salaryMin ?? null,
          patch.salaryMax ?? null,
          patch.currency ?? null,
          patch.deadline ?? null,
          patch.status ?? null,
          patch.requiredEducation
            ? JSON.stringify(patch.requiredEducation)
            : null,
          patch.graduationYears ? JSON.stringify(patch.graduationYears) : null,
        ],
      );
      if (!result.rows[0]) {
        await client.query("ROLLBACK");
        return undefined;
      }
      if (patch.requiredSkills || patch.preferredSkills) {
        const current = await this.getStoredJob(id);
        await this.replaceJobSkills(
          client,
          id,
          patch.requiredSkills ?? current?.requiredSkills ?? [],
          patch.preferredSkills ?? current?.preferredSkills ?? [],
        );
      }
      await client.query("COMMIT");
      return this.getJob(id);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async deleteJob(id: string) {
    const result = await this.pool.query("DELETE FROM jobs WHERE id = $1", [
      id,
    ]);
    return result.rowCount > 0;
  }

  async apply(studentId: string, job: StoredJob, coverLetter?: string) {
    const { rows } = await this.pool.query(
      "INSERT INTO applications (student_id, job_id, status, cover_letter) VALUES ($1, $2, 'APPLIED', $3) ON CONFLICT (student_id, job_id) DO UPDATE SET updated_at = applications.updated_at RETURNING id, (xmax = 0) AS created",
      [studentId, job.id, coverLetter ?? null],
    );
    const application = await this.getApplication(rows[0].id);
    return { application, created: rows[0].created };
  }

  async listApplications(studentId: string) {
    const { rows } = await this.pool.query(
      this.applicationQuery("a.student_id = $1"),
      [studentId],
    );
    return rows.map(this.mapApplication);
  }

  async getApplication(id: string, studentId?: string) {
    const params: unknown[] = [id];
    const condition = studentId
      ? "a.id = $1 AND a.student_id = $2"
      : "a.id = $1";
    if (studentId) params.push(studentId);
    const { rows } = await this.pool.query(
      this.applicationQuery(condition),
      params,
    );
    return rows[0] ? this.mapApplication(rows[0]) : undefined;
  }

  async updateApplication(
    id: string,
    status: ApplicationStatus,
    studentId?: string,
    actorUserId?: string,
  ) {
    const current = await this.getApplication(id, studentId);
    if (!current) return undefined;
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        "UPDATE applications SET status = $2, updated_at = NOW() WHERE id = $1",
        [id, status],
      );
      await client.query(
        "INSERT INTO application_events (application_id, from_status, to_status, actor_user_id) VALUES ($1, $2, $3, $4)",
        [id, current.status, status, actorUserId ?? null],
      );
      await client.query("COMMIT");
      return this.getApplication(id, studentId);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async saveJob(studentId: string, jobId: string) {
    await this.pool.query(
      "INSERT INTO saved_jobs (student_id, job_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [studentId, jobId],
    );
    return this.getSavedJobs(studentId);
  }

  async unsaveJob(studentId: string, jobId: string) {
    await this.pool.query(
      "DELETE FROM saved_jobs WHERE student_id = $1 AND job_id = $2",
      [studentId, jobId],
    );
    return this.getSavedJobs(studentId);
  }

  async getSavedJobs(studentId: string) {
    const { rows } = await this.pool.query(
      "SELECT job_id FROM saved_jobs WHERE student_id = $1 ORDER BY created_at DESC",
      [studentId],
    );
    return rows.map((row) => row.job_id as string);
  }

  async recommendations(studentId: string) {
    const student = await this.getStudent(studentId);
    if (!student) return [];
    const jobs = await this.listAllPublishedJobs();
    return jobs
      .map((job) => calculateMatch(student, job))
      .sort((a, b) => b.score - a.score);
  }

  async skillGap(studentId: string, jobId: string) {
    const student = await this.getStudent(studentId);
    const job = await this.getStoredJob(jobId);
    if (!student || !job) return undefined;
    const match = calculateMatch(student, job);
    return {
      jobId,
      score: match.score,
      missingSkills: match.breakdown.missingSkills,
      strengths: match.breakdown.reasons,
      nextSteps: match.breakdown.missingSkills.map(
        (skill) =>
          `Build one small ${skill} project and add evidence to your profile.`,
      ),
    };
  }

  async listAudit(limit = 50) {
    const { rows } = await this.pool.query(
      'SELECT a.id, a.action, a.entity_type AS "entityType", a.entity_id AS "entityId", a.metadata, a.created_at AS "createdAt", u.display_name AS actor FROM audit_logs a LEFT JOIN users u ON u.id = a.actor_user_id ORDER BY a.created_at DESC LIMIT $1',
      [limit],
    );
    return rows;
  }

  async listModeration(status = "OPEN") {
    const params = status === "ALL" ? [] : [status];
    const where = status === "ALL" ? "" : "WHERE status = $1";
    const { rows } = await this.pool.query(
      `SELECT id, subject_type AS \"subjectType\", subject_id AS \"subjectId\", subject_title AS \"subjectTitle\", reason, risk, status, created_at AS \"createdAt\", resolved_at AS \"resolvedAt\" FROM moderation_cases ${where} ORDER BY created_at DESC`,
      params,
    );
    return rows;
  }

  async resolveModeration(
    id: string,
    status: "APPROVED" | "REJECTED" | "ESCALATED",
    actorUserId?: string,
  ) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const { rows } = await client.query(
        'UPDATE moderation_cases SET status = $2, resolved_at = NOW() WHERE id = $1 RETURNING id, subject_type AS "subjectType", subject_id AS "subjectId", subject_title AS "subjectTitle", reason, risk, status, created_at AS "createdAt", resolved_at AS "resolvedAt"',
        [id, status],
      );
      if (!rows[0]) {
        await client.query("ROLLBACK");
        return undefined;
      }
      await client.query(
        "INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, metadata) VALUES ($1, $2, 'MODERATION_CASE', $3, $4::jsonb)",
        [
          actorUserId ?? null,
          `MODERATION_${status}`,
          id,
          JSON.stringify({ status }),
        ],
      );
      await client.query("COMMIT");
      return rows[0];
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async listStudents(universityId: string) {
    const { rows } = await this.pool.query(
      this.studentQuery("s.university_id = $1"),
      [universityId],
    );
    return rows.map((row) => this.mapStudent(row));
  }

  async importStudents(
    universityId: string,
    students: Array<{
      email: string;
      displayName: string;
      program: string;
      graduationYear: number;
    }>,
  ) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      for (const student of students) {
        await client.query(
          "INSERT INTO student_verification_requests (university_id, email, display_name, program, graduation_year) VALUES ($1, LOWER($2), $3, $4, $5) ON CONFLICT (university_id, email) DO UPDATE SET display_name = EXCLUDED.display_name, program = EXCLUDED.program, graduation_year = EXCLUDED.graduation_year, status = 'PENDING', reviewed_by = NULL, reviewed_at = NULL",
          [
            universityId,
            student.email,
            student.displayName,
            student.program,
            student.graduationYear,
          ],
        );
      }
      await client.query("COMMIT");
      return {
        universityId,
        imported: students.length,
        status: "PENDING_ADMIN_VERIFICATION" as const,
      };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async listStudentVerificationRequests(
    status = "PENDING",
    universityId?: string,
  ) {
    const { rows } = await this.pool.query(
      'SELECT r.id, r.university_id AS "universityId", u.name AS "universityName", r.email, r.display_name AS "displayName", r.program, r.graduation_year AS "graduationYear", r.status, r.created_at AS "createdAt", r.reviewed_at AS "reviewedAt" FROM student_verification_requests r JOIN universities u ON u.id = r.university_id WHERE ($1 = \'ALL\' OR r.status = $1) AND ($2::uuid IS NULL OR r.university_id = $2) ORDER BY r.created_at DESC',
      [status, universityId ?? null],
    );
    return rows;
  }

  async resolveStudentVerification(
    requestId: string,
    status: "APPROVED" | "REJECTED",
    reviewedBy: string,
  ) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const request = await client.query(
        "SELECT id, university_id, email, display_name, program, graduation_year FROM student_verification_requests WHERE id = $1 AND status = 'PENDING'",
        [requestId],
      );
      if (!request.rows[0]) {
        await client.query("ROLLBACK");
        return undefined;
      }
      const item = request.rows[0];
      await client.query(
        "UPDATE student_verification_requests SET status = $2, reviewed_by = $3, reviewed_at = NOW() WHERE id = $1",
        [requestId, status, reviewedBy],
      );
      if (status === "APPROVED") {
        const role = await client.query(
          "SELECT id FROM roles WHERE name = 'STUDENT'",
        );
        const user = await client.query(
          "INSERT INTO users (email, display_name, role_id) VALUES ($1, $2, $3) ON CONFLICT (email) DO UPDATE SET display_name = EXCLUDED.display_name RETURNING id",
          [item.email, item.display_name, role.rows[0].id],
        );
        await client.query(
          "INSERT INTO students (user_id, university_id, program, graduation_year, verified_at) VALUES ($1, $2, $3, $4, NOW()) ON CONFLICT (user_id) DO UPDATE SET university_id = EXCLUDED.university_id, program = EXCLUDED.program, graduation_year = EXCLUDED.graduation_year, verified_at = NOW(), updated_at = NOW()",
          [
            user.rows[0].id,
            item.university_id,
            item.program,
            item.graduation_year,
          ],
        );
      }
      await client.query("COMMIT");
      return { ...item, status };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async verifyStudent(
    studentId: string,
    verified: boolean,
    universityId?: string,
  ) {
    const params: unknown[] = [studentId, verified ? new Date() : null];
    const condition = universityId
      ? "id = $1 AND university_id = $3"
      : "id = $1";
    if (universityId) params.push(universityId);
    const { rows } = await this.pool.query(
      `UPDATE students SET verified_at = $2, updated_at = NOW() WHERE ${condition} RETURNING id AS \"studentId\", university_id AS \"universityId\", verified_at AS \"verifiedAt\"`,
      params,
    );
    return rows[0]
      ? { ...rows[0], verified: Boolean(rows[0].verifiedAt) }
      : undefined;
  }

  async listEvents(universityId?: string) {
    const { rows } = await this.pool.query(
      'SELECT id, university_id AS "universityId", title, event_type AS "eventType", starts_at AS "startsAt", ends_at AS "endsAt", location, description, created_by AS "createdBy" FROM career_events WHERE ($1::uuid IS NULL OR university_id = $1) ORDER BY starts_at',
      [universityId ?? null],
    );
    return rows.map((row) => ({
      ...row,
      startsAt: iso(row.startsAt),
      endsAt: row.endsAt ? iso(row.endsAt) : undefined,
    }));
  }

  async getEvent(id: string) {
    const { rows } = await this.pool.query(
      'SELECT id, university_id AS "universityId", title, event_type AS "eventType", starts_at AS "startsAt", ends_at AS "endsAt", location, description, created_by AS "createdBy" FROM career_events WHERE id = $1',
      [id],
    );
    return rows[0]
      ? {
          ...rows[0],
          startsAt: iso(rows[0].startsAt),
          endsAt: rows[0].endsAt ? iso(rows[0].endsAt) : undefined,
        }
      : undefined;
  }

  async createEvent(input: Omit<StoredEvent, "id">) {
    const { rows } = await this.pool.query(
      'INSERT INTO career_events (university_id, title, event_type, starts_at, ends_at, location, description, created_by) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id, university_id AS "universityId", title, event_type AS "eventType", starts_at AS "startsAt", ends_at AS "endsAt", location, description, created_by AS "createdBy"',
      [
        input.universityId ?? null,
        input.title,
        input.eventType,
        input.startsAt,
        input.endsAt ?? null,
        input.location ?? null,
        input.description ?? null,
        input.createdBy ?? null,
      ],
    );
    return {
      ...rows[0],
      startsAt: iso(rows[0].startsAt),
      endsAt: rows[0].endsAt ? iso(rows[0].endsAt) : undefined,
    };
  }

  async updateEvent(id: string, patch: Partial<Omit<StoredEvent, "id">>) {
    const { rows } = await this.pool.query(
      'UPDATE career_events SET title = COALESCE($2, title), event_type = COALESCE($3, event_type), starts_at = COALESCE($4, starts_at), ends_at = COALESCE($5, ends_at), location = COALESCE($6, location), description = COALESCE($7, description) WHERE id = $1 RETURNING id, university_id AS "universityId", title, event_type AS "eventType", starts_at AS "startsAt", ends_at AS "endsAt", location, description, created_by AS "createdBy"',
      [
        id,
        patch.title ?? null,
        patch.eventType ?? null,
        patch.startsAt ?? null,
        patch.endsAt ?? null,
        patch.location ?? null,
        patch.description ?? null,
      ],
    );
    return rows[0]
      ? {
          ...rows[0],
          startsAt: iso(rows[0].startsAt),
          endsAt: rows[0].endsAt ? iso(rows[0].endsAt) : undefined,
        }
      : undefined;
  }

  async deleteEvent(id: string) {
    const result = await this.pool.query(
      "DELETE FROM career_events WHERE id = $1",
      [id],
    );
    return result.rowCount > 0;
  }

  async registerForEvent(eventId: string, userId: string) {
    const { rows } = await this.pool.query(
      'INSERT INTO event_registrations (event_id, user_id) SELECT $1, $2 WHERE EXISTS (SELECT 1 FROM career_events WHERE id = $1) ON CONFLICT (event_id, user_id) DO UPDATE SET status = \'REGISTERED\' RETURNING event_id AS "eventId", user_id AS "userId", status, created_at AS "registeredAt"',
      [eventId, userId],
    );
    return rows[0];
  }

  async listCompanyJobs(companyId: string) {
    const { rows } = await this.pool.query(
      this.jobQuery("j.company_id = $1") + " ORDER BY j.created_at DESC",
      [companyId],
    );
    return rows.map((row) => toSummary(this.mapJob(row)));
  }

  async listCompanyApplications(companyId: string) {
    const { rows } = await this.pool.query(
      this.applicationQuery("j.company_id = $1"),
      [companyId],
    );
    return rows.map(this.mapApplication);
  }

  async universityAnalytics(
    universityId: string,
  ): Promise<UniversityAnalytics> {
    const [
      { rows: studentRows },
      { rows: applicationRows },
      { rows: partnerRows },
      { rows: funnelRows },
      { rows: skillRows },
    ] = await Promise.all([
      this.pool.query(
        "SELECT COUNT(*)::int AS count FROM students WHERE university_id = $1 AND verified_at IS NOT NULL",
        [universityId],
      ),
      this.pool.query(
        "SELECT COUNT(*)::int AS count FROM applications a JOIN students s ON s.id = a.student_id WHERE s.university_id = $1 AND a.status NOT IN ('REJECTED', 'WITHDRAWN')",
        [universityId],
      ),
      this.pool.query(
        "SELECT COUNT(*)::int AS count FROM university_company_partnerships WHERE university_id = $1 AND status = 'ACTIVE'",
        [universityId],
      ),
      this.pool.query(
        "SELECT COUNT(*) FILTER (WHERE verified_at IS NOT NULL)::int AS verified, COUNT(*)::int AS active, (SELECT COUNT(*)::int FROM applications a JOIN students sx ON sx.id = a.student_id WHERE sx.university_id = $1 AND a.status IN ('INTERVIEW', 'OFFER', 'HIRED')) AS interviews, (SELECT COUNT(*)::int FROM applications a JOIN students sy ON sy.id = a.student_id WHERE sy.university_id = $1 AND a.status = 'HIRED') AS placed FROM students WHERE university_id = $1",
        [universityId],
      ),
      this.pool.query(
        "SELECT sk.name AS skill, COUNT(*)::int AS count FROM job_skills js JOIN skills sk ON sk.id = js.skill_id JOIN jobs j ON j.id = js.job_id JOIN university_company_partnerships p ON p.company_id = j.company_id AND p.university_id = $1 WHERE j.status = 'PUBLISHED' GROUP BY sk.name ORDER BY count DESC LIMIT 5",
        [universityId],
      ),
    ]);
    const funnel = funnelRows[0] ?? {
      verified: 0,
      active: 0,
      interviews: 0,
      placed: 0,
    };
    const totalSkill =
      skillRows.reduce((sum, row) => sum + Number(row.count), 0) || 1;
    return {
      verifiedStudents: Number(studentRows[0]?.count ?? 0),
      activeApplications: Number(applicationRows[0]?.count ?? 0),
      placementRate: Number(funnel.active)
        ? Math.round((Number(funnel.placed) / Number(funnel.active)) * 1000) /
          10
        : 0,
      employerPartners: Number(partnerRows[0]?.count ?? 0),
      funnel: [
        { label: "Verified", value: Number(funnel.verified) },
        { label: "Active", value: Number(funnel.active) },
        { label: "Interviews", value: Number(funnel.interviews) },
        { label: "Placed", value: Number(funnel.placed) },
      ],
      skillDemand: skillRows.map((row) => ({
        skill: row.skill,
        percentage: Math.round((Number(row.count) / totalSkill) * 100),
      })),
    };
  }

  async listCompanyVerifications(status = "PENDING") {
    try {
      const { rows } = await this.pool.query(
        'SELECT v.id, v.company_id AS "companyId", c.name, c.domain, c.verified, v.status, v.registration_document_url AS "registrationDocumentUrl", v.notes FROM company_verifications v JOIN companies c ON c.id = v.company_id WHERE (v.status = $1) ORDER BY v.id DESC',
        [status],
      );
      return rows;
    } catch (error) {
      console.error("Error listing company verifications:", error);
      throw error;
    }
  }

  async resolveCompanyVerification(
    companyId: string,
    status: "APPROVED" | "REJECTED",
    reviewedBy: string,
    notes?: string,
  ) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const verification = await client.query(
        "UPDATE company_verifications SET status = $2, reviewed_by = $3, reviewed_at = NOW(), notes = $4 WHERE company_id = $1 RETURNING id",
        [companyId, status, reviewedBy, notes ?? null],
      );
      if (!verification.rows[0]) {
        await client.query("ROLLBACK");
        return undefined;
      }
      await client.query("UPDATE companies SET verified = $2 WHERE id = $1", [
        companyId,
        status === "APPROVED",
      ]);
      await client.query("COMMIT");
      return this.getCompany(companyId);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async listUniversityVerifications(status = "PENDING") {
    const { rows } = await this.pool.query(
      'SELECT v.id, v.university_id AS "universityId", u.name, u.slug, u.domain, u.verified, v.status, v.registration_document_url AS "registrationDocumentUrl", v.notes FROM university_verifications v JOIN universities u ON u.id = v.university_id WHERE ($1 = \'ALL\' OR v.status = $1) ORDER BY v.id DESC',
      [status],
    );
    return rows;
  }

  async resolveUniversityVerification(
    universityId: string,
    status: "APPROVED" | "REJECTED",
    reviewedBy: string,
    notes?: string,
  ) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const verification = await client.query(
        "UPDATE university_verifications SET status = $2, reviewed_by = $3, reviewed_at = NOW(), notes = $4 WHERE university_id = $1 RETURNING id",
        [universityId, status, reviewedBy, notes ?? null],
      );
      if (!verification.rows[0]) {
        await client.query("ROLLBACK");
        return undefined;
      }
      await client.query(
        "UPDATE universities SET verified = $2 WHERE id = $1",
        [universityId, status === "APPROVED"],
      );
      await client.query("COMMIT");
      return this.getUniversity(universityId);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async companiesList() {
    const { rows } = await this.pool.query(
      "SELECT c.id, c.name, COALESCE(c.industry, 'Other') AS industry, c.verified, (SELECT COUNT(*)::int FROM jobs j WHERE j.company_id = c.id AND j.status = 'PUBLISHED') AS \"activeJobs\" FROM companies c ORDER BY c.name",
    );
    return rows;
  }

  async getCompany(id: string) {
    const { rows } = await this.pool.query(
      "SELECT c.id, c.name, COALESCE(c.industry, 'Other') AS industry, c.verified, (SELECT COUNT(*)::int FROM jobs j WHERE j.company_id = c.id AND j.status = 'PUBLISHED') AS \"activeJobs\" FROM companies c WHERE c.id = $1",
      [id],
    );
    return rows[0];
  }

  async createCompany(
    input: { name: string; industry?: string; domain?: string },
    ownerUserId?: string,
  ) {
    const slug = input.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const { rows } = await client.query(
        "INSERT INTO companies (name, slug, industry, domain) VALUES ($1, $2, $3, $4) RETURNING id, name, COALESCE(industry, 'Other') AS industry, verified, 0::int AS \"activeJobs\"",
        [
          input.name,
          `${slug}-${Date.now()}`,
          input.industry ?? null,
          input.domain ?? null,
        ],
      );
      if (ownerUserId)
        await client.query(
          "INSERT INTO company_users (company_id, user_id, title) VALUES ($1, $2, 'Recruiting') ON CONFLICT DO NOTHING",
          [rows[0].id, ownerUserId],
        );
      await client.query("COMMIT");
      return rows[0];
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async updateCompany(
    id: string,
    patch: Partial<
      Pick<StoredCompany, "name" | "industry" | "verified" | "activeJobs">
    >,
  ) {
    const { rows } = await this.pool.query(
      "UPDATE companies SET name = COALESCE($2, name), industry = COALESCE($3, industry), verified = COALESCE($4, verified) WHERE id = $1 RETURNING id",
      [id, patch.name ?? null, patch.industry ?? null, patch.verified ?? null],
    );
    return rows[0] ? this.getCompany(id) : undefined;
  }

  async deleteCompany(id: string) {
    const result = await this.pool.query(
      "DELETE FROM companies WHERE id = $1",
      [id],
    );
    return result.rowCount > 0;
  }

  async verifyCompany(id: string, verified: boolean) {
    const { rows } = await this.pool.query(
      "UPDATE companies SET verified = $2 WHERE id = $1 RETURNING id",
      [id, verified],
    );
    return rows[0] ? this.getCompany(id) : undefined;
  }

  async toDashboard(studentId: string) {
    const student = await this.getStudent(studentId);
    if (!student) return undefined;
    const [recommendations, applications, savedJobs, notifications] =
      await Promise.all([
        this.recommendations(studentId),
        this.listApplications(studentId),
        this.getSavedJobs(studentId),
        this.pool.query(
          "SELECT COUNT(*)::int AS count FROM notifications n JOIN users u ON u.id = n.user_id JOIN students s ON s.user_id = u.id WHERE s.id = $1 AND n.read_at IS NULL",
          [studentId],
        ),
      ]);
    return {
      student,
      recommendations,
      applications,
      savedJobs: savedJobs.length,
      notifications: Number(notifications.rows[0]?.count ?? 0),
    };
  }

  private async listAllPublishedJobs() {
    const { rows } = await this.pool.query(
      this.jobQuery("j.status = 'PUBLISHED'"),
    );
    return rows.map((row) => this.mapJob(row));
  }

  private async replaceJobSkills(
    client: { query: Pool["query"] },
    jobId: string,
    required: string[],
    preferred: string[],
  ) {
    await client.query("DELETE FROM job_skills WHERE job_id = $1", [jobId]);
    for (const [name, requirementType] of [
      ...required.map((skill) => [skill, "REQUIRED"]),
      ...preferred.map((skill) => [skill, "PREFERRED"]),
    ]) {
      await client.query(
        "INSERT INTO skills (name) VALUES ($1) ON CONFLICT (name) DO NOTHING",
        [name],
      );
      await client.query(
        "INSERT INTO job_skills (job_id, skill_id, requirement_type) SELECT $1, id, $3 FROM skills WHERE LOWER(name) = LOWER($2) ON CONFLICT DO NOTHING",
        [jobId, name, requirementType],
      );
    }
  }

  private studentQuery(condition: string) {
    return `SELECT s.id, s.user_id AS \"userId\", account.display_name AS \"displayName\", account.email, s.university_id AS \"universityId\", u.name AS \"universityName\", s.program, s.faculty, s.gpa, COALESCE(s.faculty, s.program) AS major, s.graduation_year AS \"graduationYear\", s.experience_months AS \"experienceMonths\", s.preferred_locations AS \"preferredLocations\", s.work_models AS \"workModels\", s.employment_types AS \"employmentTypes\", s.profile_completion AS \"profileCompletion\", EXISTS (SELECT 1 FROM cvs cv WHERE cv.student_id = s.id) AS \"hasCv\", (SELECT json_build_object('id', cv.id, 'fileName', cv.file_name, 'mimeType', cv.mime_type, 'createdAt', cv.created_at) FROM cvs cv WHERE cv.student_id = s.id ORDER BY cv.created_at DESC LIMIT 1) AS \"latestCv\", COALESCE(json_agg(json_build_object('skillId', sk.id, 'name', sk.name, 'level', ss.proficiency, 'evidence', ss.evidence)) FILTER (WHERE sk.id IS NOT NULL), '[]') AS skills FROM students s JOIN users account ON account.id = s.user_id JOIN universities u ON u.id = s.university_id LEFT JOIN student_skills ss ON ss.student_id = s.id LEFT JOIN skills sk ON sk.id = ss.skill_id WHERE ${condition} GROUP BY s.id, u.name, account.display_name, account.email`;
  }

  private jobQuery(condition: string) {
    return `SELECT j.id, j.company_id AS \"companyId\", c.name AS \"companyName\", j.title, j.description, j.job_type AS type, j.work_model AS \"workModel\", COALESCE((SELECT location FROM job_locations WHERE job_id = j.id LIMIT 1), 'Ho Chi Minh City') AS location, j.salary_min AS \"salaryMin\", j.salary_max AS \"salaryMax\", j.currency, COALESCE(j.graduation_years, '[]') AS \"graduationYears\", c.verified AS \"verifiedEmployer\", j.status, COALESCE((SELECT json_agg(sk.name) FROM job_skills js JOIN skills sk ON sk.id = js.skill_id WHERE js.job_id = j.id AND js.requirement_type = 'REQUIRED'), '[]') AS \"requiredSkills\", COALESCE((SELECT json_agg(sk.name) FROM job_skills js JOIN skills sk ON sk.id = js.skill_id WHERE js.job_id = j.id AND js.requirement_type = 'PREFERRED'), '[]') AS \"preferredSkills\", COALESCE(j.required_education, '[]') AS \"requiredEducation\", COALESCE(j.required_education->>0, '') AS major, j.deadline::text AS deadline, '[]'::jsonb AS \"projectEvidence\" FROM jobs j JOIN companies c ON c.id = j.company_id WHERE ${condition}`;
  }

  private applicationQuery(condition: string) {
    return `SELECT a.id, account.display_name AS \"studentName\", university.name AS \"universityName\", a.student_id AS \"studentId\", a.job_id AS \"jobId\", j.title AS \"jobTitle\", c.name AS \"companyName\", a.status, a.created_at AS \"appliedAt\", a.updated_at AS \"updatedAt\" FROM applications a JOIN students student ON student.id = a.student_id JOIN users account ON account.id = student.user_id JOIN universities university ON university.id = student.university_id JOIN jobs j ON j.id = a.job_id JOIN companies c ON c.id = j.company_id WHERE ${condition} ORDER BY a.updated_at DESC`;
  }

  private mapStudent(row: any): StoredStudent {
    return {
      ...row,
      skills: asArray<any>(row.skills).map((skill) => ({
        ...skill,
        evidence: asArray<string>(skill.evidence),
      })),
      preferredLocations: asArray<string>(row.preferredLocations),
      workModels: asArray<WorkModel>(row.workModels),
      employmentTypes: asArray<any>(row.employmentTypes),
    };
  }

  private mapJob(row: any): StoredJob {
    return {
      ...row,
      salaryMin: row.salaryMin === null ? undefined : Number(row.salaryMin),
      salaryMax: row.salaryMax === null ? undefined : Number(row.salaryMax),
      requiredSkills: asArray<string>(row.requiredSkills),
      preferredSkills: asArray<string>(row.preferredSkills),
      graduationYears: asArray<number>(row.graduationYears).map(Number),
      requiredEducation: asArray<string>(row.requiredEducation),
      projectEvidence: asArray<string>(row.projectEvidence),
      deadline: row.deadline ? String(row.deadline) : "",
    };
  }

  private mapApplication(row: any): StoredApplication {
    return {
      ...row,
      appliedAt: iso(row.appliedAt),
      updatedAt: iso(row.updatedAt),
    };
  }
}

function toSummary(job: StoredJob): JobSummary {
  const {
    description: _description,
    major: _major,
    projectEvidence: _projectEvidence,
    requiredEducation: _requiredEducation,
    ...summary
  } = job;
  return summary;
}
