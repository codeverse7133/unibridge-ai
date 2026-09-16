import type { Request, Response } from 'express';
import { AuthService, REFRESH_COOKIE, bearerToken, clearAuthCookies, getCookie, setAuthCookies } from '../services/auth.service';
import { created, failure, noContent, ok, validationFailure } from '../views';
import { authLoginSchema, authRegisterSchema } from '../utils';

export class AuthController {
    constructor(private readonly auth: AuthService) {}

    register = async (request: Request, response: Response) => {
        try {
            const session = await this.auth.register(authRegisterSchema.parse(request.body));
            setAuthCookies(response, session.accessToken, session.refreshToken);
            return created(response, { user: session.user });
        } catch (error) {
            return validationFailure(response, error);
        }
    };

    login = async (request: Request, response: Response) => {
        try {
            const input = authLoginSchema.parse(request.body);
            const session = await this.auth.login(input.email, input.password);
            setAuthCookies(response, session.accessToken, session.refreshToken);
            return ok(response, { user: session.user });
        } catch (error) {
            return failure(response, 401, error, 'AUTH_FAILED');
        }
    };

    refresh = async (request: Request, response: Response) => {
        const user = await this.auth.getUser(getCookie(request, REFRESH_COOKIE) ?? request.body?.refreshToken, 'refresh');
        if (!user) return failure(response, 401, 'Invalid refresh token', 'AUTH_FAILED');
        await this.auth.revoke(getCookie(request, REFRESH_COOKIE) ?? request.body?.refreshToken);
        const session = await this.auth.issue(user);
        setAuthCookies(response, session.accessToken, session.refreshToken);
        return ok(response, { user: session.user });
    };

    me = (request: Request, response: Response) => ok(response, { user: (request as Request & { authUser?: unknown }).authUser });

    logout = async (request: Request, response: Response) => {
        await this.auth.revoke(bearerToken(request));
        await this.auth.revoke(getCookie(request, REFRESH_COOKIE) ?? request.body?.refreshToken);
        clearAuthCookies(response);
        return noContent(response);
    };
}
