import { mcpServer } from './mcp/mcp.server';

async function bootstrapStdio() {
  try {
    console.error('🚀 Starting MCP server with stdio transport...');
    await mcpServer.start('stdio');
    console.error('✅ MCP server started and listening on stdio');

    // Keep the process alive indefinitely
    // This is crucial for STDIO transport to maintain connection
    const keepAlive = () => {
      setTimeout(keepAlive, 24 * 60 * 60 * 1000); // 24 hours
    };
    keepAlive();

    // Prevent the process from exiting
    process.stdin.resume();

    // Handle graceful shutdown
    let isShuttingDown = false;

    const gracefulShutdown = async (signal: string) => {
      if (isShuttingDown) return;
      isShuttingDown = true;

      console.error(`📡 Received ${signal}, shutting down gracefully...`);
      try {
        await mcpServer.close();
        console.error('✅ MCP server closed successfully');
      } catch (error) {
        console.error('❌ Error during shutdown:', error);
      }
      process.exit(0);
    };

    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGQUIT', () => gracefulShutdown('SIGQUIT'));

    // Handle uncaught exceptions to prevent crashes
    process.on('uncaughtException', (error) => {
      console.error('❌ Uncaught exception:', error);
      // Don't exit on uncaught exceptions in production
      // process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      console.error('❌ Unhandled rejection at:', promise, 'reason:', reason);
      // Don't exit on unhandled rejections in production
      // process.exit(1);
    });
  } catch (error) {
    console.error('❌ Failed to start MCP stdio server:', error);
    process.exit(1);
  }
}

bootstrapStdio();
