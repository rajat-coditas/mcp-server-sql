import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

export class StdioTransportService {
  private transport: StdioServerTransport | null = null;

  async start(server: McpServer): Promise<StdioServerTransport> {
    this.transport = new StdioServerTransport();

    // Add error handling for the transport
    this.transport.onclose = () => {
      console.error('📡 STDIO transport connection closed');
    };

    this.transport.onerror = (error) => {
      console.error('❌ STDIO transport error:', error);
    };

    await server.connect(this.transport);
    console.error('✅ MCP server connected with stdio transport');

    return this.transport;
  }

  async close(): Promise<void> {
    if (this.transport) {
      try {
        await this.transport.close();
        console.error('✅ STDIO transport closed successfully');
      } catch (error) {
        console.error('❌ Error closing STDIO transport:', error);
      }
      this.transport = null;
    }
  }

  getTransport(): StdioServerTransport | null {
    return this.transport;
  }
}
