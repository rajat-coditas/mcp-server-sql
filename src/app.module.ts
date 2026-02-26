import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { McpModule } from './mcp/mcp.module';
import { McpClientModule } from './mcp-client/mcp-client.module';
import { DbModule } from './core/database/db.module';

@Module({
  imports: [
    McpModule,
    McpClientModule,
    DbModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
