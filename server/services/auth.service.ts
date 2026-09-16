import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { Pool } from 'pg';
import type { Request, RequestHandler, Response } from 'express';
import type { UserRole, UserSummary } from '@shared/api';

export interface AuthUser extends UserSummary {
    universityId?: string;
    companyId?: string;
}

export interface AuthRequest extends Request {
    authUser?: AuthUser;
}

export const SESSION_COOKIE = 'unibridge_session';
export const REFRESH_COOKIE = 'unibridge_refresh';

type TokenPayload = AuthUser & { exp: number; typ: 'access' | 'refresh'; sid: string };

export function hashPassword(password: string, salt = randomBytes(16).toString('hex')) {
    return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}

function verifyPassword(password: string, storedHash: string) {
    const [salt, key] = storedHash.split(':');
    if (!salt || !key) return false;
    const expected = Buffer.from(key, 'hex');
    const actual = scryptSync(password, salt, 64);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
}

const tokenHash = (token: string) => createHash('sha256').update(token).digest('hex');

export class AuthService {
    private readonly secret = process.env.AUTH_SECRET ?? 'unibridge-development-secret';

    constructor(private readonly pool: Pool) {}

    async register(input: { email: string; password: string; displayName: string; role?: UserRole }) {
        const email = input.email.toLowerCase();
        const role: UserRole = 'STUDENT';
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const roleResult = await client.query('SELECT id FROM roles WHERE name = $1', [role]);
            if (!roleResult.rows[0]) throw new Error('Invalid account role');
            const result = await client.query(
                'INSERT INTO users (email, password_hash, display_name, role_id) VALUES ($1, $2, $3, $4) RETURNING id',
                [email, hashPassword(input.password), input.displayName, roleResult.rows[0].id],
            );
            await client.query('COMMIT');
            return this.issue(await this.findUser(result.rows[0].id));
        } catch (error) {
            await client.query('ROLLBACK');
            if ((error as { code?: string }).code === '23505') throw new Error('An account with this email already exists');
            throw error;
        } finally {
            client.release();
        }
    }

    async login(email: string, password: string) {
        const { rows } = await this.pool.query(
            'SELECT u.id, u.email, u.password_hash AS "passwordHash" FROM users u WHERE LOWER(u.email) = LOWER($1) AND u.is_active = TRUE',
            [email],
        );
        const record = rows[0];
        if (!record || !record.passwordHash || !verifyPassword(password, record.passwordHash)) throw new Error('Invalid email or password');
        return this.issue(await this.findUser(record.id));
    }

    async issue(user: AuthUser) {
        const sessionId = randomBytes(16).toString('hex');
        const accessToken = this.sign({ ...user, typ: 'access', sid: sessionId, exp: Date.now() + 15 * 60 * 1000 });
        const refreshToken = this.sign({ ...user, typ: 'refresh', sid: sessionId, exp: Date.now() + 30 * 24 * 60 * 60 * 1000 });
        await this.pool.query(
            'INSERT INTO auth_sessions (id, user_id, access_token_hash, refresh_token_hash, access_expires_at, refresh_expires_at) VALUES ($1, $2, $3, $4, to_timestamp($5 / 1000.0), to_timestamp($6 / 1000.0))',
            [sessionId, user.id, tokenHash(accessToken), tokenHash(refreshToken), Date.now() + 15 * 60 * 1000, Date.now() + 30 * 24 * 60 * 60 * 1000],
        );
        return { user, accessToken, refreshToken };
    }

    async getUser(token: string | undefined, expectedType?: TokenPayload['typ']) {
        if (!token) return undefined;
        const payload = this.verify(token);
        if (!payload || (expectedType && payload.typ !== expectedType)) return undefined;
        const column = payload.typ === 'access' ? 'access_token_hash' : 'refresh_token_hash';
        const { rows } = await this.pool.query(
            `SELECT 1 FROM auth_sessions WHERE id = $1 AND ${column} = $2 AND revoked_at IS NULL AND ${payload.typ === 'access' ? 'access_expires_at' : 'refresh_expires_at'} > NOW()`,
            [payload.sid, tokenHash(token)],
        );
        if (!rows[0]) return undefined;
        return this.findUser(payload.id);
    }

    async revoke(token: string | undefined) {
        if (!token) return;
        const payload = this.verify(token);
        if (payload) await this.pool.query('UPDATE auth_sessions SET revoked_at = NOW() WHERE id = $1', [payload.sid]);
    }

    private async findUser(id: string): Promise<AuthUser> {
        const { rows } = await this.pool.query(
            'SELECT u.id, u.email, u.display_name AS "displayName", r.name AS role, COALESCE(uu.university_id, s.university_id) AS "universityId", cu.company_id AS "companyId" FROM users u JOIN roles r ON r.id = u.role_id LEFT JOIN university_users uu ON uu.user_id = u.id LEFT JOIN students s ON s.user_id = u.id LEFT JOIN company_users cu ON cu.user_id = u.id WHERE u.id = $1 AND u.is_active = TRUE',
            [id],
        );
        if (!rows[0]) throw new Error('User account not found');
        return rows[0] as AuthUser;
    }

    private sign(payload: TokenPayload) {
        const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
        return `${encoded}.${this.signature(encoded)}`;
    }

    private verify(token: string) {
        const [encoded, signature] = token.split('.');
        if (!encoded || !signature) return undefined;
        const expected = Buffer.from(this.signature(encoded));
        const received = Buffer.from(signature);
        if (received.length !== expected.length || !timingSafeEqual(received, expected)) return undefined;
        try {
            const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
            return payload.exp > Date.now() ? payload : undefined;
        } catch {
            return undefined;
        }
    }

    private signature(value: string) {
        return createHmac('sha256', this.secret).update(value).digest('base64url');
    }
}

