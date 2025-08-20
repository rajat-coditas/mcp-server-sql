import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { randomUUID } from 'node:crypto';
import { MCP_SERVER_CONFIG } from '../../constants/mcp-server.constants';

export class HttpTransportService {
  private transport: StreamableHTTPServerTransport | null = null;

  async start(server: McpServer): Promise<StreamableHTTPServerTransport> {
    const port = process.env.PORT || MCP_SERVER_CONFIG.DEFAULT_PORT;
    const allowedHosts = [
      ...MCP_SERVER_CONFIG.ALLOWED_HOSTS,
      `localhost:${port}`,
      `127.0.0.1:${port}`,
    ];

    this.transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: () => randomUUID(),
      onsessioninitialized: (sessionId) => {
        console.log(`HTTP session initialized: ${sessionId}`);
      },
      // Enable DNS rebinding protection for security
      enableDnsRebindingProtection: true,
      allowedHosts,
    });

    await server.connect(this.transport);
    console.log('✅ MCP server started with HTTP transport');

    return this.transport;
  }

  async close(): Promise<void> {
    if (this.transport) {
      try {
        await this.transport.close();
        console.log('✅ HTTP transport closed successfully');
      } catch (error) {
        console.error('❌ Error closing HTTP transport:', error);
      }
      this.transport = null;
    }
  }

  async handleRequest(req: any, res: any, body?: any) {
    if (!this.transport) {
      throw new Error('HTTP transport not initialized');
    }
    try {
      return this.transport.handleRequest(req, res, body);
    } catch (error) {
      console.error('❌ Error handling HTTP request:', error);
      res.status(500).json({
        error: 'Internal server error',
      });
    }
  }

  getTransport(): StreamableHTTPServerTransport | null {
    return this.transport;
  }
}
