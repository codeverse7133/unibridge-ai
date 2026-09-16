import type { Request, Response } from "express";
import { AuthRequest } from "../services/auth.service";
import { UniversityService } from "../services/platform.service";
import { created, noContent, notFound, ok, validationFailure } from "../views";
import { eventPatchSchema, eventSchema, rosterImportSchema } from "../utils";
import { z } from "zod";

const universitySchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  domain: z.string().optional(),
});

export class UniversityController {
  constructor(private readonly service: UniversityService) {}

  list = async (_request: Request, response: Response) =>
    ok(response, { data: await this.service.list() });
  get = async (request: Request, response: Response) => {
    const university = await this.service.get(String(request.params.id));
    return university
      ? ok(response, university)
      : notFound(response, "University not found", "UNIVERSITY_NOT_FOUND");
  };
  create = async (request: Request, response: Response) => {
    try {
      return created(
        response,
        await this.service.create(universitySchema.parse(request.body)),
      );
    } catch (error) {
      return validationFailure(response, error);
    }
  };
  update = async (request: Request, response: Response) => {
    const id = String(request.params.id);
    if (!this.owns(request, id))
      return response
        .status(403)
        .json({ error: "University access denied", code: "FORBIDDEN" });
    try {
      const university = await this.service.update(
        id,
        universitySchema.partial().parse(request.body),
      );
      return university
        ? ok(response, university)
        : notFound(response, "University not found", "UNIVERSITY_NOT_FOUND");
    } catch (error) {
      return validationFailure(response, error);
    }
  };
  remove = async (request: Request, response: Response) =>
    (await this.service.remove(String(request.params.id)))
      ? noContent(response)
      : notFound(response, "University not found", "UNIVERSITY_NOT_FOUND");

  private user(request: Request) {
    return (request as AuthRequest).authUser;
  }
  private owns(request: Request, requestedId: string) {
    const user = this.user(request);
    return (
      user?.role === "ADMIN" ||
      (user?.role === "UNIVERSITY" && user.universityId === requestedId)
    );
  }

  analytics = async (request: Request, response: Response) => {
    const id = String(request.params.id);
    if (!this.owns(request, id))
      return response
        .status(403)
        .json({ error: "University access denied", code: "FORBIDDEN" });
    return ok(response, await this.service.analytics(id));
  };

  partners = async (request: Request, response: Response) => {
    const id = String(request.params.id);
    if (!this.owns(request, id))
      return response
        .status(403)
        .json({ error: "University access denied", code: "FORBIDDEN" });
    return ok(response, { data: await this.service.partners(id) });
  };

  addPartner = async (request: Request, response: Response) => {
    const id = String(request.params.id);
    if (!this.owns(request, id))
      return response
        .status(403)
        .json({ error: "University access denied", code: "FORBIDDEN" });
    const partnership = await this.service.addPartner(
      id,
      String(request.body.companyId),
    );
    return partnership
      ? created(response, partnership)
      : notFound(
          response,
          "Company or university not found",
          "PARTNERSHIP_TARGET_NOT_FOUND",
        );
  };

  removePartner = async (request: Request, response: Response) => {
    const id = String(request.params.id);
    if (!this.owns(request, id))
      return response
        .status(403)
        .json({ error: "University access denied", code: "FORBIDDEN" });
    return (await this.service.removePartner(
      id,
      String(request.params.companyId),
    ))
      ? noContent(response)
      : notFound(response, "Partnership not found", "PARTNERSHIP_NOT_FOUND");
  };

  verificationRequests = async (request: Request, response: Response) => {
    const id = String(request.params.id);
    if (!this.owns(request, id))
      return response
        .status(403)
        .json({ error: "University access denied", code: "FORBIDDEN" });
    return ok(response, {
      data: await this.service.verificationRequests("PENDING", id),
    });
  };

  students = async (request: Request, response: Response) => {
    const id = String(request.params.id);
    if (!this.owns(request, id))
      return response
        .status(403)
        .json({ error: "University access denied", code: "FORBIDDEN" });
    return ok(response, { data: await this.service.students(id) });
  };

