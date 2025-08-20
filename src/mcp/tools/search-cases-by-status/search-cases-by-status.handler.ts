import { SearchCasesByStatusParams } from './search-cases-by-status.schema';
import { getCaseRepository } from '../../repositories/case-repository.factory';
import { CaseSearchResult } from '../../types/case.types';

export class SearchCasesByStatusHandler {
  static async handle(
    params: SearchCasesByStatusParams,
  ): Promise<CaseSearchResult> {
    const { status, limit } = params;

    try {
      const caseRepository = getCaseRepository();
      const results = await caseRepository.findByStatus(status, limit);

      return {
        success: true,
        results,
        total: results.length,
        message: `Found ${results.length} case(s) with status: ${status}`,
      };
    } catch (error) {
      return {
        success: false,
        results: [],
        total: 0,
        error: `Failed to search cases by status: ${error.message}`,
      };
    }
  }
}
