import { randomUUID } from 'node:crypto';
import { Pool } from 'pg';
import type {
	ApplicationStatus,
	ApplicationSummary,
	CompanySummary,
	JobRecommendation,
	JobSummary,
	MatchBreakdown,
	StudentProfile,
	UniversityAnalytics,
	WorkModel,
} from '@shared/api';

export interface StoredUser {
	id: string;
	email: string;
	displayName: string;
	role: 'STUDENT' | 'UNIVERSITY' | 'EMPLOYER' | 'ADMIN';
}

export interface StoredCompany extends CompanySummary {
	industry: string;
}

export interface StoredStudent extends StudentProfile {
	userId: string;
	major: string;
}

export interface StoredJob extends JobSummary {
	requiredEducation: string[];
	major: string;
	projectEvidence: string[];
}

export interface StoredApplication extends ApplicationSummary {
	studentId: string;
}

export interface StoredModerationCase {
	id: string;
	subjectType: 'JOB' | 'COMPANY';
	subjectId: string;
	subjectTitle: string;
	reason: string;
	risk: 'LOW' | 'MEDIUM' | 'HIGH';
	status: 'OPEN' | 'APPROVED' | 'REJECTED' | 'ESCALATED';
	createdAt: string;
}

export interface DashboardData {
	student: StoredStudent;
	jobs: JobRecommendation[];
	applications: StoredApplication[];
	savedJobs: number;
	notifications: number;
}

const skillAliases: Record<string, string> = {
	js: 'javascript',
	ecmascript: 'javascript',
	node: 'node.js',
	nodejs: 'node.js',
	postgres: 'postgresql',
	postgresql: 'postgresql',
	reactjs: 'react',
};

const normalizeSkill = (skill: string) => skillAliases[skill.toLowerCase().replace(/[\s-]/g, '')] ?? skill.toLowerCase().trim();
const unique = (values: string[]) => [...new Set(values.map(normalizeSkill))];

export function calculateMatch(student: StoredStudent, job: StoredJob): JobRecommendation {
	const studentSkills = unique(student.skills.map((skill) => skill.name));
	const required = unique(job.requiredSkills);
	const preferred = unique(job.preferredSkills);
	const requiredMatches = required.filter((skill) => studentSkills.includes(skill));
	const preferredMatches = preferred.filter((skill) => studentSkills.includes(skill));
	const missingSkills = required.filter((skill) => !studentSkills.includes(skill));
	const requiredSkillFit = required.length ? (requiredMatches.length / required.length) * 100 : 100;
	const preferredSkillFit = preferred.length ? (preferredMatches.length / preferred.length) * 100 : 100;
	const educationCompatibility =
		student.major.toLowerCase().includes(job.major.toLowerCase()) ||
		job.requiredEducation.some((field) => student.major.toLowerCase().includes(field.toLowerCase()))
			? 100
			: 55;
	const projectEvidence = requiredMatches.some((skill) => job.projectEvidence.map(normalizeSkill).includes(skill))
		? 100
		: requiredMatches.length
			? 72
			: 35;
	const graduationAvailability = job.graduationYears.length === 0 || job.graduationYears.includes(student.graduationYear) ? 100 : 20;
	const locationFit = student.preferredLocations.some((location) => location.toLowerCase() === job.location.toLowerCase())
		? 100
		: job.workModel === 'REMOTE' && student.workModels.includes('REMOTE')
			? 100
			: 55;
	const preferenceFit =
		student.employmentTypes.includes(job.type) && student.workModels.includes(job.workModel)
			? 100
			: student.employmentTypes.includes(job.type) || student.workModels.includes(job.workModel)
				? 65
				: 35;
	const semanticSimilarity = Math.min(100, 45 + requiredMatches.length * 18 + preferredMatches.length * 8 + (job.projectEvidence.length ? 7 : 0));
	const score = Math.round(
		requiredSkillFit * 0.35 +
			preferredSkillFit * 0.15 +
			semanticSimilarity * 0.15 +
			educationCompatibility * 0.1 +
			projectEvidence * 0.1 +
			graduationAvailability * 0.05 +
			locationFit * 0.05 +
			preferenceFit * 0.05,
	);
	const reasons = [
		requiredMatches.length
			? `${requiredMatches.length}/${required.length || requiredMatches.length} required skills matched`
			: 'Profile is still building required skill evidence',
		graduationAvailability >= 80 ? 'Graduation window matches' : 'Graduation window may need confirmation',
		locationFit >= 80 ? 'Location or work model matches' : 'Location preference is not an exact match',
	];
	return {
		...job,
		score,
		breakdown: {
			requiredSkillFit: Math.round(requiredSkillFit),
			preferredSkillFit: Math.round(preferredSkillFit),
			semanticSimilarity: Math.round(semanticSimilarity),
			educationCompatibility: Math.round(educationCompatibility),
			projectEvidence: Math.round(projectEvidence),
			graduationAvailability: Math.round(graduationAvailability),
			locationWorkModelFit: Math.round(locationFit),
			preferenceFit: Math.round(preferenceFit),
			reasons,
			missingSkills,
		},
	};
}

