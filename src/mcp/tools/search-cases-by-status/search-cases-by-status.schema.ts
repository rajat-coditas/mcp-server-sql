import { z } from 'zod';

export const searchCasesByStatusInputSchema = {
  status: z
    .string()
    .describe(
      'The status to search for (e.g., "Under Review", "Approved", "Pending P2P")',
    ),
  limit: z
    .number()
    .optional()
    .describe('Optional limit on number of results to return'),
};

export const searchCasesByStatusParamsSchema = z.object({
  status: z.string().min(1, 'Status is required'),
  limit: z.number().positive().optional(),
});

export type SearchCasesByStatusParams = z.infer<
  typeof searchCasesByStatusParamsSchema
>;
