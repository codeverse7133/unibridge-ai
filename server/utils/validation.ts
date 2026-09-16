import { z } from 'zod';

export const authRegisterSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8),
    displayName: z.string().min(2),
    role: z.enum(['STUDENT', 'UNIVERSITY', 'EMPLOYER', 'ADMIN']).optional(),
});
export const authLoginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });
export const jobSchema = z.object({
    companyId: z.string().min(1),
    title: z.string().min(2),
    type: z.enum(['INTERNSHIP', 'FRESHER', 'GRADUATE', 'JUNIOR']),
    workModel: z.enum(['REMOTE', 'HYBRID', 'ONSITE']),
    location: z.string().optional(),
    description: z.string().optional(),
    requiredSkills: z.array(z.string()).optional(),
    preferredSkills: z.array(z.string()).optional(),
    deadline: z.string().optional(),
    salaryMin: z.number().optional(),
    salaryMax: z.number().optional(),
    graduationYears: z.array(z.number()).optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'CLOSED']).optional(),
});
export const eventSchema = z.object({
    title: z.string().min(2),
    eventType: z.enum(['CAREER_FAIR', 'COMPANY_TALK', 'WORKSHOP', 'INTERVIEW_DAY', 'RECRUITMENT_CAMPAIGN']),
    startsAt: z.string().datetime(),
    endsAt: z.string().datetime().optional(),
    location: z.string().optional(),
    description: z.string().optional(),
});
export const eventPatchSchema = eventSchema.partial();
export const studentPatchSchema = z.object({
    program: z.string().min(2).optional(),
    graduationYear: z.number().int().optional(),
    profileCompletion: z.number().int().min(0).max(100).optional(),
    preferredLocations: z.array(z.string()).optional(),
    workModels: z.array(z.enum(['REMOTE', 'HYBRID', 'ONSITE'])).optional(),
    employmentTypes: z.array(z.enum(['INTERNSHIP', 'FRESHER', 'GRADUATE', 'JUNIOR'])).optional(),
});
export const applicationStatusSchema = z.object({
    status: z.enum(['SAVED', 'APPLIED', 'SCREENING', 'ASSESSMENT', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED', 'WITHDRAWN']),
});
export const rosterImportSchema = z.object({
    students: z
        .array(
            z.object({
                email: z.string().email(),
                displayName: z.string().min(2),
                program: z.string().min(2),
                graduationYear: z.number().int().min(2000).max(2100),
            }),
        )
        .max(500),
});
