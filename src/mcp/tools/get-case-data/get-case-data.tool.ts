import { ToolNames } from '../../constants/tool-names.enum';
import { GetCaseDataToolConfig } from '../../config/tool-descriptions.config';
import { getCaseDataInputSchema } from './get-case-data.schema';
import { GetCaseDataHandler } from './get-case-data.handler';

export const getCaseDataTool = {
  name: ToolNames.GET_CASE_DATA,
  title: GetCaseDataToolConfig.TITLE,
  description: GetCaseDataToolConfig.DESCRIPTION,
  inputSchema: getCaseDataInputSchema,
  handler: GetCaseDataHandler.handle.bind(GetCaseDataHandler),
};
