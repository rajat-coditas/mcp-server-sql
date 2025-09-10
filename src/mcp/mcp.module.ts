// src/mcp/mcp.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { McpService } from './mcp.service';
import { McpDatabaseService } from './database/mcp-database.service';
import { CaseRepositoryService } from './repositories/case.repository.service';
import { ToolsService } from './tools/tools.service';
import { CasesMcpView } from './entities/sql-view.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CasesMcpView])],
  providers: [
    McpService,
    McpDatabaseService,
    CaseRepositoryService,
    ToolsService,
  ],
  exports: [
    McpService,
    McpDatabaseService,
    CaseRepositoryService,
    ToolsService,
  ],
})
export class McpModule {}
