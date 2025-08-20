import { ToolNames } from '../../constants/tool-names.enum';
import { GetCaseFieldsToolConfig } from '../../config/tool-descriptions.config';
import { getCaseFieldsInputSchema } from './get-case-fields.schema';
import { GetCaseFieldsHandler } from './get-case-fields.handler';

export const getCaseFieldsTool = {
  name: ToolNames.GET_CASE_FIELDS,
  title: GetCaseFieldsToolConfig.TITLE,
  description: GetCaseFieldsToolConfig.DESCRIPTION,
  inputSchema: getCaseFieldsInputSchema,
  handler: GetCaseFieldsHandler.handle.bind(GetCaseFieldsHandler),
};
