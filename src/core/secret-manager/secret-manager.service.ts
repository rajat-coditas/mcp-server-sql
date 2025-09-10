import { Injectable, Logger } from '@nestjs/common';
import { SecretManagerServiceClient } from '@google-cloud/secret-manager';
import { DatabaseConfig } from './config.interface';
import * as dotenv from 'dotenv';
dotenv.config();

@Injectable()
export class SecretService {
  private readonly logger = new Logger(SecretService.name);
  private client = new SecretManagerServiceClient();
  private cachedSecrets: Map<string, any> = new Map<string, any>();

  // Private variables to store configs
  private _databaseConfig: DatabaseConfig | null = null;
  private _isInitialized = false;

  // Base methods for getting secrets
  async getSecret(secretName: string): Promise<string> {
    const projectId = process.env.GCS_PROJECT_ID;
    const [version] = await this.client.accessSecretVersion({
      name: `projects/${projectId}/secrets/${secretName}/versions/latest`,
    });

    return version.payload?.data?.toString() ?? '';
  }

  async getJsonSecret(secretName: string): Promise<any> {
    if (this.cachedSecrets.has(secretName)) {
      return this.cachedSecrets.get(secretName);
    }

    const raw = await this.getSecret(secretName);
    const parsed = JSON.parse(raw);
    this.cachedSecrets.set(secretName, parsed);
    return parsed;
  }

  // Initialize all secrets at startup
  async initializeSecrets(): Promise<void> {
    if (this._isInitialized) {
      return;
    }
    try {
      const [databaseConfig] = await Promise.allSettled([
        this.getJsonSecret('MCP_SQL_DB_CONFIG'),
      ]);

      if (databaseConfig.status === 'fulfilled') {
        this._databaseConfig = databaseConfig.value as DatabaseConfig;
      } else {
        this.logger.warn('⚠️ Database Config failed to load:', databaseConfig.reason?.message);
      }
      this._isInitialized = true;
    } catch (error) {
      this.logger.error('❌ Failed to initialize secrets:', error);
      throw error;
    }
  }

  get databaseConfig(): DatabaseConfig | null {
    if (!this._isInitialized) {
      this.logger.warn('⚠️ Secrets not initialized. Call initializeSecrets() first.');
    }
    return this._databaseConfig;
  }

  get isInitialized(): boolean {
    return this._isInitialized;
  }

  // Legacy async methods (for backward compatibility)
  async getDatabaseConfig(): Promise<DatabaseConfig> {
    if (!this._isInitialized) {
      await this.initializeSecrets();
    }

    if (!this._databaseConfig) {
      throw new Error('Database configuration is not available');
    }

    return this._databaseConfig;
  }
  // Generic method to get any config by secret name
  async getConfigByName(secretName: string): Promise<any> {
    try {
      const config = await this.getJsonSecret(secretName);
      this.logger.log(`✅ Loaded ${secretName} from Secret Manager`);
      return config;
    } catch (error) {
      this.logger.error(`❌ Failed to load ${secretName} from secrets:`, error);
      throw new Error(
        `${secretName} configuration is required but not available from Secret Manager`,
      );
    }
  }

  // Method to clear cache if needed
  clearCache(): void {
    this.cachedSecrets.clear();
    this.logger.log('🗑️ Secret cache cleared');
  }

  // Method to check if a specific secret is available
  async hasSecret(secretName: string): Promise<boolean> {
    try {
      await this.getJsonSecret(secretName);
      return true;
    } catch {
      return false;
    }
  }
}