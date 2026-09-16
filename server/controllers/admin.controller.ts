import type { Request, Response } from 'express';
import { AuthRequest } from '../services/auth.service';
import { AdminService } from '../services/platform.service';
import { notFound, ok } from '../views';

export class AdminController {
    constructor(private readonly service: AdminService) {}

    audit = async (request: Request, response: Response) => ok(response, { data: await this.service.audit(Number(request.query.limit ?? 50)) });
    moderation = async (request: Request, response: Response) =>
        ok(response, { data: await this.service.moderation(String(request.query.status ?? 'OPEN')) });
    jobs = async (request: Request, response: Response) =>
        ok(response, { data: (await this.service.moderation(String(request.query.status ?? 'OPEN'))).filter((item) => item.subjectType === 'JOB') });
    companies = async (request: Request, response: Response) =>
        ok(response, {
            data: (await this.service.moderation(String(request.query.status ?? 'OPEN'))).filter((item) => item.subjectType === 'COMPANY'),
        });

    resolve = async (request: Request, response: Response) => {
        const action = String(request.params.action).toUpperCase();
        if (!['APPROVED', 'REJECTED', 'ESCALATED'].includes(action))
            return response.status(400).json({ error: 'Invalid moderation action', code: 'VALIDATION_ERROR' });
        const actor = (request as AuthRequest).authUser;
        const result = await this.service.resolve(String(request.params.id), action as 'APPROVED' | 'REJECTED' | 'ESCALATED', actor?.id);
        return result ? ok(response, result) : notFound(response, 'Moderation case not found', 'CASE_NOT_FOUND');
    };
}
