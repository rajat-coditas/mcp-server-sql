import { Injectable } from '@nestjs/common';
import { ICaseRepository } from './case.repository.interface';
import {
  CaseDto,
  DateField,
  CaseStatus,
  OverdueCaseDto,
  DueSoonCaseDto,
} from '../types/case.types';
import { JsonDatabaseService } from '../database/json-database.service';

@Injectable()
export class JsonCaseRepository implements ICaseRepository {
  constructor(private readonly jsonDb: JsonDatabaseService) {}

  async findById(caseId: string): Promise<CaseDto | null> {
    try {
      const caseData = await this.jsonDb.getCaseById(caseId);
      return this.mapToDto(caseId, caseData);
    } catch (error) {
      if (error.message.includes('not found')) {
        return null;
      }
      throw new Error(`Failed to find case by ID: ${error.message}`);
    }
  }

  async findAll(): Promise<CaseDto[]> {
    try {
      const allCases = this.jsonDb.getAllCases();
      return Object.entries(allCases).map(([id, data]) =>
        this.mapToDto(id, data),
      );
    } catch (error) {
      throw new Error(`Failed to find all cases: ${error.message}`);
    }
  }

  async create(caseData: Partial<CaseDto>): Promise<CaseDto> {
    try {
      const caseId = caseData.id || this.generateCaseId();
      const fullCaseData = {
        ...caseData,
        id: caseId,
        createdDate: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
      };

      this.jsonDb.addCase(caseId, fullCaseData);
      return this.mapToDto(caseId, fullCaseData);
    } catch (error) {
      throw new Error(`Failed to create case: ${error.message}`);
    }
  }

  async update(caseId: string, updateData: Partial<CaseDto>): Promise<CaseDto> {
    try {
      const updatedData = {
        ...updateData,
        lastUpdated: new Date().toISOString(),
      };

      this.jsonDb.updateCase(caseId, updatedData);
      const updatedCase = await this.findById(caseId);
      if (!updatedCase) {
        throw new Error(`Case ${caseId} not found after update`);
      }
      return updatedCase;
    } catch (error) {
      throw new Error(`Failed to update case: ${error.message}`);
    }
  }

  async delete(caseId: string): Promise<void> {
    try {
      this.jsonDb.deleteCase(caseId);
    } catch (error) {
      throw new Error(`Failed to delete case: ${error.message}`);
    }
  }

  async findByStatus(status: CaseStatus, limit?: number): Promise<CaseDto[]> {
    try {
      const allCases = await this.findAll();
      let results = allCases.filter((caseData) => caseData.status === status);

      return limit ? results.slice(0, limit) : results;
    } catch (error) {
      throw new Error(`Failed to find cases by status: ${error.message}`);
    }
  }

  async findByReviewer(
    reviewerName: string,
    status?: CaseStatus,
  ): Promise<CaseDto[]> {
    try {
      const allCases = await this.findAll();
      let results = allCases.filter(
        (caseData) => caseData.assignedReviewer === reviewerName,
      );

      if (status) {
        results = results.filter((caseData) => caseData.status === status);
      }

      return results;
    } catch (error) {
      throw new Error(`Failed to find cases by reviewer: ${error.message}`);
    }
  }

  async findByReviewType(
    reviewType: string,
    status?: CaseStatus,
  ): Promise<CaseDto[]> {
    try {
      const allCases = await this.findAll();
      let results = allCases.filter(
        (caseData) => caseData.reviewType === reviewType,
      );

      if (status) {
        results = results.filter((caseData) => caseData.status === status);
      }

      return results;
    } catch (error) {
      throw new Error(`Failed to find cases by review type: ${error.message}`);
    }
  }

  async findByPriority(priority: string): Promise<CaseDto[]> {
    try {
      const allCases = await this.findAll();
      return allCases.filter((caseData) => caseData.priority === priority);
    } catch (error) {
      throw new Error(`Failed to find cases by priority: ${error.message}`);
    }
  }

  async findOverdue(
    dateField: DateField,
    limit?: number,
  ): Promise<OverdueCaseDto[]> {
    try {
      const allCases = await this.findAll();
      const now = new Date();
      const overdueCases: OverdueCaseDto[] = [];

      for (const caseData of allCases) {
        const dueDateString = caseData[dateField];
        if (dueDateString) {
          const dueDate = new Date(dueDateString);
          if (dueDate < now) {
            const hoursOverdue = Math.floor(
              (now.getTime() - dueDate.getTime()) / (1000 * 60 * 60),
            );
            overdueCases.push({
              ...caseData,
              due_date: dueDateString,
              hours_overdue: hoursOverdue,
              days_overdue: Math.floor(hoursOverdue / 24),
            });
          }
        }
      }

      // Sort by most overdue first
      overdueCases.sort((a, b) => b.hours_overdue - a.hours_overdue);

      return limit ? overdueCases.slice(0, limit) : overdueCases;
    } catch (error) {
      throw new Error(`Failed to find overdue cases: ${error.message}`);
    }
  }

