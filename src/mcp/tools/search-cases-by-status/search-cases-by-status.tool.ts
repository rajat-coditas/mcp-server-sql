import { ToolNames } from '../../constants/tool-names.enum';
import { SearchCasesByStatusToolConfig } from '../../config/tool-descriptions.config';
import { searchCasesByStatusInputSchema } from './search-cases-by-status.schema';
import { SearchCasesByStatusHandler } from './search-cases-by-status.handler';

export const searchCasesByStatusTool = {
  name: ToolNames.SEARCH_CASES_BY_STATUS,
  title: SearchCasesByStatusToolConfig.TITLE,
  description: SearchCasesByStatusToolConfig.DESCRIPTION,
  inputSchema: searchCasesByStatusInputSchema,
  handler: SearchCasesByStatusHandler.handle.bind(SearchCasesByStatusHandler),
};