export class DataStore {
	readonly pool?: Pool;
	readonly mode: 'memory' | 'postgres';
	private readonly students = new Map<string, StoredStudent>();
	private readonly jobs = new Map<string, StoredJob>();
	private readonly companies = new Map<string, StoredCompany>();
	private readonly applications = new Map<string, StoredApplication>();
	private readonly savedJobs = new Map<string, Set<string>>();
	private readonly moderationCases = new Map<string, StoredModerationCase>();

	constructor(databaseUrl = process.env.DATABASE_URL) {
		this.mode = databaseUrl ? 'postgres' : 'memory';
		if (databaseUrl) this.pool = new Pool({ connectionString: databaseUrl, max: 5, idleTimeoutMillis: 30_000 });
		this.seed();
	}

	private seed() {
		this.companies.set('50000000-0000-0000-0000-000000000001', {
			id: '50000000-0000-0000-0000-000000000001',
			name: 'VNG Corporation',
			industry: 'Technology',
			verified: true,
			activeJobs: 8,
		});
		this.companies.set('50000000-0000-0000-0000-000000000002', {
			id: '50000000-0000-0000-0000-000000000002',
			name: 'Nexon Labs',
			industry: 'Technology',
			verified: true,
			activeJobs: 4,
		});
		this.companies.set('50000000-0000-0000-0000-000000000003', {
			id: '50000000-0000-0000-0000-000000000003',
			name: 'MoMo',
			industry: 'Fintech',
			verified: true,
			activeJobs: 5,
		});
		this.students.set('30000000-0000-0000-0000-000000000001', {
			id: '30000000-0000-0000-0000-000000000001',
			userId: '20000000-0000-0000-0000-000000000001',
			universityId: '10000000-0000-0000-0000-000000000001',
			universityName: 'RMIT University Vietnam',
			program: 'Digital Design',
			major: 'Digital Design',
			graduationYear: 2025,
			skills: [
				{ skillId: '40000000-0000-0000-0000-000000000001', name: 'React', level: 3, evidence: ['portfolio project'] },
				{ skillId: '40000000-0000-0000-0000-000000000002', name: 'TypeScript', level: 3, evidence: ['coursework', 'portfolio project'] },
				{ skillId: '40000000-0000-0000-0000-000000000003', name: 'Figma', level: 5, evidence: ['portfolio project'] },
				{ skillId: '40000000-0000-0000-0000-000000000004', name: 'Product Design', level: 4, evidence: ['portfolio project'] },
				{ skillId: '40000000-0000-0000-0000-000000000005', name: 'User Research', level: 3, evidence: ['coursework'] },
			],
			experienceMonths: 4,
			preferredLocations: ['Ho Chi Minh City', 'Da Nang'],
			workModels: ['HYBRID', 'REMOTE'],
			employmentTypes: ['INTERNSHIP', 'FRESHER'],
			profileCompletion: 78,
		});
		this.jobs.set('60000000-0000-0000-0000-000000000001', {
			id: '60000000-0000-0000-0000-000000000001',
			companyId: '50000000-0000-0000-0000-000000000001',
			companyName: 'VNG Corporation',
			title: 'Frontend Engineer Intern',
			type: 'INTERNSHIP',
			location: 'Ho Chi Minh City',
			workModel: 'HYBRID',
			salaryMin: 400,
			salaryMax: 650,
			currency: 'USD',
			requiredSkills: ['React', 'TypeScript'],
			preferredSkills: ['Figma'],
			graduationYears: [2025, 2026],
			deadline: '2024-07-30',
			verifiedEmployer: true,
			status: 'PUBLISHED',
			requiredEducation: ['Computer Science', 'Digital Design'],
			major: 'Digital',
			projectEvidence: ['React', 'Figma'],
		});
		this.jobs.set('60000000-0000-0000-0000-000000000002', {
			id: '60000000-0000-0000-0000-000000000002',
			companyId: '50000000-0000-0000-0000-000000000002',
			companyName: 'Nexon Labs',
			title: 'Product Designer, Early Career',
			type: 'FRESHER',
			location: 'Da Nang',
			workModel: 'REMOTE',
			salaryMin: 900,
			salaryMax: 1300,
			currency: 'USD',
			requiredSkills: ['Figma', 'Product Design'],
			preferredSkills: ['User Research'],
			graduationYears: [2025, 2026],
			deadline: '2024-08-10',
			verifiedEmployer: true,
			status: 'PUBLISHED',
			requiredEducation: ['Design', 'Digital'],
			major: 'Design',
			projectEvidence: ['Figma', 'User Research'],
		});
		this.jobs.set('60000000-0000-0000-0000-000000000003', {
			id: '60000000-0000-0000-0000-000000000003',
			companyId: '50000000-0000-0000-0000-000000000003',
			companyName: 'MoMo',
			title: 'Junior Data Analyst',
			type: 'GRADUATE',
			location: 'Ho Chi Minh City',
			workModel: 'ONSITE',
			salaryMin: 1100,
			salaryMax: 1600,
			currency: 'USD',
			requiredSkills: ['SQL', 'Python'],
			preferredSkills: ['Tableau'],
			graduationYears: [2024, 2025],
			deadline: '2024-08-25',
			verifiedEmployer: true,
			status: 'PUBLISHED',
			requiredEducation: ['Data', 'Computer Science'],
			major: 'Data',
			projectEvidence: [],
		});
		const applicationOne: StoredApplication = {
			id: '70000000-0000-0000-0000-000000000001',
			studentId: '30000000-0000-0000-0000-000000000001',
			jobId: '60000000-0000-0000-0000-000000000001',
			jobTitle: 'Frontend Engineer Intern',
			companyName: 'VNG Corporation',
			status: 'INTERVIEW',
			appliedAt: '2024-06-10T10:00:00.000Z',
			updatedAt: '2024-06-17T10:00:00.000Z',
		};
		const applicationTwo: StoredApplication = {
			id: '70000000-0000-0000-0000-000000000002',
			studentId: '30000000-0000-0000-0000-000000000001',
			jobId: '60000000-0000-0000-0000-000000000002',
			jobTitle: 'Product Designer, Early Career',
			companyName: 'Nexon Labs',
			status: 'ASSESSMENT',
			appliedAt: '2024-06-12T10:00:00.000Z',
			updatedAt: '2024-06-16T10:00:00.000Z',
		};
		this.applications.set(applicationOne.id, applicationOne);
		this.applications.set(applicationTwo.id, applicationTwo);
		const cases: StoredModerationCase[] = [
			{
				id: '80000000-0000-0000-0000-000000000001',
				subjectType: 'JOB',
				subjectId: '60000000-0000-0000-0000-000000000001',
				subjectTitle: 'Frontend Engineer Intern',
				reason: 'Routine quality review',
				risk: 'LOW',
				status: 'OPEN',
				createdAt: '2024-06-18T10:00:00.000Z',
			},
			{
				id: '80000000-0000-0000-0000-000000000002',
				subjectType: 'COMPANY',
				subjectId: '50000000-0000-0000-0000-000000000002',
				subjectTitle: 'Nexon Labs',
				reason: 'Business verification',
				risk: 'MEDIUM',
				status: 'OPEN',
				createdAt: '2024-06-18T09:30:00.000Z',
			},
		];
		cases.forEach((item) => this.moderationCases.set(item.id, item));
	}

