import { z } from 'zod';

export const getCaseFieldsInputSchema = {
  case_id: z
    .string()
    .describe('The unique case ID to fetch data for (e.g., CASE1001)'),
  fields: z
    .array(z.string())
    .optional()
    .describe(
      'Optional array of specific field names to retrieve. If not provided, returns all fields',
    ),
};

export const getCaseFieldsParamsSchema = z.object({
  case_id: z.string().min(1, 'Case ID is required'),
  fields: z.array(z.string()).optional(),
});

export type GetCaseFieldsParams = z.infer<typeof getCaseFieldsParamsSchema>;
