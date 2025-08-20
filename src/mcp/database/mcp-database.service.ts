import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { DatabaseConfigService } from '../../core/database/database.config';

@Injectable()
export class McpDatabaseService {
  async getConnection(): Promise<DataSource> {
    const options = DatabaseConfigService.getOrmConfig();
    const connection = new DataSource(options);
    await connection.initialize();
    return connection;
  }

  async executeQuery(
    connection: DataSource,
    query: string,
    params?: any[],
  ): Promise<any[]> {
    try {
      return await connection.query(query, params);
    } catch (error) {
      console.error('🔧 DATABASE QUERY ERROR:', error);
      throw new Error(`Database query failed: ${error.message}`);
    }
  }

  async closeConnection(connection: DataSource): Promise<void> {
    try {
      await connection.destroy();
    } catch (error) {
      console.error('🔧 DATABASE CLOSE ERROR:', error);
    }
  }
}
