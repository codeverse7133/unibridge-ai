import type { Request, Response } from "express";
import { AuthService, REFRESH_COOKIE, bearerToken, clearAuthCookies, getCookie, setAuthCookies } from "../services/auth.service";
import { created, failure, noContent, ok, validationFailure } from "../views";
import { authLoginSchema, authRegisterSchema, organizationRegisterSchema } from "../utils";

export class AuthController {
  constructor(private readonly auth: AuthService) {}

  private context(request: Request) { return { ip: request.ip, userAgent: request.get("user-agent") }; }

  register = async (request: Request, response: Response) => {
    try {
      const session = await this.auth.register(authRegisterSchema.parse(request.body), this.context(request));
      setAuthCookies(response, session.accessToken, session.refreshToken);
      return created(response, { user: session.user });
    } catch (error) {
      return validationFailure(response, error);
    }
  };

  login = async (request: Request, response: Response) => {
    try {
      const input = authLoginSchema.parse(request.body);
      const session = await this.auth.login(input.email, input.password, this.context(request));
      setAuthCookies(response, session.accessToken, session.refreshToken);
      return ok(response, { user: session.user });
    } catch (error) {
      return failure(response, 401, error, "AUTH_FAILED");
    }
  };

  registerOrganization = async (request: Request, response: Response) => {
    try {
      const session = await this.auth.registerOrganization(organizationRegisterSchema.parse(request.body), this.context(request));
      setAuthCookies(response, session.accessToken, session.refreshToken);
      return created(response, { user: session.user, verificationRequired: true });
    } catch (error) {
      return validationFailure(response, error);
    }
  };

  refresh = async (request: Request, response: Response) => {
    const user = await this.auth.getUser(getCookie(request, REFRESH_COOKIE) ?? request.body?.refreshToken, "refresh");
    if (!user) return failure(response, 401, "Invalid refresh token", "AUTH_FAILED");
    await this.auth.revoke(getCookie(request, REFRESH_COOKIE) ?? request.body?.refreshToken, this.context(request));
    const session = await this.auth.issue(user, this.context(request), "REFRESHED");
    setAuthCookies(response, session.accessToken, session.refreshToken);
    return ok(response, { user: session.user });
  };

  me = (request: Request, response: Response) => ok(response, { user: (request as Request & { authUser?: unknown }).authUser });

  logout = async (request: Request, response: Response) => {
    await this.auth.revoke(bearerToken(request), this.context(request));
    await this.auth.revoke(getCookie(request, REFRESH_COOKIE) ?? request.body?.refreshToken, this.context(request));
    clearAuthCookies(response);
    return noContent(response);
  };
}
