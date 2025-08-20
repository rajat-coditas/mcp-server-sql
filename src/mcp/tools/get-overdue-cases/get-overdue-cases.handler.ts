import { GetOverdueCasesParams } from './get-overdue-cases.schema';
import { getCaseRepository } from '../../repositories/case-repository.factory';

export class GetOverdueCasesHandler {
  static async handle(params: GetOverdueCasesParams): Promise<any> {
    const { date_field, limit } = params;

    try {
      const caseRepository = getCaseRepository();
      const overdueCases = await caseRepository.findOverdue(date_field, limit);
      const now = new Date();

      return {
        success: true,
        date_field_checked: date_field,
        current_time: now.toISOString(),
        total_overdue: overdueCases.length,
        results_returned: overdueCases.length,
        results: overdueCases,
        message: `Found ${overdueCases.length} case(s) overdue based on ${date_field}`,
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to get overdue cases: ${error.message}`,
        date_field_checked: date_field,
        results: [],
      };
    }
  }
}
