// src/mcp/mcp.service.ts
import { Injectable } from '@nestjs/common';
import { mcpServer, TransportType } from './mcp.server';

@Injectable()
export class McpService {
  // async onModuleInit() {
  //   // Default to stdio transport for NestJS integration
  //   await mcpServer.start('stdio');
  //   console.log('✅ MCP server started with stdio transport');
  // }

  async startWithTransport(transportType: TransportType) {
    await mcpServer.start(transportType);
    console.log(`✅ MCP server started with ${transportType} transport`);
  }

  async handle(input: any) {
    return await mcpServer.invoke(input);
  }

  async handleHttpRequest(req: any, res: any, body?: any) {
    if (!mcpServer.isHttpMode()) {
      throw new Error('MCP server is not in HTTP mode');
    }
    return await mcpServer.handleHttpRequest(req, res, body);
  }

  isHttpMode() {
    return mcpServer.isHttpMode();
  }

  isStdioMode() {
    return mcpServer.isStdioMode();
  }

  getTransportType() {
    return mcpServer.getTransportType();
  }
}
