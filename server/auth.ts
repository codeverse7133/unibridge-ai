import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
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

function hashPassword(password: string, salt = randomBytes(16).toString('hex')) {
	const derivedKey = scryptSync(password, salt, 64).toString('hex');
	return `${salt}:${derivedKey}`;
}

function verifyPassword(password: string, storedHash: string) {
	const [salt, key] = storedHash.split(':');
	if (!salt || !key) return false;
	const expected = Buffer.from(key, 'hex');
	const actual = scryptSync(password, salt, 64);
	return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export class AuthService {
	private readonly users = new Map<string, { user: AuthUser; passwordHash: string }>();
	private readonly tokens = new Map<string, AuthUser>();

	constructor() {
		this.addSeedUser(
			{
				id: '20000000-0000-0000-0000-000000000001',
				email: 'linh.nguyen@example.com',
				displayName: 'Linh Nguyễn',
				role: 'STUDENT',
				universityId: '10000000-0000-0000-0000-000000000001',
			},
			'demo-password',
		);
		this.addSeedUser(
			{
				id: '20000000-0000-0000-0000-000000000002',
				email: 'career.center@rmit.edu.vn',
				displayName: 'RMIT Career Center',
				role: 'UNIVERSITY',
				universityId: '10000000-0000-0000-0000-000000000001',
			},
			'demo-password',
		);
		this.addSeedUser(
			{
				id: '20000000-0000-0000-0000-000000000003',
				email: 'hiring@vng.example.com',
				displayName: 'VNG Corporation',
				role: 'EMPLOYER',
				companyId: '50000000-0000-0000-0000-000000000001',
			},
			'demo-password',
		);
		this.addSeedUser(
			{ id: '20000000-0000-0000-0000-000000000004', email: 'ops@unibridge.example.com', displayName: 'Platform Operations', role: 'ADMIN' },
			'demo-password',
		);
	}

	addSeedUser(user: AuthUser, password: string) {
		this.users.set(user.email.toLowerCase(), { user, passwordHash: hashPassword(password) });
	}

	register(input: { email: string; password: string; displayName: string; role?: UserRole }) {
		const email = input.email.toLowerCase();
		if (this.users.has(email)) throw new Error('An account with this email already exists');
		const user: AuthUser = { id: randomBytes(16).toString('hex'), email, displayName: input.displayName, role: input.role ?? 'STUDENT' };
		this.users.set(email, { user, passwordHash: hashPassword(input.password) });
		return this.issue(user);
	}

	login(email: string, password: string) {
		const record = this.users.get(email.toLowerCase());
		if (!record || !verifyPassword(password, record.passwordHash)) throw new Error('Invalid email or password');
		return this.issue(record.user);
	}

	issue(user: AuthUser) {
		const accessToken = randomBytes(32).toString('hex');
		const refreshToken = randomBytes(32).toString('hex');
		this.tokens.set(accessToken, user);
		this.tokens.set(refreshToken, user);
		return { user: user as UserSummary, accessToken, refreshToken };
	}

	getUser(token: string | undefined) {
		if (!token) return undefined;
		return this.tokens.get(token);
	}

	revoke(token: string | undefined) {
		if (token) this.tokens.delete(token);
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
		const user = auth.getUser(bearerToken(request));
		if (!user) return response.status(401).json({ error: 'Authentication required', code: 'AUTH_REQUIRED' });
		(request as AuthRequest).authUser = user;
		next();
	};
}

export function requireRole(auth: AuthService, ...roles: UserRole[]): RequestHandler {
	return (request, response, next) => {
		const user = auth.getUser(bearerToken(request));
		if (!user) return response.status(401).json({ error: 'Authentication required', code: 'AUTH_REQUIRED' });
		if (!roles.includes(user.role)) return response.status(403).json({ error: 'You do not have permission for this action', code: 'FORBIDDEN' });
		(request as AuthRequest).authUser = user;
		next();
	};
}

export { hashPassword };
