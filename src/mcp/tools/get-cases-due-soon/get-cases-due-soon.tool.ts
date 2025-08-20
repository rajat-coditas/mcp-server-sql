import { ToolNames } from '../../constants/tool-names.enum';
import { GetCasesDueSoonToolConfig } from '../../config/tool-descriptions.config';
import { getCasesDueSoonInputSchema } from './get-cases-due-soon.schema';
import { GetCasesDueSoonHandler } from './get-cases-due-soon.handler';

export const getCasesDueSoonTool = {
  name: ToolNames.GET_CASES_DUE_SOON,
  title: GetCasesDueSoonToolConfig.TITLE,
  description: GetCasesDueSoonToolConfig.DESCRIPTION,
  inputSchema: getCasesDueSoonInputSchema,
  handler: GetCasesDueSoonHandler.handle.bind(GetCasesDueSoonHandler),
};