  async findDueSoon(
    hours: number,
    dateField: DateField,
    limit?: number,
  ): Promise<DueSoonCaseDto[]> {
    try {
      const allCases = await this.findAll();
      const now = new Date();
      const targetTime = new Date(now.getTime() + hours * 60 * 60 * 1000);
      const dueSoonCases: DueSoonCaseDto[] = [];

      for (const caseData of allCases) {
        const dueDateString = caseData[dateField];
        if (dueDateString) {
          const dueDate = new Date(dueDateString);
          if (dueDate > now && dueDate <= targetTime) {
            const hoursUntilDue = Math.floor(
              (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60),
            );
            dueSoonCases.push({
              ...caseData,
              due_date: dueDateString,
              hours_until_due: hoursUntilDue,
              days_until_due: Math.floor(hoursUntilDue / 24),
            });
          }
        }
      }

      // Sort by soonest due first
      dueSoonCases.sort((a, b) => a.hours_until_due - b.hours_until_due);

      return limit ? dueSoonCases.slice(0, limit) : dueSoonCases;
    } catch (error) {
      throw new Error(`Failed to find cases due soon: ${error.message}`);
    }
  }

  async findByDateRange(
    dateField: DateField,
    startDate: Date,
    endDate: Date,
  ): Promise<CaseDto[]> {
    try {
      const allCases = await this.findAll();
      return allCases.filter((caseData) => {
        const dateString = caseData[dateField];
        if (dateString) {
          const date = new Date(dateString);
          return date >= startDate && date <= endDate;
        }
        return false;
      });
    } catch (error) {
      throw new Error(`Failed to find cases by date range: ${error.message}`);
    }
  }

  async search(searchTerm: string, limit?: number): Promise<CaseDto[]> {
    try {
      const results = this.jsonDb.searchCases(searchTerm);
      const mappedResults = results.map((data, index) =>
        this.mapToDto(`search-${index}`, data),
      );

      return limit ? mappedResults.slice(0, limit) : mappedResults;
    } catch (error) {
      throw new Error(`Failed to search cases: ${error.message}`);
    }
  }

  async findByCriteria(
    criteria: Partial<CaseDto>,
    limit?: number,
  ): Promise<CaseDto[]> {
    try {
      const allCases = await this.findAll();
      let results = allCases.filter((caseData) => {
        return Object.entries(criteria).every(([key, value]) => {
          return caseData[key as keyof CaseDto] === value;
        });
      });

      return limit ? results.slice(0, limit) : results;
    } catch (error) {
      throw new Error(`Failed to find cases by criteria: ${error.message}`);
    }
  }

  async getStatusCounts(): Promise<Record<string, number>> {
    try {
      const allCases = await this.findAll();
      const counts: Record<string, number> = {};

      for (const caseData of allCases) {
        const status = caseData.status;
        counts[status] = (counts[status] || 0) + 1;
      }

      return counts;
    } catch (error) {
      throw new Error(`Failed to get status counts: ${error.message}`);
    }
  }

  async getReviewerWorkload(): Promise<Record<string, number>> {
    try {
      const allCases = await this.findAll();
      const workload: Record<string, number> = {};

      for (const caseData of allCases) {
        const reviewer = caseData.assignedReviewer;
        workload[reviewer] = (workload[reviewer] || 0) + 1;
      }

      return workload;
    } catch (error) {
      throw new Error(`Failed to get reviewer workload: ${error.message}`);
    }
  }

  async getCaseStatistics(): Promise<{
    total: number;
    byStatus: Record<string, number>;
    byPriority: Record<string, number>;
    byReviewType: Record<string, number>;
  }> {
    try {
      const allCases = await this.findAll();
      const byStatus: Record<string, number> = {};
      const byPriority: Record<string, number> = {};
      const byReviewType: Record<string, number> = {};

      for (const caseData of allCases) {
        // Count by status
        byStatus[caseData.status] = (byStatus[caseData.status] || 0) + 1;

        // Count by priority
        byPriority[caseData.priority] =
          (byPriority[caseData.priority] || 0) + 1;

        // Count by review type
        byReviewType[caseData.reviewType] =
          (byReviewType[caseData.reviewType] || 0) + 1;
      }

      return {
        total: allCases.length,
        byStatus,
        byPriority,
        byReviewType,
      };
    } catch (error) {
      throw new Error(`Failed to get case statistics: ${error.message}`);
    }
  }

  private mapToDto(id: string, data: any): CaseDto {
    return {
      id,
      ...data,
    } as CaseDto;
  }

  private generateCaseId(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `CASE${timestamp}${random}`;
  }
}
