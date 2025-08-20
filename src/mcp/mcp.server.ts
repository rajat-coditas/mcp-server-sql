// src/mcp/mcp.server.ts
import { McpServerFactory } from './server/mcp-server.factory';
import { ToolRegistry } from './tools/tool-registry';
import { McpServerWrapper } from './server/mcp-server-wrapper';
import { MCP_SERVER_CONFIG } from './constants/mcp-server.constants';

// Clean server creation and tool registration
const server = McpServerFactory.create({
  name: MCP_SERVER_CONFIG.NAME,
  version: MCP_SERVER_CONFIG.VERSION,
});

// Register all tools
ToolRegistry.registerAllTools(server);

// Create wrapper instance
export const mcpServer = new McpServerWrapper(server);

// Also export the server instance for direct access if needed
export { server };

// Export types for compatibility
export type { TransportType } from './constants/transport-types.enum';
