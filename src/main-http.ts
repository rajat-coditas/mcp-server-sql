import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { McpService } from './mcp/mcp.service';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as express from 'express';
import * as cors from 'cors';

async function bootstrapHttp() {
  // Create the NestJS app first
  const app = await NestFactory.create(AppModule);

  // Get the MCP service and start it in HTTP mode
  const mcpService = app.get(McpService);
  await mcpService.startWithTransport('http');

  // Enable CORS for browser-based clients
  app.use(
    cors({
      origin: '*', // Configure appropriately for production
      exposedHeaders: ['Mcp-Session-Id'],
      allowedHeaders: ['Content-Type', 'mcp-session-id'],
    }),
  );

  app.use(express.json());

  // Setup Swagger/OpenAPI
  const config = new DocumentBuilder()
    .setTitle('MCP Server API')
    .setDescription(
      'Model Context Protocol (MCP) Server with Client API endpoints',
    )
    .setVersion('1.0')
    .addTag(
      'MCP Client',
      'MCP Client endpoints for tool discovery and execution',
    )
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  // Add MCP HTTP endpoints
  const expressApp = app.getHttpAdapter().getInstance();

  // Handle POST requests for client-to-server communication
  expressApp.post('/mcp', async (req: any, res: any) => {
    try {
      await mcpService.handleHttpRequest(req, res, req.body);
    } catch (error) {
      console.error('Error handling MCP request:', error);
      if (!res.headersSent) {
        res.status(500).json({
          jsonrpc: '2.0',
          error: {
            code: -32603,
            message: 'Internal server error',
          },
          id: null,
        });
      }
    }
  });

  // Handle GET requests for server-to-client notifications via SSE
  expressApp.get('/mcp', async (req: any, res: any) => {
    try {
      await mcpService.handleHttpRequest(req, res);
    } catch (error) {
      console.error('Error handling MCP GET request:', error);
      res.status(400).send('Invalid or missing session ID');
    }
  });

  // Handle DELETE requests for session termination
  expressApp.delete('/mcp', async (req: any, res: any) => {
    try {
      await mcpService.handleHttpRequest(req, res);
    } catch (error) {
      console.error('Error handling MCP DELETE request:', error);
      res.status(400).send('Invalid or missing session ID');
    }
  });

  // Add health check endpoint for client connectivity testing
  expressApp.get('/health', (req: any, res: any) => {
    res.status(200).json({
      status: 'ok',
      service: 'MCP Server',
      timestamp: new Date().toISOString(),
      endpoints: {
        mcp: '/mcp',
      },
    });
  });

  const port = process.env.PORT ?? 3300;
  await app.listen(port);
  console.log(`🚀 MCP HTTP Server listening on port ${port}`);
  console.log(`📡 MCP endpoint: http://localhost:${port}/mcp`);
  console.log(`📚 Swagger API docs: http://localhost:${port}/api`);
}

bootstrapHttp().catch((error) => {
  console.error('Failed to start HTTP server:', error);
  process.exit(1);
});
