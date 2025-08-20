import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MCP_SERVER_CONFIG } from '../constants/mcp-server.constants';

export class McpServerFactory {
  static create(config?: { name?: string; version?: string }): McpServer {
    return new McpServer({
      name: config?.name || MCP_SERVER_CONFIG.NAME,
      version: config?.version || MCP_SERVER_CONFIG.VERSION,
    });
  }
}
