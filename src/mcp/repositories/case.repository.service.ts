import { Injectable } from '@nestjs/common';
import { JsonCaseRepository } from './json-case.repository';
import { JsonDatabaseService } from '../database/json-database.service';

@Injectable()
export class CaseRepositoryService extends JsonCaseRepository {
  constructor(jsonDb: JsonDatabaseService) {
    super(jsonDb);
  }
}
