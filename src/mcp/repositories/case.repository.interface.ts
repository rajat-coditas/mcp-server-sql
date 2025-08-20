import {
  CaseDto,
  DateField,
  CaseStatus,
  OverdueCaseDto,
  DueSoonCaseDto,
} from '../types/case.types';

export interface ICaseRepository {
  // Basic CRUD operations
  findById(caseId: string): Promise<CaseDto | null>;
  findAll(): Promise<CaseDto[]>;
  create(caseData: Partial<CaseDto>): Promise<CaseDto>;
  update(caseId: string, updateData: Partial<CaseDto>): Promise<CaseDto>;
  delete(caseId: string): Promise<void>;

  // Search and filter operations
  findByStatus(status: CaseStatus, limit?: number): Promise<CaseDto[]>;
  findByReviewer(reviewerName: string, status?: CaseStatus): Promise<CaseDto[]>;
  findByReviewType(reviewType: string, status?: CaseStatus): Promise<CaseDto[]>;
  findByPriority(priority: string): Promise<CaseDto[]>;

  // Date-based queries
  findOverdue(dateField: DateField, limit?: number): Promise<OverdueCaseDto[]>;
  findDueSoon(
    hours: number,
    dateField: DateField,
    limit?: number,
  ): Promise<DueSoonCaseDto[]>;
  findByDateRange(
    dateField: DateField,
    startDate: Date,
    endDate: Date,
  ): Promise<CaseDto[]>;

  // Advanced search
  search(searchTerm: string, limit?: number): Promise<CaseDto[]>;
  findByCriteria(
    criteria: Partial<CaseDto>,
    limit?: number,
  ): Promise<CaseDto[]>;

  // Statistics and aggregations
  getStatusCounts(): Promise<Record<string, number>>;
  getReviewerWorkload(): Promise<Record<string, number>>;
  getCaseStatistics(): Promise<{
    total: number;
    byStatus: Record<string, number>;
    byPriority: Record<string, number>;
    byReviewType: Record<string, number>;
  }>;
}
