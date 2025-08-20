import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const transportType = process.env.MCP_TRANSPORT;

  // Route to specific bootstrap functions based on transport type
  switch (transportType) {
    case 'http':
      // Import and run HTTP bootstrap
      await import('./main-http');
      return;
    case 'stdio':
      // Import and run STDIO bootstrap
      await import('./main-stdio');
      return;
    case 'both':
      // For now, default to HTTP when both is specified
      // In a real implementation, you might want to start both transports
      await import('./main-http');
      return;
    default:
      // Default NestJS app without MCP transport
      const app = await NestFactory.create(AppModule);
      await app.listen(process.env.PORT ?? 3300);
      console.log(
        `🚀 Standard NestJS app listening on port ${process.env.PORT ?? 3300}`,
      );
  }
}

bootstrap().catch((error) => {
  console.error('Failed to start application:', error);
  process.exit(1);
});