	async health() {
		if (!this.pool) return { mode: this.mode, connected: false };
		try {
			await this.pool.query('SELECT 1');
			return { mode: this.mode, connected: true };
		} catch {
			return { mode: this.mode, connected: false };
		}
	}

	getStudent(id: string) {
		return this.students.get(id);
	}
	getStudentByUserId(userId: string) {
		return [...this.students.values()].find((student) => student.userId === userId);
	}
	updateStudent(
		id: string,
		patch: Partial<
			Pick<StoredStudent, 'program' | 'graduationYear' | 'preferredLocations' | 'workModels' | 'employmentTypes' | 'profileCompletion'>
		>,
	) {
		const current = this.students.get(id);
		if (!current) return undefined;
		const updated = { ...current, ...patch };
		this.students.set(id, updated);
		return updated;
	}
	getSkills(studentId: string) {
		return this.students.get(studentId)?.skills ?? [];
	}
	getJob(id: string) {
		const job = this.jobs.get(id);
		return job ? this.toSummary(job) : undefined;
	}
	getStoredJob(id: string) {
		return this.jobs.get(id);
	}
	listJobs(filters: { query?: string; type?: string; location?: string; workModel?: WorkModel; verified?: boolean }) {
		return [...this.jobs.values()]
			.filter((job) => job.status === 'PUBLISHED')
			.filter(
				(job) =>
					!filters.query ||
					`${job.title} ${job.companyName} ${job.requiredSkills.join(' ')}`.toLowerCase().includes(filters.query.toLowerCase()),
			)
			.filter((job) => !filters.type || job.type === filters.type)
			.filter((job) => !filters.location || job.location.toLowerCase().includes(filters.location.toLowerCase()))
			.filter((job) => !filters.workModel || job.workModel === filters.workModel)
			.filter((job) => filters.verified === undefined || job.verifiedEmployer === filters.verified)
			.map((job) => this.toSummary(job));
	}
	createJob(input: Partial<StoredJob> & Pick<StoredJob, 'companyId' | 'title' | 'type' | 'workModel'>) {
		const company = this.companies.get(input.companyId);
		const job: StoredJob = {
			id: randomUUID(),
			companyId: input.companyId,
			companyName: company?.name ?? 'New company',
			title: input.title,
			type: input.type,
			workModel: input.workModel,
			location: input.location ?? 'Ho Chi Minh City',
			salaryMin: input.salaryMin,
			salaryMax: input.salaryMax,
			currency: input.currency ?? 'USD',
			requiredSkills: input.requiredSkills ?? [],
			preferredSkills: input.preferredSkills ?? [],
			graduationYears: input.graduationYears ?? [],
			deadline: input.deadline ?? new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
			verifiedEmployer: company?.verified ?? false,
			status: input.status ?? 'DRAFT',
			requiredEducation: input.requiredEducation ?? [],
			major: input.major ?? '',
			projectEvidence: input.projectEvidence ?? [],
		};
		this.jobs.set(job.id, job);
		return this.toSummary(job);
	}
	updateJob(id: string, patch: Partial<StoredJob>) {
		const current = this.jobs.get(id);
		if (!current) return undefined;
		const updated = { ...current, ...patch };
		this.jobs.set(id, updated);
		return this.toSummary(updated);
	}
	deleteJob(id: string) {
		return this.jobs.delete(id);
	}
	apply(studentId: string, job: StoredJob, coverLetter?: string) {
		const existing = [...this.applications.values()].find((application) => application.studentId === studentId && application.jobId === job.id);
		if (existing) return { application: existing, created: false };
		const now = new Date().toISOString();
		const application: StoredApplication = {
			id: randomUUID(),
			studentId,
			jobId: job.id,
			jobTitle: job.title,
			companyName: job.companyName,
			status: 'APPLIED',
			appliedAt: now,
			updatedAt: now,
		};
		this.applications.set(application.id, application);
		void coverLetter;
		return { application, created: true };
	}
	listApplications(studentId: string) {
		return [...this.applications.values()].filter((application) => application.studentId === studentId);
	}
	getApplication(id: string, studentId?: string) {
		const application = this.applications.get(id);
		return application && (!studentId || application.studentId === studentId) ? application : undefined;
	}
	updateApplication(id: string, status: ApplicationStatus, studentId?: string) {
		const application = this.getApplication(id, studentId);
		if (!application) return undefined;
		const updated = { ...application, status, updatedAt: new Date().toISOString() };
		this.applications.set(id, updated);
		return updated;
	}
	saveJob(studentId: string, jobId: string) {
		const saved = this.savedJobs.get(studentId) ?? new Set<string>();
		saved.add(jobId);
		this.savedJobs.set(studentId, saved);
		return [...saved];
	}
	unsaveJob(studentId: string, jobId: string) {
		const saved = this.savedJobs.get(studentId) ?? new Set<string>();
		saved.delete(jobId);
		this.savedJobs.set(studentId, saved);
		return [...saved];
	}
	getSavedJobs(studentId: string) {
		return [...(this.savedJobs.get(studentId) ?? new Set<string>())];
	}
	recommendations(studentId: string) {
		const student = this.students.get(studentId);
		if (!student) return [];
		return [...this.jobs.values()]
			.filter((job) => job.status === 'PUBLISHED')
			.map((job) => calculateMatch(student, job))
			.sort((a, b) => b.score - a.score);
	}
	skillGap(studentId: string, jobId: string) {
		const student = this.students.get(studentId);
		const job = this.jobs.get(jobId);
		if (!student || !job) return undefined;
		const match = calculateMatch(student, job);
		return {
			jobId,
			score: match.score,
			missingSkills: match.breakdown.missingSkills,
			strengths: match.breakdown.reasons,
			nextSteps: match.breakdown.missingSkills.map((skill) => `Build one small ${skill} project and add evidence to your profile.`),
		};
	}
	listModeration(status = 'OPEN') {
		return [...this.moderationCases.values()].filter((item) => status === 'ALL' || item.status === status);
	}
	resolveModeration(id: string, status: 'APPROVED' | 'REJECTED' | 'ESCALATED') {
		const item = this.moderationCases.get(id);
		if (!item) return undefined;
		const updated = { ...item, status };
		this.moderationCases.set(id, updated);
		return updated;
	}
	universityAnalytics(): UniversityAnalytics {
		return {
			verifiedStudents: 2846,
			activeApplications: 524,
			placementRate: 68.2,
			employerPartners: 42,
			funnel: [
				{ label: 'Verified', value: 2846 },
				{ label: 'Active', value: 1968 },
				{ label: 'Interviews', value: 1074 },
				{ label: 'Placed', value: 612 },
			],
			skillDemand: [
				{ skill: 'Data analysis', percentage: 86 },
				{ skill: 'Product design', percentage: 74 },
				{ skill: 'React / frontend', percentage: 68 },
				{ skill: 'Communication', percentage: 59 },
			],
		};
	}
	companiesList() {
		return [...this.companies.values()];
	}
	getCompany(id: string) {
		return this.companies.get(id);
	}
	createCompany(input: { name: string; industry?: string; domain?: string }) {
		const company: StoredCompany = {
			id: randomUUID(),
			name: input.name,
			industry: input.industry ?? 'Technology',
			verified: false,
			activeJobs: 0,
		};
		this.companies.set(company.id, company);
		return company;
	}
	verifyCompany(id: string, verified: boolean) {
		const company = this.companies.get(id);
		if (!company) return undefined;
		const updated = { ...company, verified };
		this.companies.set(id, updated);
		return updated;
	}
	toDashboard(studentId: string): DashboardData | undefined {
		const student = this.students.get(studentId);
		if (!student) return undefined;
		return {
			student,
			jobs: this.recommendations(studentId),
			applications: this.listApplications(studentId),
			savedJobs: this.getSavedJobs(studentId).length,
			notifications: 4,
		};
	}
	private toSummary(job: StoredJob): JobSummary {
		const { major: _major, projectEvidence: _projectEvidence, requiredEducation: _requiredEducation, ...summary } = job;
		return summary;
	}
}
