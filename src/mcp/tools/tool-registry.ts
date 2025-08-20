import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getCaseDataTool } from './get-case-data/get-case-data.tool';
import { getCaseFieldsTool } from './get-case-fields/get-case-fields.tool';
import { searchCasesByStatusTool } from './search-cases-by-status/search-cases-by-status.tool';
import { getOverdueCasesTool } from './get-overdue-cases/get-overdue-cases.tool';
import { getCasesDueSoonTool } from './get-cases-due-soon/get-cases-due-soon.tool';

export class ToolRegistry {
  static registerAllTools(server: McpServer): void {
    // Register get case data tool
    server.registerTool(
      getCaseDataTool.name,
      {
        title: getCaseDataTool.title,
        description: getCaseDataTool.description,
        inputSchema: getCaseDataTool.inputSchema,
      },
      getCaseDataTool.handler,
    );

    // Register get case fields tool
    server.registerTool(
      getCaseFieldsTool.name,
      {
        title: getCaseFieldsTool.title,
        description: getCaseFieldsTool.description,
        inputSchema: getCaseFieldsTool.inputSchema,
      },
      getCaseFieldsTool.handler,
    );

    // Register search cases by status tool
    server.registerTool(
      searchCasesByStatusTool.name,
      {
        title: searchCasesByStatusTool.title,
        description: searchCasesByStatusTool.description,
        inputSchema: searchCasesByStatusTool.inputSchema,
      },
      searchCasesByStatusTool.handler,
    );

    // Register get overdue cases tool
    server.registerTool(
      getOverdueCasesTool.name,
      {
        title: getOverdueCasesTool.title,
        description: getOverdueCasesTool.description,
        inputSchema: getOverdueCasesTool.inputSchema,
      },
      getOverdueCasesTool.handler,
    );

    // Register get cases due soon tool
    server.registerTool(
      getCasesDueSoonTool.name,
      {
        title: getCasesDueSoonTool.title,
        description: getCasesDueSoonTool.description,
        inputSchema: getCasesDueSoonTool.inputSchema,
      },
      getCasesDueSoonTool.handler,
    );

    console.log('✅ All MCP tools registered successfully');
  }
}
