import type { Request, Response } from 'express';
import { AuthRequest } from '../services/auth.service';
import { ApplicationService, JobService, StudentService } from '../services/platform.service';
import { created, notFound, ok, validationFailure } from '../views';
import { applicationStatusSchema } from '../utils';

export class ApplicationController {
    constructor(
        private readonly applications: ApplicationService,
        private readonly students: StudentService,
        private readonly jobs: JobService,
    ) {}

    private user(request: Request) {
        return (request as AuthRequest).authUser;
    }
    private async studentId(request: Request) {
        const user = this.user(request);
        return user ? (await this.students.getByUserId(user.id))?.id : undefined;
    }

    apply = async (request: Request, response: Response) => {
        const studentId = await this.studentId(request);
        const job = await this.jobs.getStored(String(request.params.jobId));
        if (!studentId) return notFound(response, 'Student profile not found', 'STUDENT_NOT_FOUND');
        if (!job || job.status !== 'PUBLISHED') return notFound(response, 'Job not found', 'JOB_NOT_FOUND');
        const result = await this.applications.apply(studentId, job, request.body.coverLetter);
        return result.created ? created(response, result.application) : ok(response, result.application);
    };

    listMine = async (request: Request, response: Response) => {
        const studentId = await this.studentId(request);
        if (!studentId) return notFound(response, 'Student profile not found', 'STUDENT_NOT_FOUND');
        const data = await this.applications.listForStudent(studentId);
        return ok(response, { data, total: data.length });
    };

    get = async (request: Request, response: Response) => {
        const user = this.user(request);
        const studentId = user?.role === 'STUDENT' ? await this.studentId(request) : undefined;
        const application = await this.applications.get(String(request.params.id), studentId);
        if (!application) return notFound(response, 'Application not found', 'APPLICATION_NOT_FOUND');
        if (user?.role === 'EMPLOYER' && !(await this.applications.listForCompany(user.companyId ?? '')).some((item) => item.id === application.id))
            return response.status(403).json({ error: 'Application access denied', code: 'FORBIDDEN' });
        return ok(response, application);
    };

    companyApplications = async (request: Request, response: Response) => {
        const user = this.user(request);
        const companyId = String(request.params.companyId);
        if (user?.role === 'EMPLOYER' && user.companyId !== companyId)
            return response.status(403).json({ error: 'Company access denied', code: 'FORBIDDEN' });
        return ok(response, { data: await this.applications.listForCompany(companyId) });
    };

    updateStatus = async (request: Request, response: Response) => {
        try {
            const user = this.user(request);
            const input = applicationStatusSchema.parse(request.body);
            const studentId = user?.role === 'STUDENT' ? await this.studentId(request) : undefined;
            const current = await this.applications.get(String(request.params.id), studentId);
            if (!current) return notFound(response, 'Application not found', 'APPLICATION_NOT_FOUND');
            if (user?.role === 'EMPLOYER') {
                const owned = await this.applications.listForCompany(user.companyId ?? '');
                if (!owned.some((item) => item.id === current.id))
                    return response.status(403).json({ error: 'Application access denied', code: 'FORBIDDEN' });
            }
            if (user?.role === 'STUDENT' && !['WITHDRAWN'].includes(input.status))
                return response.status(403).json({ error: 'Students can only withdraw applications', code: 'FORBIDDEN' });
            const result = await this.applications.updateStatus(current.id, input.status, studentId, user?.id);
            return result ? ok(response, result) : notFound(response, 'Application not found', 'APPLICATION_NOT_FOUND');
        } catch (error) {
            return validationFailure(response, error);
        }
    };
}
