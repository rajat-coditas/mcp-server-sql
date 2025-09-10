import { Injectable } from '@nestjs/common';
import { McpDatabaseService } from '../database/mcp-database.service';
import { MysqlCaseRepository } from './mysql-case.repository';

@Injectable()
export class CaseRepositoryService extends MysqlCaseRepository {
  constructor(mySqlpDb: McpDatabaseService) {
    super(mySqlpDb);
  }
}
