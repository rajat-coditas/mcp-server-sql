import { GetCaseFieldsParams } from './get-case-fields.schema';
import { getCaseRepository } from '../../repositories/case-repository.factory';
import { CaseFieldsResult } from '../../types/case.types';

export class GetCaseFieldsHandler {
  static async handle(params: GetCaseFieldsParams): Promise<CaseFieldsResult> {
    const { case_id, fields } = params;

    try {
      const caseRepository = getCaseRepository();
      const caseData = await caseRepository.findById(case_id);

      if (!caseData) {
        return {
          success: false,
          error: `Case with ID '${case_id}' not found`,
          case_id,
          data: {},
        };
      }

      // If no specific fields requested, return all data
      if (!fields || fields.length === 0) {
        return {
          success: true,
          case_id,
          data: caseData,
          message: `Retrieved all fields for case: ${case_id}`,
        };
      }

      // Extract only requested fields
      const filteredData: any = {};
      const availableFields: string[] = [];
      const missingFields: string[] = [];

      fields.forEach((field) => {
        if (caseData.hasOwnProperty(field)) {
          filteredData[field] = caseData[field as keyof typeof caseData];
          availableFields.push(field);
        } else {
          missingFields.push(field);
        }
      });

      return {
        success: true,
        case_id,
        data: filteredData,
        fields_returned: availableFields,
        fields_not_found: missingFields,
        message: `Retrieved ${availableFields.length} field(s) for case: ${case_id}`,
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to retrieve case fields: ${error.message}`,
        case_id,
        data: {},
      };
    }
  }
}
