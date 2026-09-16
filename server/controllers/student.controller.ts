import type { Request, Response } from "express";
import { AuthRequest } from "../services/auth.service";
import { StudentService } from "../services/platform.service";
import { notFound, ok, validationFailure, accepted } from "../views";
import { cvUploadSchema, studentPatchSchema } from "../utils";

export class StudentController {
  constructor(private readonly service: StudentService) {}

  private studentId(request: Request) {
    const user = (request as AuthRequest).authUser;
    return user ? this.service.getByUserId(user.id) : undefined;
  }

  dashboard = async (request: Request, response: Response) => {
    const student = await this.studentId(request);
    const dashboard = student ? await this.service.dashboard(student.id) : undefined;
    return dashboard ? ok(response, dashboard) : notFound(response, "Student profile not found", "STUDENT_NOT_FOUND");
  };

  me = async (request: Request, response: Response) => {
    const student = await this.studentId(request);
    return student ? ok(response, student) : notFound(response, "Student profile not found", "STUDENT_NOT_FOUND");
  };

  update = async (request: Request, response: Response) => {
    const student = await this.studentId(request);
    if (!student) return notFound(response, "Student profile not found", "STUDENT_NOT_FOUND");
    try { return ok(response, await this.service.update(student.id, studentPatchSchema.parse(request.body))); } catch (error) { return validationFailure(response, error); }
  };

  skills = async (request: Request, response: Response) => {
    const student = await this.studentId(request);
    return student ? ok(response, { data: await this.service.skills(student.id) }) : notFound(response, "Student profile not found", "STUDENT_NOT_FOUND");
  };

  cv = async (request: Request, response: Response) => {
    const student = await this.studentId(request);
    if (!student) return notFound(response, "Student profile not found", "STUDENT_NOT_FOUND");
    try { return accepted(response, { status: "QUEUED", cv: await this.service.createCv(student.id, cvUploadSchema.parse(request.body)), message: "CV upload and structured extraction have been queued." }); } catch (error) { return validationFailure(response, error); }
  };
}
