import type { Request, Response } from "express";
import { AuthRequest } from "../services/auth.service";
import { CompanyService } from "../services/platform.service";
import { created, noContent, notFound, ok, validationFailure } from "../views";
import { z } from "zod";

const companySchema = z.object({
  name: z.string().min(2),
  industry: z.string().optional(),
  domain: z.string().optional(),
});

export class CompanyController {
  constructor(private readonly service: CompanyService) {}

  list = async (_request: Request, response: Response) =>
    ok(response, { data: await this.service.list() });
  get = async (request: Request, response: Response) => {
    const company = await this.service.get(String(request.params.id));
    return company
      ? ok(response, company)
      : notFound(response, "Company not found", "COMPANY_NOT_FOUND");
  };
  create = async (request: Request, response: Response) => {
    try {
      const user = (request as AuthRequest).authUser;
      return created(
        response,
        await this.service.create(
          companySchema.parse(request.body),
          user?.role === "EMPLOYER" ? user.id : undefined,
        ),
      );
    } catch (error) {
      return validationFailure(response, error);
    }
  };

  private canManage(request: Request, companyId: string) {
    const user = (request as AuthRequest).authUser;
    return (
      user?.role === "ADMIN" ||
      (user?.role === "EMPLOYER" && user.companyId === companyId)
    );
  }

  update = async (request: Request, response: Response) => {
    const id = String(request.params.id);
    if (!this.canManage(request, id))
      return response
        .status(403)
        .json({ error: "Company access denied", code: "FORBIDDEN" });
    try {
      const company = await this.service.update(
        id,
        companySchema.partial().parse(request.body),
      );
      return company
        ? ok(response, company)
        : notFound(response, "Company not found", "COMPANY_NOT_FOUND");
    } catch (error) {
      return validationFailure(response, error);
    }
  };

  remove = async (request: Request, response: Response) =>
    (await this.service.remove(String(request.params.id)))
      ? noContent(response)
      : notFound(response, "Company not found", "COMPANY_NOT_FOUND");

  verify = async (request: Request, response: Response) => {
    const companyId = String(request.params.id);
    if (!this.canManage(request, companyId))
      return response
        .status(403)
        .json({ error: "Company access denied", code: "FORBIDDEN" });
    const company = await this.service.verify(
      companyId,
      Boolean(request.body.verified),
    );
    return company
      ? ok(response, company)
      : notFound(response, "Company not found", "COMPANY_NOT_FOUND");
  };
}
