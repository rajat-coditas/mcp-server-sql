import {
  Controller,
  Get,
  Post,
  Body,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiProperty,
} from '@nestjs/swagger';
import { McpClientService } from './mcp-client.service';

export class ToolCallDto {
  @ApiProperty({
    description: 'Name of the MCP tool to execute',
    example: 'add_numbers',
  })
  name: string;

  @ApiProperty({
    description: 'Arguments to pass to the tool',
    example: {
      a: 10,
      b: 5,
    },
    required: false,
  })
  arguments?: any;
}

@ApiTags('MCP Client')
@Controller('mcp-client')
export class McpClientController {
  constructor(private readonly mcpClientService: McpClientService) {}

  @Post('initiate-session')
  @ApiOperation({
    summary: 'Initiate MCP Session',
    description:
      'Initialize a new session with the MCP server and establish connection. This creates a persistent session that can be reused for subsequent tool calls.',
  })
  @ApiResponse({
    status: 201,
    description: 'Session initiated successfully',
    schema: {
      type: 'object',
      properties: {
        sessionId: {
          type: 'string',
          example: 'd77ee2f3-5329-4303-a393-379bb83c4ae0',
          description: 'Unique session identifier',
        },
        serverInfo: {
          type: 'object',
          properties: {
            protocolVersion: { type: 'string', example: '2024-11-05' },
            capabilities: { type: 'object' },
            serverInfo: {
              type: 'object',
              properties: {
                name: { type: 'string', example: 'demo-server' },
                version: { type: 'string', example: '1.0.0' },
              },
            },
          },
        },
        protocolVersion: {
          type: 'string',
          example: '2024-11-05',
          description: 'MCP protocol version',
        },
        message: {
          type: 'string',
          example: 'MCP session initiated successfully',
        },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Failed to initiate session',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Failed to connect to MCP server' },
        error: { type: 'string' },
      },
    },
  })
  async initiateSession() {
    try {
      console.log('🔄 Initiating MCP session...');
      const sessionInfo = await this.mcpClientService.initializeSession();
      console.log('✅ MCP session initiated successfully:', sessionInfo);

      return {
        ...sessionInfo,
        message: 'MCP session initiated successfully',
      };
    } catch (error) {
      console.error('❌ Error in initiateSession:', error.message);
      // Reset client on error to allow retry
      await this.mcpClientService.cleanupSession();
      throw new HttpException(
        {
          message: 'Failed to initiate MCP session',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('tools')
  @ApiOperation({
    summary: 'Discover Available Tools',
    description:
      "Get a list of all available tools on the MCP server. This endpoint will automatically initialize a session if one doesn't exist.",
  })
  @ApiResponse({
    status: 200,
    description: 'List of available tools',
    schema: {
      type: 'object',
      properties: {
        tools: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: {
                type: 'string',
                example: 'get_ocr_data_based_on_validation_rules',
                description: 'Tool name/identifier',
              },
              title: {
                type: 'string',
                example: 'Get OCR Data Based on Validation Rules',
                description: 'Human-readable tool title',
              },
              description: {
                type: 'string',
                example:
                  'Fetch and process OCR data from database based on validation rules and search criteria',
                description: 'Tool description',
              },
              inputSchema: {
                type: 'object',
                description: 'JSON schema defining the tool input parameters',
              },
            },
          },
        },
        sessionInfo: {
          type: 'object',
          properties: {
            sessionId: { type: 'string' },
            isConnected: { type: 'boolean' },
          },
        },
        message: { type: 'string', example: 'Tools discovered successfully' },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Failed to discover tools',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Failed to discover tools' },
        error: { type: 'string' },
      },
    },
  })
  async discoverTools() {
    try {
      console.log('🔥 Listing available tools...');
      const tools = await this.mcpClientService.listTools();
      const sessionInfo = this.mcpClientService.getSessionInfo();

      console.log('✅ Tools discovered successfully:', tools);

      return {
        ...tools,
        sessionInfo,
        message: 'Tools discovered successfully',
      };
    } catch (error) {
      console.error('❌ Error in discoverTools:', error.message);
      // Reset client on error to allow retry
      await this.mcpClientService.cleanupSession();
      throw new HttpException(
        {
          message: 'Failed to discover tools',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('call-tool')
  @ApiOperation({
    summary: 'Execute MCP Tool',
    description:
      'Execute a specific MCP tool with provided arguments. The session will be automatically initialized if needed.',
  })
  @ApiBody({
    type: ToolCallDto,
    description: 'Tool execution request with name and arguments',
    examples: {
      'Add Numbers': {
        value: {
          name: 'add_numbers',
          arguments: {
            a: 10,
            b: 5,
          },
        },
      },
      'OCR Validation - Patient Name': {
        value: {
          name: 'get_ocr_data_based_on_validation_rules',
          arguments: {
            case_id: 'CASE123',
            rule_type: 'patient_name',
            search_query: 'John Doe',
          },
        },
      },
      'OCR Validation - Physician Name': {
        value: {
          name: 'get_ocr_data_based_on_validation_rules',
          arguments: {
            case_id: 'CASE456',
            rule_type: 'physician_name',
            search_query: 'Dr. Smith',
          },
        },
      },
      'OCR Validation - Client Code': {
        value: {
          name: 'get_ocr_data_based_on_validation_rules',
          arguments: {
            case_id: 'CASE789',
            rule_type: 'client_code',
          },
        },
      },
      'OCR Validation - Custom Search': {
        value: {
          name: 'get_ocr_data_based_on_validation_rules',
          arguments: {
            case_id: 'CASE999',
            rule_type: 'custom_search',
            search_query: 'medical record number',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Tool executed successfully',
    schema: {
      type: 'object',
      properties: {
        content: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              type: { type: 'string', example: 'text' },
              text: {
                type: 'string',
                description: 'Tool execution result in JSON format',
              },
            },
          },
        },
        sessionInfo: {
          type: 'object',
          properties: {
            sessionId: { type: 'string' },
            isConnected: { type: 'boolean' },
          },
        },
        message: { type: 'string', example: 'Tool executed successfully' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid tool name or arguments',
  })
  @ApiResponse({
    status: 500,
    description: 'Tool execution failed',
  })
  async callTool(@Body() body: ToolCallDto) {
    try {
      console.log(`🔧 Calling tool: ${body.name}`);
      const result = await this.mcpClientService.callTool(
        body.name,
        body.arguments || {},
      );
      const sessionInfo = this.mcpClientService.getSessionInfo();

      console.log('✅ Tool executed successfully:', result);

      return {
        ...result,
        sessionInfo,
        message: 'Tool executed successfully',
      };
    } catch (error) {
      console.error('❌ Error in callTool:', error.message);
      throw new HttpException(
        {
          message: `Failed to execute tool: ${body.name}`,
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('session-info')
  @ApiOperation({
    summary: 'Get Session Information',
    description: 'Get current MCP session status and connection information',
  })
  @ApiResponse({
    status: 200,
    description: 'Session information',
    schema: {
      type: 'object',
      properties: {
        sessionId: {
          type: 'string',
          nullable: true,
          example: 'd77ee2f3-5329-4303-a393-379bb83c4ae0',
          description: 'Current session ID, null if no active session',
        },
        isConnected: {
          type: 'boolean',
          example: true,
          description: 'Whether there is an active session',
        },
        serverUrl: {
          type: 'string',
          example: 'http://localhost:3300',
          description: 'MCP server URL being used',
        },
      },
    },
  })
  getSessionInfo() {
    const sessionInfo = this.mcpClientService.getSessionInfo();
    return {
      ...sessionInfo,
      serverUrl: process.env.MCP_SERVER_URL || 'http://localhost:3300',
    };
  }

  @Post('cleanup-session')
  @ApiOperation({
    summary: 'Cleanup Session',
    description:
      'Clean up the current MCP session and reset connection state. Use this to force a fresh session on the next tool call.',
  })
  @ApiResponse({
    status: 200,
    description: 'Session cleaned up successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Session cleaned up successfully' },
      },
    },
  })
  async cleanupSession() {
    try {
      await this.mcpClientService.cleanupSession();
      console.log('✅ Session cleaned up successfully');

      return {
        message: 'Session cleaned up successfully',
      };
    } catch (error) {
      console.error('❌ Error cleaning up session:', error.message);
      throw new HttpException(
        {
          message: 'Failed to cleanup session',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('reset-server-session')
  @ApiOperation({
    summary: 'Reset Server Session',
    description:
      'Reset the server-side MCP session state to allow re-initialization. This is called internally by cleanup-session.',
  })
  @ApiResponse({
    status: 200,
    description: 'Server session reset successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Server session reset successfully',
        },
      },
    },
  })
  async resetServerSession() {
    try {
      await this.mcpClientService.resetServerSession();
      console.log('✅ Server session reset successfully');

      return {
        message: 'Server session reset successfully',
      };
    } catch (error) {
      console.error('❌ Error resetting server session:', error.message);
      throw new HttpException(
        {
          message: 'Failed to reset server session',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
