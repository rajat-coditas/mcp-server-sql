export const GetCaseDataToolConfig = {
  TITLE: 'Get Case Data by Case ID',
  DESCRIPTION:
    'Fetch all case-related data from JSON database based on the provided case ID',
} as const;

export const GetCaseFieldsToolConfig = {
  TITLE: 'Get Specific Case Fields',
  DESCRIPTION:
    'Fetch specific fields from a case by case ID. If no fields are specified, returns all case data',
} as const;

export const SearchCasesByStatusToolConfig = {
  TITLE: 'Search Cases by Status',
  DESCRIPTION:
    'Find all cases that match a specific status (e.g., Under Review, Approved, Pending P2P)',
} as const;

export const GetOverdueCasesToolConfig = {
  TITLE: 'Get Overdue Cases',
  DESCRIPTION:
    'Find all cases that are past their due dates for specified date field (revDue, requestedDue, clientDue)',
} as const;

export const GetCasesDueSoonToolConfig = {
  TITLE: 'Get Cases Due Soon',
  DESCRIPTION:
    'Find all cases that are due within a specified number of hours from now',
} as const;
