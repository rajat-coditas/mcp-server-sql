import { z } from 'zod';

export const getCaseDataInputSchema = {
  case_id: z
    .string()
    .describe('The unique case ID to fetch data for (e.g., CASE-001)'),
};

export const getCaseDataParamsSchema = z.object({
  case_id: z.string().min(1, 'Case ID is required'),
});

export type GetCaseDataParams = z.infer<typeof getCaseDataParamsSchema>;
