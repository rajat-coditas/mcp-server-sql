export interface CaseDto {
  id: string;
  claimantName: string;
  insuredName: string;
  licenseState: string;
  requestedDueDate: Date;
  TATCode: string;
  reviewType: string;
  questionsForReview: string;
  caseCategory: string;
  clientCode: string;
  instructionsForReview: string;
  caseNotes: string;
  phoneConsultType: string;
  sameStateReviewRequired: boolean;
  urgent: boolean;
  claimantState: string;
  planType: string;
  fundedType: string;
  sameStateReviewRequired_1: boolean;
  appealLevel: string;
  consultNotes: string;
  consultProviderName: string;
  consultProviderPhoneNumber: string;
  consultDateTime: string;
  consultTimeZone: string;
  documentationPages: number;
  reviewPhase: string;
  clientName: string;
  clientNotes: string;
  internalHandlingNotes: string;
  dos?: string;
  status?: string;
  priority?: string;
  assignedReviewer?: string;
  planStateOfIssue?: string;
  stateLicense?: string;
  primaryCPTCode?: string;
  reviewCategory?: string;
  reviewLevel?: string;
  requester?: string;
  lob?: string;
  revDue?: string;
  clientDue?: string;
  reviewersInstructionsTemplate?: string;
  additionalInstructions?: string;
  selectReviewerQuestionTemplate?: string;
  services?: string;
  createdDate?: string;
  lastUpdated?: string;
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
