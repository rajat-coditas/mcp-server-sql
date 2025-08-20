import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { McpModule } from './mcp/mcp.module';
import { McpClientModule } from './mcp-client/mcp-client.module';

@Module({
  imports: [McpModule, McpClientModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
