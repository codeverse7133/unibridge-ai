import type { Request } from 'express';

export const routeParam = (request: Request, key: string) => String(request.params[key]);
export const queryString = (value: unknown) => (typeof value === 'string' ? value : undefined);
export const currentPage = (value: unknown) => Math.max(1, Number(value) || 1);
export const pageSize = (value: unknown) => Math.min(100, Math.max(1, Number(value) || 25));
