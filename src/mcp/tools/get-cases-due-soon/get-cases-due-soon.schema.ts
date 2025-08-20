import { z } from 'zod';

export const getCasesDueSoonInputSchema = {
  hours: z
    .number()
    .describe(
      'Number of hours from now to check for upcoming due cases (e.g., 24, 48, 72)',
    ),
  date_field: z
    .enum(['revDue', 'requestedDue', 'clientDue'])
    .optional()
    .describe('Which date field to check (default: revDue)'),
  limit: z
    .number()
    .optional()
    .describe('Optional limit on number of results to return'),
};

export const getCasesDueSoonParamsSchema = z.object({
  hours: z.number().positive(),
  date_field: z.enum(['revDue', 'requestedDue', 'clientDue']).default('revDue'),
  limit: z.number().positive().optional(),
});

export type GetCasesDueSoonParams = z.infer<typeof getCasesDueSoonParamsSchema>;
