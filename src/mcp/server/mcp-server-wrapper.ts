import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import {
  TransportType,
  TransportTypes,
} from '../constants/transport-types.enum';
import { StdioTransportService } from './transport/stdio-transport.service';
import { HttpTransportService } from './transport/http-transport.service';

export class McpServerWrapper {
  private transport:
    | StdioServerTransport
    | StreamableHTTPServerTransport
    | null = null;
  private isStarted = false;
  private transportType: TransportType | null = null;
  private stdioService = new StdioTransportService();
  private httpService = new HttpTransportService();

  constructor(private server: McpServer) {}

  async startStdio(): Promise<void> {
    if (this.isStarted) {
      return;
    }

    try {
      this.transport = await this.stdioService.start(this.server);
      this.isStarted = true;
      this.transportType = TransportTypes.STDIO;
    } catch (error) {
      console.error('❌ Failed to start STDIO transport:', error);
      this.isStarted = false;
      throw error;
    }
  }

  async startHttp(): Promise<StreamableHTTPServerTransport> {
    if (this.isStarted) {
      throw new Error('Server already started');
    }

    try {
      const transport = await this.httpService.start(this.server);
      this.transport = transport;
      this.isStarted = true;
      this.transportType = TransportTypes.HTTP;
      return transport;
    } catch (error) {
      console.error('❌ Failed to start HTTP transport:', error);
      this.isStarted = false;
      throw error;
    }
  }

  async start(
    transportType: TransportType = TransportTypes.STDIO,
  ): Promise<any> {
    if (transportType === TransportTypes.STDIO) {
      return this.startStdio();
    } else {
      return this.startHttp();
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async invoke(_input: any) {
    if (!this.isStarted) {
      throw new Error('MCP server not started');
    }
    // For NestJS integration, we might need to handle this differently
    // This is a placeholder for now
    return { error: 'Direct invoke not supported in this mode' };
  }

  async handleHttpRequest(req: any, res: any, body?: any) {
    if (this.transportType !== TransportTypes.HTTP) {
      throw new Error('HTTP transport not initialized');
    }
    return this.httpService.handleRequest(req, res, body);
  }

  async close(): Promise<void> {
    try {
      if (this.transportType === TransportTypes.STDIO) {
        await this.stdioService.close();
      } else if (this.transportType === TransportTypes.HTTP) {
        await this.httpService.close();
      }
    } catch (error) {
      console.error('❌ Error closing transport:', error);
    } finally {
      this.isStarted = false;
      this.transportType = null;
      this.transport = null;
    }
  }

  getServer(): McpServer {
    return this.server;
  }

  getTransportType(): TransportType | null {
    return this.transportType;
  }

  isHttpMode(): boolean {
    return this.transportType === TransportTypes.HTTP;
  }

  isStdioMode(): boolean {
    return this.transportType === TransportTypes.STDIO;
  }

  getIsStarted(): boolean {
    return this.isStarted;
  }
}
