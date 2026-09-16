import type { Express, Request } from "express";
import { AuthService } from "../services/auth.service";
import {
  ApplicationService,
  AdminService,
  CompanyService,
  JobService,
  StudentService,
  UniversityService,
} from "../services/platform.service";
import { DataStore } from "../repositories/store";
import { requireAuth, requireRole } from "../middleware/auth.middleware";
import { asyncHandler } from "../middleware/request.middleware";
import { AuthController } from "../controllers/auth.controller";
import { StudentController } from "../controllers/student.controller";
import { UniversityController } from "../controllers/university.controller";
import { CompanyController } from "../controllers/company.controller";
import { JobController } from "../controllers/job.controller";
import { ApplicationController } from "../controllers/application.controller";
import { AdminController } from "../controllers/admin.controller";
import { AiController } from "../controllers/ai.controller";
import { AuthRequest } from "../services/auth.service";

export function registerRoutes(
  app: Express,
  store: DataStore,
  auth: AuthService,
) {
  const studentService = new StudentService(store);
  const universityService = new UniversityService(store);
  const companyService = new CompanyService(store);
  const jobService = new JobService(store);
  const applicationService = new ApplicationService(store);
  const adminService = new AdminService(store);
  const authController = new AuthController(auth);
  const studentController = new StudentController(studentService);
  const universityController = new UniversityController(universityService);
  const companyController = new CompanyController(companyService);
  const jobController = new JobController(jobService);
  const applicationController = new ApplicationController(
    applicationService,
    studentService,
    jobService,
  );
  const adminController = new AdminController(adminService, auth);
  const aiController = new AiController(studentService, jobService);

  app.post("/api/v1/auth/register", asyncHandler(authController.register));
  app.post(
    "/api/v1/auth/register/organization",
    asyncHandler(authController.registerOrganization),
  );
  app.post("/api/v1/auth/login", asyncHandler(authController.login));
  app.post("/api/v1/auth/refresh", asyncHandler(authController.refresh));
  app.get(
    "/api/v1/auth/me",
    requireAuth(auth),
    asyncHandler(authController.me),
  );
  app.post(
    "/api/v1/auth/logout",
    requireAuth(auth),
    asyncHandler(authController.logout),
  );

  app.get(
    "/api/v1/dashboard",
    requireRole(auth, "STUDENT"),
    asyncHandler(studentController.dashboard),
  );
  app.get(
    "/api/v1/students/me",
    requireRole(auth, "STUDENT"),
    asyncHandler(studentController.me),
  );
  app.patch(
    "/api/v1/students/me",
    requireRole(auth, "STUDENT"),
    asyncHandler(studentController.update),
  );
  app.get(
    "/api/v1/students/me/skills",
    requireRole(auth, "STUDENT"),
    asyncHandler(studentController.skills),
  );
  app.patch(
    "/api/v1/students/me/preferences",
    requireRole(auth, "STUDENT"),
    asyncHandler(studentController.update),
  );
  app.post(
    "/api/v1/students/me/cv",
    requireRole(auth, "STUDENT"),
    asyncHandler(studentController.cv),
  );

  app.get(
    "/api/v1/universities",
    requireRole(auth, "UNIVERSITY", "ADMIN"),
    asyncHandler(universityController.list),
  );
  app.post(
    "/api/v1/universities",
    requireRole(auth, "ADMIN"),
    asyncHandler(universityController.create),
  );
  app.get(
    "/api/v1/universities/:id",
    requireAuth(auth),
    asyncHandler(universityController.get),
  );
  app.patch(
    "/api/v1/universities/:id",
    requireRole(auth, "UNIVERSITY", "ADMIN"),
    asyncHandler(universityController.update),
  );
  app.delete(
    "/api/v1/universities/:id",
    requireRole(auth, "ADMIN"),
    asyncHandler(universityController.remove),
  );
  app.get(
    "/api/v1/universities/:id/analytics",
    requireRole(auth, "UNIVERSITY", "ADMIN"),
    asyncHandler(universityController.analytics),
  );
  app.get(
    "/api/v1/universities/:id/students",
    requireRole(auth, "UNIVERSITY", "ADMIN"),
    asyncHandler(universityController.students),
  );
  app.get(
    "/api/v1/universities/:id/verification-requests",
    requireRole(auth, "UNIVERSITY", "ADMIN"),
    asyncHandler(universityController.verificationRequests),
  );
  app.get(
    "/api/v1/universities/:id/companies",
    requireRole(auth, "UNIVERSITY", "ADMIN"),
    asyncHandler(universityController.partners),
  );
  app.post(
    "/api/v1/universities/:id/companies",
    requireRole(auth, "UNIVERSITY", "ADMIN"),
    asyncHandler(universityController.addPartner),
  );
  app.delete(
    "/api/v1/universities/:id/companies/:companyId",
    requireRole(auth, "UNIVERSITY", "ADMIN"),
    asyncHandler(universityController.removePartner),
  );
  app.post(
    "/api/v1/universities/:id/verify-student",
    requireRole(auth, "UNIVERSITY", "ADMIN"),
    asyncHandler(universityController.verifyStudent),
  );
  app.post(
    "/api/v1/universities/:id/students/import",
    requireRole(auth, "UNIVERSITY", "ADMIN"),
    asyncHandler(universityController.importStudents),
  );
  app.get(
    "/api/v1/universities/:id/events",
    requireRole(auth, "UNIVERSITY", "ADMIN"),
    asyncHandler(universityController.listEvents),
  );
  app.post(
    "/api/v1/universities/:id/events",
    requireRole(auth, "UNIVERSITY", "ADMIN"),
    asyncHandler(universityController.createEvent),
  );

  app.get(
    "/api/v1/companies",
    requireRole(auth, "UNIVERSITY", "EMPLOYER", "ADMIN"),
    asyncHandler(companyController.list),
  );
  app.post(
    "/api/v1/companies",
    requireRole(auth, "EMPLOYER", "ADMIN"),
    asyncHandler(companyController.create),
  );
  app.get(
    "/api/v1/companies/:id",
    requireAuth(auth),
    asyncHandler(companyController.get),
  );
  app.patch(
    "/api/v1/companies/:id",
    requireRole(auth, "EMPLOYER", "ADMIN"),
    asyncHandler(companyController.update),
  );
  app.delete(
    "/api/v1/companies/:id",
    requireRole(auth, "ADMIN"),
    asyncHandler(companyController.remove),
  );
  app.post(
    "/api/v1/companies/:id/verify",
    requireRole(auth, "EMPLOYER", "ADMIN"),
    asyncHandler(companyController.verify),
  );

  app.get("/api/v1/jobs", asyncHandler(jobController.list));
  app.post(
    "/api/v1/jobs",
    requireRole(auth, "EMPLOYER", "ADMIN"),
    asyncHandler(jobController.create),
  );
  app.get("/api/v1/jobs/:id", asyncHandler(jobController.get));
  app.patch(
    "/api/v1/jobs/:id",
    requireRole(auth, "EMPLOYER", "ADMIN"),
    asyncHandler(jobController.update),
  );
  app.delete(
    "/api/v1/jobs/:id",
    requireRole(auth, "EMPLOYER", "ADMIN"),
    asyncHandler(jobController.remove),
  );
  app.get(
    "/api/v1/companies/:companyId/jobs",
    requireRole(auth, "EMPLOYER", "UNIVERSITY", "ADMIN"),
    asyncHandler(jobController.companyJobs),
  );

  app.post(
    "/api/v1/jobs/:jobId/apply",
    requireRole(auth, "STUDENT"),
    asyncHandler(applicationController.apply),
  );
  app.get(
    "/api/v1/applications",
    requireRole(auth, "STUDENT"),
    asyncHandler(applicationController.listMine),
  );
  app.get(
    "/api/v1/companies/:companyId/applications",
    requireRole(auth, "EMPLOYER", "ADMIN"),
    asyncHandler(applicationController.companyApplications),
  );
  app.get(
    "/api/v1/applications/:id",
    requireAuth(auth),
    asyncHandler(applicationController.get),
  );
  app.patch(
    "/api/v1/applications/:id/status",
    requireRole(auth, "STUDENT", "EMPLOYER", "ADMIN"),
    asyncHandler(applicationController.updateStatus),
  );
  app.post(
    "/api/v1/jobs/:jobId/save",
    requireRole(auth, "STUDENT"),
    asyncHandler(async (request, response) => {
      const user = (request as AuthRequest).authUser;
      const student = user
        ? await studentService.getByUserId(user.id)
        : undefined;
      const job = await jobService.getStored(String(request.params.jobId));
      if (!student || !job)
        return response
          .status(404)
          .json({ error: "Job not found", code: "JOB_NOT_FOUND" });
      return response.json({
        savedJobIds: await jobService.save(student.id, job.id),
      });
    }),
  );
  app.delete(
    "/api/v1/jobs/:jobId/save",
    requireRole(auth, "STUDENT"),
    asyncHandler(async (request, response) => {
      const user = (request as AuthRequest).authUser;
      const student = user
        ? await studentService.getByUserId(user.id)
        : undefined;
      if (!student)
        return response
          .status(404)
          .json({
            error: "Student profile not found",
            code: "STUDENT_NOT_FOUND",
          });
      return response.json({
        savedJobIds: await jobService.unsave(
          student.id,
          String(request.params.jobId),
        ),
      });
    }),
  );

  app.post(
    "/api/v1/ai/cv/analyze",
    requireAuth(auth),
    asyncHandler(aiController.cv),
  );
  app.post(
    "/api/v1/ai/job/analyze",
    requireRole(auth, "EMPLOYER", "ADMIN"),
    asyncHandler(aiController.job),
  );
  app.get(
    "/api/v1/ai/recommendations",
    requireRole(auth, "STUDENT"),
    asyncHandler(aiController.recommendations),
  );
  app.post(
    "/api/v1/ai/skill-gap",
    requireRole(auth, "STUDENT"),
    asyncHandler(aiController.skillGap),
  );
  app.post(
    "/api/v1/ai/interview/prepare",
    requireAuth(auth),
    asyncHandler(aiController.interview),
  );
  app.post(
    "/api/v1/ai/chat",
    requireRole(auth, "STUDENT", "UNIVERSITY", "EMPLOYER", "ADMIN"),
    asyncHandler(aiController.chat),
  );

  app.get(
    "/api/v1/events",
    requireAuth(auth),
    asyncHandler(universityController.listEvents),
  );
  app.post(
    "/api/v1/events",
    requireRole(auth, "UNIVERSITY", "ADMIN"),
    asyncHandler(universityController.createEvent),
  );
  app.get(
    "/api/v1/events/:eventId",
    requireAuth(auth),
    asyncHandler(universityController.getEvent),
  );
  app.patch(
    "/api/v1/events/:eventId",
    requireRole(auth, "UNIVERSITY", "ADMIN"),
    asyncHandler(universityController.updateEvent),
  );
  app.delete(
    "/api/v1/events/:eventId",
    requireRole(auth, "UNIVERSITY", "ADMIN"),
    asyncHandler(universityController.deleteEvent),
  );
  app.post(
    "/api/v1/events/:eventId/register",
    requireRole(auth, "STUDENT", "UNIVERSITY", "EMPLOYER"),
    asyncHandler(universityController.registerForEvent),
  );

  app.get(
    "/api/v1/admin/audit",
    requireRole(auth, "ADMIN"),
    asyncHandler(adminController.audit),
  );
  app.get(
    "/api/v1/admin/sessions/logs",
    requireRole(auth, "ADMIN"),
    asyncHandler(adminController.sessionLogs),
  );
  app.get(
    "/api/v1/admin/verifications/companies",
    requireRole(auth, "ADMIN"),
    asyncHandler(adminController.companyVerifications),
  );
  app.post(
    "/api/v1/admin/verifications/companies/:companyId/:action",
    requireRole(auth, "ADMIN"),
    asyncHandler(adminController.resolveCompanyVerification),
  );
  app.get(
    "/api/v1/admin/verifications/universities",
    requireRole(auth, "ADMIN"),
    asyncHandler(adminController.universityVerifications),
  );
  app.get(
    "/api/v1/admin/verifications/students",
    requireRole(auth, "ADMIN"),
    asyncHandler(adminController.studentVerificationRequests),
  );
  app.post(
    "/api/v1/admin/verifications/students/:requestId/:action",
    requireRole(auth, "ADMIN"),
    asyncHandler(adminController.resolveStudentVerification),
  );
  app.post(
    "/api/v1/admin/verifications/universities/:universityId/:action",
    requireRole(auth, "ADMIN"),
    asyncHandler(adminController.resolveUniversityVerification),
  );
  app.get(
    "/api/v1/admin/sessions",
    requireRole(auth, "ADMIN"),
    asyncHandler(adminController.sessions),
  );
  app.post(
    "/api/v1/admin/sessions/:sessionId/revoke",
    requireRole(auth, "ADMIN"),
    asyncHandler(adminController.revokeSession),
  );
  app.get(
    "/api/v1/admin/moderation",
    requireRole(auth, "ADMIN"),
    asyncHandler(adminController.moderation),
  );
  app.get(
    "/api/v1/admin/moderation/jobs",
    requireRole(auth, "ADMIN"),
    asyncHandler(adminController.jobs),
  );
  app.get(
    "/api/v1/admin/moderation/companies",
    requireRole(auth, "ADMIN"),
    asyncHandler(adminController.companies),
  );
  app.post(
    "/api/v1/admin/moderation/:id/:action",
    requireRole(auth, "ADMIN"),
    asyncHandler(adminController.resolve),
  );
}
