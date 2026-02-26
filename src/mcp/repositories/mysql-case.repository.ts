import { Injectable } from '@nestjs/common';
import { ICaseRepository } from './case.repository.interface';
import {
  CaseDto,
  CaseStatus,
  DateField,
  DueSoonCaseDto,
  OverdueCaseDto,
} from '../types/case.types';
import { McpDatabaseService } from '../database/mcp-database.service';

@Injectable()
export class MysqlCaseRepository implements Partial<ICaseRepository> {
  constructor(private readonly mySqlDb: McpDatabaseService) {}

  async findById(caseId: string): Promise<CaseDto | null> {
    try {
      const caseData = await this.mySqlDb.getCaseById(caseId);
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
      const allCases = await this.mySqlDb.getAllCases();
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

      await this.mySqlDb.addCase(caseId, fullCaseData);
      return this.mapToDto(caseId, fullCaseData);
    } catch (error) {
      throw new Error(`Failed to create case: ${error.message}`);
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
