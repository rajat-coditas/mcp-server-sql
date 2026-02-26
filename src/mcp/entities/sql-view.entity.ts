import { ViewEntity, ViewColumn } from "typeorm";

@ViewEntity({
  schema: "casedb",          // your DB schema
  name: "cases_mcp_view",    // the view name in MySQL
})
export class CasesMcpView {
  @ViewColumn()
  id: number;

  @ViewColumn()
  claimantName: string;

  @ViewColumn()
  insuredName: string;

  @ViewColumn()
  licenseState: string;

  @ViewColumn()
  requestedDueDate: Date;

  @ViewColumn()
  TATCode: string;

  @ViewColumn()
  reviewType: string;

  @ViewColumn()
  questionsForReview: string;

  @ViewColumn()
  caseCategory: string;

  @ViewColumn()
  clientCode: string;

  @ViewColumn()
  instructionsForReview: string;

  @ViewColumn()
  caseNotes: string;

  @ViewColumn()
  phoneConsultType: string;

  @ViewColumn()
  sameStateReviewRequired: boolean;

  @ViewColumn()
  urgent: boolean;

  @ViewColumn()
  claimantState: string;

  @ViewColumn()
  planType: string;

  @ViewColumn()
  fundedType: string;

  @ViewColumn()
  sameStateReviewRequired_1: boolean;

  @ViewColumn()
  appealLevel: string;

  @ViewColumn()
  consultNotes: string;

  @ViewColumn()
  consultProviderName: string;

  @ViewColumn()
  consultProviderPhoneNumber: string;

  @ViewColumn()
  consultDateTime: string;

  @ViewColumn()
  consultTimeZone: string;

  @ViewColumn()
  documentationPages: number;

  @ViewColumn()
  reviewPhase: string;

  @ViewColumn()
  clientName: string;

  @ViewColumn()
  clientNotes: string;

  @ViewColumn()
  internalHandlingNotes: string;

  // @ViewColumn()
  // dos?: string;

  // @ViewColumn()
  // status?: string;

  // @ViewColumn()
  // priority?: string;

  // @ViewColumn()
  // assignedReviewer?: string;

  // @ViewColumn()
  // planStateOfIssue?: string;

  // @ViewColumn()
  // stateLicense?: string;

  // @ViewColumn()
  // primaryCPTCode?: string;

  // @ViewColumn()
  // reviewCategory?: string;

  // @ViewColumn()
  // reviewLevel?: string;

  // @ViewColumn()
  // requester?: string;

  // @ViewColumn()
  // lob?: string;

  // @ViewColumn()
  // revDue?: string;

  // @ViewColumn()
  // clientDue?: string;

  // @ViewColumn()
  // reviewersInstructionsTemplate?: string;

  // @ViewColumn()
  // additionalInstructions?: string;

  // @ViewColumn()
  // selectReviewerQuestionTemplate?: string;

  // @ViewColumn()
  // services?: string;

  // @ViewColumn()
  // createdDate?: string;    

  // @ViewColumn()
  // lastUpdated?: string;
}
