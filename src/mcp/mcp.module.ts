// src/mcp/mcp.module.ts
import { Module } from '@nestjs/common';
import { McpService } from './mcp.service';
import { JsonDatabaseService } from './database/json-database.service';
import { CaseRepositoryService } from './repositories/case.repository.service';
import { ToolsService } from './tools/tools.service';

@Module({
  providers: [
    McpService,
    JsonDatabaseService,
    CaseRepositoryService,
    ToolsService,
  ],
  exports: [
    McpService,
    JsonDatabaseService,
    CaseRepositoryService,
    ToolsService,
  ],
})
export class McpModule {}
