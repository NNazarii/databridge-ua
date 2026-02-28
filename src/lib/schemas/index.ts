import { z } from 'zod';

// ============================================================
// Search Schema
// POST /api/companies/search
// ============================================================

export const SearchSchema = z.object({
  query: z
    .string()
    .min(2, 'Search query must be at least 2 characters')
    .max(200, 'Search query is too long'),
  type: z.enum(['name', 'edrpou']).optional(),
});

export type SearchInput = z.infer<typeof SearchSchema>;

// ============================================================
// Generate Report Schema
// POST /api/reports/generate
// ============================================================

export const GenerateReportSchema = z.object({
  edrpou: z
    .string()
    .min(8, 'EDRPOU must be at least 8 digits')
    .max(10, 'EDRPOU must be at most 10 digits')
    .regex(/^\d+$/, 'EDRPOU must contain only digits'),
  language: z.enum(['en', 'pl', 'de']),
  guestEmail: z.string().email('Invalid email address').optional(),
});

export type GenerateReportInput = z.infer<typeof GenerateReportSchema>;

// ============================================================
// Checkout Schema
// POST /api/checkout
// ============================================================

export const CheckoutSchema = z.object({
  planId: z.enum(['single', 'starter', 'professional', 'enterprise']),
  edrpou: z
    .string()
    .min(8)
    .max(10)
    .regex(/^\d+$/)
    .optional(), // required only for single report
  language: z.enum(['en', 'pl', 'de']).optional(),
});

export type CheckoutInput = z.infer<typeof CheckoutSchema>;

// ============================================================
// Auth Schemas
// POST /api/auth/register
// ============================================================

export const RegisterSchema = z.object({
  fullName: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name is too long'),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password is too long'),
  company: z.string().max(200, 'Company name is too long').optional(),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginInput = z.infer<typeof LoginSchema>;

// ============================================================
// Contact Schema
// ============================================================

export const ContactSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name is too long'),
  email: z.string().email('Invalid email address'),
  company: z.string().max(200, 'Company name is too long').optional(),
  message: z
    .string()
    .min(10, 'Message must be at least 10 characters')
    .max(2000, 'Message is too long'),
});

export type ContactInput = z.infer<typeof ContactSchema>;
