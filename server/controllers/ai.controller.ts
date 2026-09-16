import type { Request, Response } from 'express';
import { AuthRequest } from '../services/auth.service';
import { JobService, StudentService } from '../services/platform.service';
import { notFound, ok, validationFailure, accepted } from '../views';
import { z } from 'zod';

const cvSchema = z.object({ text: z.string().min(20) });
const jobAnalysisSchema = z.object({ text: z.string().min(20) });

export class AiController {
    constructor(
        private readonly students: StudentService,
        private readonly jobs: JobService,
    ) {}

    cv = (request: Request, response: Response) => {
        try {
            const text = cvSchema.parse(request.body).text.toLowerCase();
            const skills = ['react', 'typescript', 'figma', 'sql', 'python', 'node.js', 'postgresql'].filter((skill) =>
                text.includes(skill.replace('.js', '')),
            );
            return accepted(response, {
                status: 'COMPLETE',
                structuredProfile: {
                    skills: skills.map((name) => ({ name, level: 3, evidence: ['cv'] })),
                    education: [],
                    projects: [],
                    experience: [],
                },
                warnings: [],
                aiRun: { type: 'CV_EXTRACTION', humanReviewRequired: true },
            });
        } catch (error) {
            return validationFailure(response, error);
        }
    };

    job = (request: Request, response: Response) => {
        try {
            const text = jobAnalysisSchema.parse(request.body).text.toLowerCase();
            const taxonomy = ['react', 'typescript', 'figma', 'sql', 'python', 'node.js', 'postgresql', 'docker', 'redis'];
            const skills = taxonomy.filter((skill) => text.includes(skill.replace('.js', '')));
            return ok(response, {
                skills: skills.map((name) => ({ name, requirementType: 'REQUIRED' })),
                seniority: text.includes('senior') ? 'SENIOR' : 'EARLY_CAREER',
                constraints: { remote: text.includes('remote'), education: [] },
            });
        } catch (error) {
            return validationFailure(response, error);
        }
    };

    recommendations = async (request: Request, response: Response) => {
        const user = (request as AuthRequest).authUser;
        const student = user ? await this.students.getByUserId(user.id) : undefined;
        if (!student) return notFound(response, 'Student profile not found', 'STUDENT_NOT_FOUND');
        return ok(response, {
            data: await this.jobs.recommendations(student.id),
            generatedAt: new Date().toISOString(),
            weights: {
                requiredSkillFit: 0.35,
                preferredSkillFit: 0.15,
                semanticSimilarity: 0.15,
                educationCompatibility: 0.1,
                projectEvidence: 0.1,
                graduationAvailability: 0.05,
                locationWorkModelFit: 0.05,
                preferenceFit: 0.05,
            },
        });
    };

    skillGap = async (request: Request, response: Response) => {
        const user = (request as AuthRequest).authUser;
        const student = user ? await this.students.getByUserId(user.id) : undefined;
        const result = student ? await this.jobs.skillGap(student.id, String(request.body.jobId)) : undefined;
        return result ? ok(response, result) : notFound(response, 'Student or job not found', 'NOT_FOUND');
    };

    interview = async (request: Request, response: Response) => {
        const job = await this.jobs.get(String(request.body.jobId));
        if (!job) return notFound(response, 'Job not found', 'JOB_NOT_FOUND');
        return ok(response, {
            jobId: job.id,
            role: job.title,
            rubric: ['Problem framing', 'Technical reasoning', 'Communication', 'Learning mindset'],
            questions: [
                `Tell us about a project relevant to ${job.title}.`,
                'How would you approach your first 30 days in this role?',
                'Describe a time you learned a new skill quickly.',
            ],
        });
    };

    chat = async (request: Request, response: Response) => {
        const message = String(request.body.message ?? '').toLowerCase();
        const user = (request as AuthRequest).authUser;
        const student = user?.role === 'STUDENT' ? await this.students.getByUserId(user.id) : undefined;
        if (message.includes('intern') || message.includes('job')) {
            const recommendations = student ? (await this.jobs.recommendations(student.id)).slice(0, 3) : (await this.jobs.list({})).slice(0, 3);
            return ok(response, {
                answer: 'I searched verified opportunities and used structured profile signals to rank these roles.',
                tool: 'search_jobs',
                data: recommendations,
                sources: recommendations.map((job) => ({ type: 'verified_job', id: job.id, title: job.title })),
            });
        }
        return ok(response, {
            answer: 'I can search verified jobs, analyze a CV or role, calculate a skill gap, and prepare interview questions.',
            tool: 'help',
            data: [],
            sources: [],
        });
    };
}