  verifyStudent = async (request: Request, response: Response) => {
    const id = String(request.params.id);
    if (!this.owns(request, id))
      return response
        .status(403)
        .json({ error: "University access denied", code: "FORBIDDEN" });
    const result = await this.service.verifyStudent(
      String(request.body.studentId),
      Boolean(request.body.verified ?? true),
      id,
    );
    return result
      ? ok(response, result)
      : notFound(response, "Student not found", "STUDENT_NOT_FOUND");
  };

  importStudents = async (request: Request, response: Response) => {
    const id = String(request.params.id);
    if (!this.owns(request, id))
      return response
        .status(403)
        .json({ error: "University access denied", code: "FORBIDDEN" });
    try {
      return created(
        response,
        await this.service.importStudents(
          id,
          rosterImportSchema.parse(request.body).students,
        ),
      );
    } catch (error) {
      return validationFailure(response, error);
    }
  };

  listEvents = async (request: Request, response: Response) => {
    const requestedId = String(
      request.params.id ?? request.query.universityId ?? "",
    );
    const user = this.user(request);
    if (
      user?.role === "UNIVERSITY" &&
      requestedId &&
      user.universityId !== requestedId
    )
      return response
        .status(403)
        .json({ error: "University access denied", code: "FORBIDDEN" });
    return ok(response, {
      data: await this.service.listEvents(requestedId || user?.universityId),
    });
  };

  getEvent = async (request: Request, response: Response) => {
    const event = await this.service.getEvent(String(request.params.eventId));
    return event
      ? ok(response, event)
      : notFound(response, "Event not found", "EVENT_NOT_FOUND");
  };

  createEvent = async (request: Request, response: Response) => {
    try {
      const input = eventSchema.parse(request.body);
      const user = this.user(request);
      const requestedUniversityId = request.params.id
        ? String(request.params.id)
        : user?.universityId;
      if (!requestedUniversityId || !this.owns(request, requestedUniversityId))
        return response
          .status(403)
          .json({ error: "University access denied", code: "FORBIDDEN" });
      return created(
        response,
        await this.service.createEvent({
          ...input,
          universityId: requestedUniversityId,
          createdBy: user?.id,
        }),
      );
    } catch (error) {
      return validationFailure(response, error);
    }
  };

  updateEvent = async (request: Request, response: Response) => {
    try {
      const current = await this.service.getEvent(
        String(request.params.eventId),
      );
      const user = this.user(request);
      if (!current)
        return notFound(response, "Event not found", "EVENT_NOT_FOUND");
      if (
        user?.role !== "ADMIN" &&
        (user?.role !== "UNIVERSITY" ||
          current.universityId !== user.universityId)
      )
        return response
          .status(403)
          .json({ error: "Event access denied", code: "FORBIDDEN" });
      const event = await this.service.updateEvent(
        String(request.params.eventId),
        eventPatchSchema.parse(request.body),
      );
      return event
        ? ok(response, event)
        : notFound(response, "Event not found", "EVENT_NOT_FOUND");
    } catch (error) {
      return validationFailure(response, error);
    }
  };

  deleteEvent = async (request: Request, response: Response) => {
    const current = await this.service.getEvent(String(request.params.eventId));
    const user = this.user(request);
    if (!current)
      return notFound(response, "Event not found", "EVENT_NOT_FOUND");
    if (
      user?.role !== "ADMIN" &&
      (user?.role !== "UNIVERSITY" ||
        current.universityId !== user.universityId)
    )
      return response
        .status(403)
        .json({ error: "Event access denied", code: "FORBIDDEN" });
    return (await this.service.removeEvent(String(request.params.eventId)))
      ? noContent(response)
      : notFound(response, "Event not found", "EVENT_NOT_FOUND");
  };

  registerForEvent = async (request: Request, response: Response) => {
    const user = this.user(request);
    const registration = user
      ? await this.service.registerForEvent(
          String(request.params.eventId),
          user.id,
        )
      : undefined;
    return registration
      ? created(response, registration)
      : notFound(response, "Event not found", "EVENT_NOT_FOUND");
  };
}
