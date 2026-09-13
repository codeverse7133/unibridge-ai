import type {
	AuthResponse,
	DashboardResponse,
	JobRecommendation,
	JobSummary,
	ModerationCaseSummary,
	StudentProfile,
	UniversityAnalytics,
	UserSummary,
} from '@shared/api';

export class ApiRequestError extends Error {
	status: number;
	code?: string;

	constructor(message: string, status: number, code?: string) {
		super(message);
		this.name = 'ApiRequestError';
		this.status = status;
		this.code = code;
	}
}

async function request<T>(path: string, init: RequestInit = {}) {
	const response = await fetch(path, { ...init, credentials: 'include', headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}) } });
	const contentType = response.headers.get('content-type') ?? '';
	const payload = contentType.includes('application/json') ? await response.json() : undefined;
	if (!response.ok) throw new ApiRequestError(payload?.error ?? 'Request failed', response.status, payload?.code);
	return payload as T;
}

const json = (method: string, body?: unknown): RequestInit => ({ method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });

export const api = {
	me: () => request<{ user: UserSummary }>('/api/v1/auth/me'),
	login: (email: string, password: string) => request<{ user: UserSummary }>('/api/v1/auth/login', json('POST', { email, password })),
	register: (displayName: string, email: string, password: string) =>
		request<{ user: UserSummary }>('/api/v1/auth/register', json('POST', { displayName, email, password })),
	refresh: () => request<{ user: UserSummary }>('/api/v1/auth/refresh', json('POST')),
	logout: () => request<void>('/api/v1/auth/logout', json('POST')),
	dashboard: () => request<DashboardResponse>('/api/v1/dashboard'),
	student: () => request<StudentProfile>('/api/v1/students/me'),
	jobs: (query = '') => request<{ data: JobSummary[]; total: number }>(`/api/v1/jobs${query ? `?${query}` : ''}`),
	recommendations: () => request<{ data: JobRecommendation[] }>('/api/v1/ai/recommendations'),
	apply: (jobId: string, coverLetter?: string) => request(`/api/v1/jobs/${jobId}/apply`, json('POST', { coverLetter })),
	saveJob: (jobId: string) => request(`/api/v1/jobs/${jobId}/save`, json('POST')),
	unsaveJob: (jobId: string) => request(`/api/v1/jobs/${jobId}/save`, json('DELETE')),
	universityAnalytics: (universityId: string) => request<UniversityAnalytics>(`/api/v1/universities/${universityId}/analytics`),
	verifyStudent: (universityId: string, studentId: string, verified = true) =>
		request(`/api/v1/universities/${universityId}/verify-student`, json('POST', { studentId, verified })),
	importRoster: (universityId: string, students: Array<{ email: string; displayName: string; program: string; graduationYear: number }>) =>
		request(`/api/v1/universities/${universityId}/students/import`, json('POST', { students })),
	createEvent: (input: { title: string; eventType: string; startsAt: string; location?: string }) => request('/api/v1/events', json('POST', input)),
	createJob: (input: Record<string, unknown>) => request<JobSummary>('/api/v1/jobs', json('POST', input)),
	moderateJobs: () => request<{ data: ModerationCaseSummary[] }>('/api/v1/admin/moderation/jobs'),
	moderateCompanies: () => request<{ data: ModerationCaseSummary[] }>('/api/v1/admin/moderation/companies'),
	moderate: (caseId: string, action: 'approve' | 'reject' | 'escalate') => request(`/api/v1/admin/moderation/${caseId}/${action}`, json('POST')),
};
