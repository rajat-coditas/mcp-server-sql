import { GetCasesDueSoonParams } from './get-cases-due-soon.schema';
import { getCaseRepository } from '../../repositories/case-repository.factory';

export class GetCasesDueSoonHandler {
  static async handle(params: GetCasesDueSoonParams): Promise<any> {
    const { hours, date_field = 'revDue', limit } = params;

    try {
      const caseRepository = getCaseRepository();
      const dueSoonCases = await caseRepository.findDueSoon(
        hours,
        date_field,
        limit,
      );
      const now = new Date();
      const targetTime = new Date(now.getTime() + hours * 60 * 60 * 1000);

      return {
        success: true,
        date_field_checked: date_field,
        hours_threshold: hours,
        current_time: now.toISOString(),
        target_time: targetTime.toISOString(),
        total_due_soon: dueSoonCases.length,
        results_returned: dueSoonCases.length,
        results: dueSoonCases,
        message: `Found ${dueSoonCases.length} case(s) due within ${hours} hours based on ${date_field}`,
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to get cases due soon: ${error.message}`,
        hours_threshold: hours,
        date_field_checked: date_field,
        results: [],
      };
    }
  }
}
