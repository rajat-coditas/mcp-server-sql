import { z } from 'zod';

export const getOverdueCasesInputSchema = {
  date_field: z
    .enum(['revDue', 'requestedDue', 'clientDue'])
    .describe(
      'Which date field to check for overdue cases (revDue, requestedDue, or clientDue)',
    ),
  limit: z
    .number()
    .optional()
    .describe('Optional limit on number of results to return'),
};

export const getOverdueCasesParamsSchema = z.object({
  date_field: z.enum(['revDue', 'requestedDue', 'clientDue']),
  limit: z.number().positive().optional(),
});

export type GetOverdueCasesParams = z.infer<typeof getOverdueCasesParamsSchema>;
