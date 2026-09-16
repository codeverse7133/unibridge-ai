import type { Request, Response } from 'express';
import { AuthRequest } from '../services/auth.service';
import { JobService } from '../services/platform.service';
import { created, noContent, notFound, ok, validationFailure } from '../views';
import { jobSchema, queryString } from '../utils';

export class JobController {
    constructor(private readonly service: JobService) {}

    list = async (request: Request, response: Response) => {
        const data = await this.service.list({
            query: queryString(request.query.q),
            type: queryString(request.query.type),
            location: queryString(request.query.location),
            workModel: queryString(request.query.workModel) as never,
            verified: request.query.verified === undefined ? undefined : request.query.verified === 'true',
        });
        return ok(response, { data, total: data.length, page: 1, pageSize: data.length });
    };

    get = async (request: Request, response: Response) => {
        const job = await this.service.get(String(request.params.id));
        return job ? ok(response, job) : notFound(response, 'Job not found', 'JOB_NOT_FOUND');
    };

    create = async (request: Request, response: Response) => {
        try {
            const input = jobSchema.parse(request.body);
            const user = (request as AuthRequest).authUser;
            if (user?.role === 'EMPLOYER' && user.companyId !== input.companyId)
                return response.status(403).json({ error: 'Company access denied', code: 'FORBIDDEN' });
            const job = await this.service.create(input);
            return job ? created(response, job) : notFound(response, 'Company not found', 'COMPANY_NOT_FOUND');
        } catch (error) {
            return validationFailure(response, error);
        }
    };

    update = async (request: Request, response: Response) => {
        console.log('Update request body:', request.body);
        console.log('Update request params:', request.params);
        const id = String(request.params.id);
        const current = await this.service.getStored(id);
        const user = (request as AuthRequest).authUser;
        if (!current) return notFound(response, 'Job not found', 'JOB_NOT_FOUND');
        if (user?.role === 'EMPLOYER' && user.companyId !== current.companyId)
            return response.status(403).json({ error: 'Company access denied', code: 'FORBIDDEN' });
        try {
            return ok(response, await this.service.update(id, jobSchema.partial().parse(request.body)));
        } catch (error) {
            return validationFailure(response, error);
        }
    };

    remove = async (request: Request, response: Response) => {
        const id = String(request.params.id);
        const current = await this.service.getStored(id);
        const user = (request as AuthRequest).authUser;
        if (!current) return notFound(response, 'Job not found', 'JOB_NOT_FOUND');
        if (user?.role === 'EMPLOYER' && user.companyId !== current.companyId)
            return response.status(403).json({ error: 'Company access denied', code: 'FORBIDDEN' });
        return (await this.service.remove(id)) ? noContent(response) : notFound(response, 'Job not found', 'JOB_NOT_FOUND');
    };

    companyJobs = async (request: Request, response: Response) => {
        const user = (request as AuthRequest).authUser;
        const companyId = String(request.params.companyId);
        if (user?.role === 'EMPLOYER' && user.companyId !== companyId)
            return response.status(403).json({ error: 'Company access denied', code: 'FORBIDDEN' });
        return ok(response, { data: await this.service.forCompany(companyId) });
    };
}