export function getCookie(request: Request, name: string) {
    const header = request.headers.cookie;
    if (!header) return undefined;
    const pair = header
        .split(';')
        .map((value) => value.trim())
        .find((value) => value.startsWith(`${name}=`));
    return pair ? decodeURIComponent(pair.slice(name.length + 1)) : undefined;
}

export function bearerToken(request: Request) {
    const value = request.headers.authorization;
    return value?.startsWith('Bearer ') ? value.slice('Bearer '.length) : getCookie(request, SESSION_COOKIE);
}

function serializeCookie(name: string, value: string, maxAge: number) {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    return `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; HttpOnly; SameSite=Lax${secure}`;
}

export function setAuthCookies(response: Response, accessToken: string, refreshToken: string) {
    response.setHeader('Set-Cookie', [
        serializeCookie(SESSION_COOKIE, accessToken, 15 * 60),
        serializeCookie(REFRESH_COOKIE, refreshToken, 30 * 24 * 60 * 60),
    ]);
}

export function clearAuthCookies(response: Response) {
    response.setHeader('Set-Cookie', [serializeCookie(SESSION_COOKIE, '', 0), serializeCookie(REFRESH_COOKIE, '', 0)]);
}

export function requireAuth(auth: AuthService): RequestHandler {
    return (request, response, next) => {
        void auth
            .getUser(bearerToken(request), 'access')
            .then((user) => {
                if (!user) return response.status(401).json({ error: 'Authentication required', code: 'AUTH_REQUIRED' });
                (request as AuthRequest).authUser = user;
                console.log('Authenticated user:', user);
                next();
            })
            .catch(next);
    };
}

export function requireRole(auth: AuthService, ...roles: UserRole[]): RequestHandler {
    return (request, response, next) => {
        void auth
            .getUser(bearerToken(request), 'access')
            .then((user) => {
                if (!user) return response.status(401).json({ error: 'Authentication required', code: 'AUTH_REQUIRED' });
                if (!roles.includes(user.role))
                    return response.status(403).json({ error: 'You do not have permission for this action', code: 'FORBIDDEN' });
                (request as AuthRequest).authUser = user;
                next();
            })
            .catch(next);
    };
}
