import * as path from 'path';
import { DataSourceOptions } from 'typeorm';

export class DatabaseConfigService {
  static getValue(key: string): string {
    return process.env[key] || '';
  }

  static getIntValue(key: string): number {
    return parseInt(this.getValue(key)) || 0;
  }

  static getOrmConfig(
    connectionName = 'default',
    migrationsRun = false,
  ): DataSourceOptions {
    const migrationDir = path.join(__dirname, '../../migration/*.{js,ts}');

    const config: DataSourceOptions = {
      name: connectionName,
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'Shravin@2025!',
      database: 'postgres',
      logging: true,
      migrationsRun,
      entities: [],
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
