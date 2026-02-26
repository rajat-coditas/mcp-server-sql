import * as path from 'path';
import { DataSourceOptions } from 'typeorm';
import { CasesMcpView } from '../../mcp/entities/sql-view.entity';
import { SecretService } from '../secret-manager/secret-manager.service';

export class DatabaseConfigService {
  static getValue(key: string): string {
    return process.env[key] || '';
  }

  static getIntValue(key: string): number {
    return parseInt(this.getValue(key)) || 0;
  }

  static async getOrmConfig(
    connectionName = 'default',
    migrationsRun = false,
  ): Promise< DataSourceOptions> {
    const migrationDir = path.join(__dirname, '../../migration/*.{js,ts}');

    let dbConfig: any;

    try {
      const secretService = new SecretService();
      await secretService.initializeSecrets();
      dbConfig = secretService.databaseConfig;

      if (!dbConfig) {
        throw new Error('Database config not available from Secret Manager');
      }
    } catch (error) {
      console.warn(
        '⚠️ Failed to load from Secret Manager, falling back to environment variables:',
        error.message,
      );
    }

    const config: DataSourceOptions = {
      name: connectionName,
      type: dbConfig.TYPE,
      host: dbConfig.HOST,
      port: dbConfig.PORT,
      username: dbConfig.USERNAME,
      password: dbConfig.PASSWORD,
      database: dbConfig.NAME,
      logging: true,
      migrationsRun,
      entities: [CasesMcpView],
      migrations: [migrationDir],
      synchronize: this.getValue('NODE_ENV') === 'development',
    };

    if (this.getValue('DB_SSL') === 'true') {
      (config as any).ssl = {
        rejectUnauthorized: false,
      };
    }

    return config;
  }
}
