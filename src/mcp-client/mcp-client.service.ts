import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class McpClientService {
  private readonly logger = new Logger(McpClientService.name);
  private sessionId: string | null = null;
  private requestId = 1;
  private readonly protocolVersion = '2024-11-05';
  private readonly mcpServerUrl: string;

  constructor() {
    this.mcpServerUrl = process.env.MCP_SERVER_URL || 'http://localhost:3300';
  }

  private async sendRequest(method: string, params?: any): Promise<any> {
    const request = {
      jsonrpc: '2.0',
      id: this.requestId++,
      method,
      ...(params && { params }),
    };

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    };

    // Add session ID and protocol version for non-initialization requests
    if (method !== 'initialize') {
      if (this.sessionId) {
        headers['mcp-session-id'] = this.sessionId;
      }
      headers['mcp-protocol-version'] = this.protocolVersion;
    }

    this.logger.debug(`Sending MCP request: ${method}`, request);

    try {
      const response = await fetch(`${this.mcpServerUrl}/mcp`, {
        method: 'POST',
        headers,
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `HTTP ${response.status}: ${response.statusText}\n${errorText}`,
        );
      }

      // Check for session ID in response headers
      const responseSessionId = response.headers.get('mcp-session-id');
      if (responseSessionId) {
        this.sessionId = responseSessionId;
        this.logger.debug(`Session ID received: ${this.sessionId}`);
      }

      // Handle both JSON and SSE responses
      const contentType = response.headers.get('content-type');

      if (contentType?.includes('text/event-stream')) {
        return this.handleSSEResponse(response);
      } else {
        const result = await response.json();
        if (result.error) {
          throw new Error(
            `JSON-RPC Error ${result.error.code}: ${result.error.message}`,
          );
        }
        return result.result;
      }
    } catch (error) {
      this.logger.error(`MCP request failed: ${error.message}`);
      throw error;
    }
  }

  private async handleSSEResponse(response: Response): Promise<any> {
    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No response body available');
    }

    const decoder = new TextDecoder();
    let buffer = '';
    let result: any = null;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              return result;
            }

            try {
              const jsonData = JSON.parse(data);
              if (jsonData.error) {
                throw new Error(
                  `JSON-RPC Error ${jsonData.error.code}: ${jsonData.error.message}`,
                );
              }
              result = jsonData.result;
            } catch {
              this.logger.warn('Failed to parse SSE data:', data);
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }

    return result;
  }

  async initializeSession(): Promise<any> {
    this.logger.log('Initializing MCP session...');

    const result = await this.sendRequest('initialize', {
      protocolVersion: this.protocolVersion,
      capabilities: { tools: {} },
      clientInfo: {
        name: 'nest-mcp-client',
        version: '1.0.0',
      },
    });

    this.logger.log('MCP session initialized successfully');
    return {
      sessionId: this.sessionId,
      serverInfo: result,
      protocolVersion: this.protocolVersion,
    };
  }

  async listTools(): Promise<any> {
    this.logger.log('Listing available MCP tools...');

    if (!this.sessionId) {
      this.logger.warn('No active session, initializing...');
      await this.initializeSession();
    }

    const result = await this.sendRequest('tools/list');
    this.logger.log(`Found ${result.tools?.length || 0} available tools`);

    return result;
  }

  async callTool(name: string, toolArguments: any): Promise<any> {
    this.logger.log(`Calling MCP tool: ${name}`);

    if (!this.sessionId) {
      this.logger.warn('No active session, initializing...');
      await this.initializeSession();
    }

    const result = await this.sendRequest('tools/call', {
      name,
      arguments: toolArguments,
    });

    this.logger.log(`Tool ${name} executed successfully`);
    return result;
  }

  async cleanupSession(): Promise<void> {
    this.logger.log('Cleaning up MCP session...');

    // If we have an active session, try to send a reset request to the server
    if (this.sessionId) {
      try {
        await this.sendResetRequest();
      } catch (error) {
        this.logger.warn(
          'Failed to send reset request to server:',
          error.message,
        );
        // Continue with local cleanup even if server reset fails
      }
    }

    this.sessionId = null;
    this.requestId = 1;
  }

  private async sendResetRequest(): Promise<void> {
    try {
      // Send a custom reset request to the server
      const response = await fetch(
        `${this.mcpServerUrl}/mcp-client/reset-server-session`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'mcp-session-id': this.sessionId || '',
          },
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      this.logger.debug('Server session reset successfully');
    } catch (error) {
      this.logger.error('Failed to reset server session:', error.message);
      throw error;
    }
  }

  async resetServerSession(): Promise<void> {
    this.logger.log('Resetting server session state...');

    // Import the MCP service to access the server
    const { mcpServer } = await import('../mcp/mcp.server');
    const { TransportTypes } = await import(
      '../mcp/constants/transport-types.enum'
    );

    try {
      // Close and restart the server to reset its internal state
      await mcpServer.close();

      // Get the current transport type to restart with the same type
      const envTransportType = process.env.MCP_TRANSPORT || 'http';
      const transportType =
        envTransportType === 'stdio'
          ? TransportTypes.STDIO
          : TransportTypes.HTTP;
      await mcpServer.start(transportType);

      this.logger.log('Server session state reset successfully');
    } catch (error) {
      this.logger.error('Failed to reset server session state:', error.message);
      throw new Error(`Failed to reset server session: ${error.message}`);
    }
  }

  getSessionInfo(): { sessionId: string | null; isConnected: boolean } {
    return {
      sessionId: this.sessionId,
      isConnected: !!this.sessionId,
    };
  }
}
