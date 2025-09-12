export interface CaseDto {
  id: string;
  claimantName: string;
  reviewType: string;
  insuredName: string;
  planType: string;
  planFundedType: string;
  planStateOfIssue: string;
  stateLicense: string;
  tat: string;
  primaryCPTCode: string;
  reviewCategory: string;
  reviewLevel: string;
  requester: string;
  reviewPhase: string;
  lob: string;
  clientNotes: string;
  clientCode: string;
  claimantState: string;
  revDue: string;
  requestedDue: string;
  clientDue: string;
  questionsForReview: string[];
  reviewersInstructionsTemplate: string;
  additionalInstructions: string;
  selectReviewerQuestionTemplate: string;
  services: string;
  dos: string;
  p2p: string;
  clientSpecificNotes: string;
  caseNotes: string;
  numberOfQuestions: number;
  numberOfPages: number;
  p2pRequirements: string;
  summary: string;
  status: string;
  priority: string;
  assignedReviewer: string;
  createdDate: string;
  lastUpdated: string;
}

export interface CaseSearchResult {
  success: boolean;
  results: CaseDto[];
  total: number;
  message?: string;
  error?: string;
}

export interface CaseFieldsResult {
  content: [
    {
      type: string,
      data: {
        success: boolean;
        case_id: string;
        data: Partial<CaseDto>;
        fields_returned?: string[];
        fields_not_found?: string[];
        message?: string;
        error?: string;
      }
    }
  ]
}

export interface CaseResult {
  success: boolean;
  case_id: string;
  data?: CaseDto;
  message?: string;
  error?: string;
}

export interface OverdueCaseDto extends CaseDto {
  due_date: string;
  hours_overdue: number;
  days_overdue: number;
}

export interface DueSoonCaseDto extends CaseDto {
  due_date: string;
  hours_until_due: number;
  days_until_due: number;
}

export type DateField = 'revDue' | 'requestedDue' | 'clientDue';
export type CaseStatus = 'Under Review' | 'Approved' | 'Pending P2P' | string;
export type CasePriority = 'Standard' | 'Urgent' | string;
