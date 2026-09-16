import type { Request, Response } from "express";
import { AuthRequest, AuthService } from "../services/auth.service";
import { AdminService } from "../services/platform.service";
import { notFound, ok } from "../views";

export class AdminController {
  constructor(
    private readonly service: AdminService,
    private readonly auth: AuthService,
  ) {}

  private context(request: Request) {
    return { ip: request.ip, userAgent: request.get("user-agent") };
  }
  private action(request: Request) {
    const raw = String(request.params.action).toUpperCase();
    return raw === "APPROVE"
      ? "APPROVED"
      : raw === "REJECT"
        ? "REJECTED"
        : raw === "ESCALATE"
          ? "ESCALATED"
          : raw;
  }

  audit = async (request: Request, response: Response) =>
    ok(response, {
      data: await this.service.audit(Number(request.query.limit ?? 50)),
    });
  sessionLogs = async (request: Request, response: Response) =>
    ok(response, {
      data: await this.auth.listSessionLogs(Number(request.query.limit ?? 100)),
    });
  companyVerifications = async (request: Request, response: Response) =>
    ok(response, {
      data: await this.service.companyVerifications(
        String(request.query.status ?? "PENDING"),
      ),
    });
  universityVerifications = async (request: Request, response: Response) =>
    ok(response, {
      data: await this.service.universityVerifications(
        String(request.query.status ?? "PENDING"),
      ),
    });
  studentVerificationRequests = async (request: Request, response: Response) =>
    ok(response, {
      data: await this.service.studentVerificationRequests(
        String(request.query.status ?? "PENDING"),
      ),
    });
  resolveStudentVerification = async (request: Request, response: Response) => {
    const action = this.action(request);
    if (!["APPROVED", "REJECTED"].includes(action))
      return response
        .status(400)
        .json({
          error: "Invalid verification action",
          code: "VALIDATION_ERROR",
        });
    const actor = (request as AuthRequest).authUser;
    const result = await this.service.resolveStudentVerification(
      String(request.params.requestId),
      action as "APPROVED" | "REJECTED",
      actor?.id ?? "",
    );
    return result
      ? ok(response, result)
      : notFound(
          response,
          "Student verification request not found",
          "VERIFICATION_NOT_FOUND",
        );
  };
  resolveCompanyVerification = async (request: Request, response: Response) => {
    const action = this.action(request);
    if (!["APPROVED", "REJECTED"].includes(action))
      return response
        .status(400)
        .json({
          error: "Invalid verification action",
          code: "VALIDATION_ERROR",
        });
    const actor = (request as AuthRequest).authUser;
    const result = await this.service.resolveCompanyVerification(
      String(request.params.companyId),
      action as "APPROVED" | "REJECTED",
      actor?.id ?? "",
      String(request.body.notes ?? ""),
    );
    return result
      ? ok(response, result)
      : notFound(
          response,
          "Company verification not found",
          "VERIFICATION_NOT_FOUND",
        );
  };
  resolveUniversityVerification = async (
    request: Request,
    response: Response,
  ) => {
    const action = this.action(request);
    if (!["APPROVED", "REJECTED"].includes(action))
      return response
        .status(400)
        .json({
          error: "Invalid verification action",
          code: "VALIDATION_ERROR",
        });
    const actor = (request as AuthRequest).authUser;
    const result = await this.service.resolveUniversityVerification(
      String(request.params.universityId),
      action as "APPROVED" | "REJECTED",
      actor?.id ?? "",
      String(request.body.notes ?? ""),
    );
    return result
      ? ok(response, result)
      : notFound(
          response,
          "University verification not found",
          "VERIFICATION_NOT_FOUND",
        );
  };
  sessions = async (request: Request, response: Response) =>
    ok(response, {
      data: await this.auth.listActiveSessions(
        Number(request.query.limit ?? 100),
      ),
    });
  revokeSession = async (request: Request, response: Response) => {
    const result = await this.auth.revokeSession(
      String(request.params.sessionId),
      this.context(request),
    );
    return result
      ? ok(response, result)
      : notFound(response, "Session not found", "SESSION_NOT_FOUND");
  };
  moderation = async (request: Request, response: Response) =>
    ok(response, {
      data: await this.service.moderation(
        String(request.query.status ?? "OPEN"),
      ),
    });
  jobs = async (request: Request, response: Response) =>
    ok(response, {
      data: (
        await this.service.moderation(String(request.query.status ?? "OPEN"))
      ).filter((item) => item.subjectType === "JOB"),
    });
  companies = async (request: Request, response: Response) =>
    ok(response, {
      data: (
        await this.service.moderation(String(request.query.status ?? "OPEN"))
      ).filter((item) => item.subjectType === "COMPANY"),
    });

  resolve = async (request: Request, response: Response) => {
    const action = this.action(request);
    if (!["APPROVED", "REJECTED", "ESCALATED"].includes(action))
      return response
        .status(400)
        .json({ error: "Invalid moderation action", code: "VALIDATION_ERROR" });
    const actor = (request as AuthRequest).authUser;
    const result = await this.service.resolve(
      String(request.params.id),
      action as "APPROVED" | "REJECTED" | "ESCALATED",
      actor?.id,
    );
    return result
      ? ok(response, result)
      : notFound(response, "Moderation case not found", "CASE_NOT_FOUND");
  };
}
