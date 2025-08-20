import { Body, Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service';
import { McpService } from './mcp/mcp.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly mcpService: McpService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('mcp')
  async handle(@Body() body: any) {
    return this.mcpService.handle(body);
  }
}
