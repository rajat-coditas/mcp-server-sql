import { GetCaseDataParams } from './get-case-data.schema';
import { getCaseRepository } from '../../repositories/case-repository.factory';
import { CaseResult } from '../../types/case.types';

export class GetCaseDataHandler {
  static async handle(params: GetCaseDataParams): Promise<CaseResult> {
    const { case_id } = params;

    try {
      const caseRepository = getCaseRepository();
      const caseData = await caseRepository.findById(case_id);

      if (!caseData) {
        return {
          success: false,
          error: `Case with ID '${case_id}' not found`,
          case_id,
        };
      }

      return {
        success: true,
        case_id,
        data: caseData,
        message: `Case data retrieved successfully for case: ${case_id}`,
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to retrieve case data: ${error.message}`,
        case_id,
      };
    }
  }
}
