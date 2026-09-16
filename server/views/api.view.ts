import type { Response } from 'express';

export const ok = <T>(response: Response, data: T, status = 200) => response.status(status).json(data);
export const created = <T>(response: Response, data: T) => ok(response, data, 201);
export const accepted = <T>(response: Response, data: T) => ok(response, data, 202);
export const noContent = (response: Response) => response.status(204).send();
export const failure = (response: Response, status: number, error: unknown, code?: string) =>
    response.status(status).json({ error: error instanceof Error ? error.message : String(error), ...(code ? { code } : {}) });
export const notFound = (response: Response, message: string, code: string) => failure(response, 404, message, code);
export const validationFailure = (response: Response, error: unknown) => failure(response, 400, error, 'VALIDATION_ERROR');
