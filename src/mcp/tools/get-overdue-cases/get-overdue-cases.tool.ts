import { ToolNames } from '../../constants/tool-names.enum';
import { GetOverdueCasesToolConfig } from '../../config/tool-descriptions.config';
import { getOverdueCasesInputSchema } from './get-overdue-cases.schema';
import { GetOverdueCasesHandler } from './get-overdue-cases.handler';

export const getOverdueCasesTool = {
  name: ToolNames.GET_OVERDUE_CASES,
  title: GetOverdueCasesToolConfig.TITLE,
  description: GetOverdueCasesToolConfig.DESCRIPTION,
  inputSchema: getOverdueCasesInputSchema,
  handler: GetOverdueCasesHandler.handle.bind(GetOverdueCasesHandler),
};
