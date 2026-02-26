import { ICaseRepository } from './case.repository.interface';
import { CaseRepositoryService } from './case.repository.service';
import { Logger } from '@nestjs/common';

export enum RepositoryType {
  JSON = 'json',
  POSTGRES = 'postgres',
  MYSQL = 'mysql',
  // Add more as needed
}

export class CaseRepositoryFactory {
  private static instance: Partial<ICaseRepository>;
  private static currentType: RepositoryType;
  private static injectedService: CaseRepositoryService;
  private static logger = new Logger(CaseRepositoryFactory.name);

  static setInjectedService(service: CaseRepositoryService) {
    this.injectedService = service;
  }

  static getInstance(
    type: RepositoryType = RepositoryType.MYSQL,
  ): Partial<ICaseRepository> {
    // Debug log to check what type is being requested
    if (!type) {
      this.logger.log(
        `⚠️ No type provided, using default: ${RepositoryType.MYSQL}`,
      );
      type = RepositoryType.MYSQL;
    }
    // Return existing instance if same type requested
    if (this.instance && this.currentType === type) {
      return this.instance;
    }

    // Create new instance based on type
    switch (type) {
      case RepositoryType.JSON:
        if (this.injectedService) {
          this.instance = this.injectedService;
        } else {
          throw new Error(
            'CaseRepositoryService not initialized. Make sure the application has started properly.',
          );
        }
        break;

      case RepositoryType.POSTGRES:
        // TODO: Implement when PostgreSQL is needed
        // this.instance = new PostgresCaseRepository(postgresConfig);
        throw new Error('PostgreSQL repository not implemented yet');

      case RepositoryType.MYSQL:
        this.logger.log('🔧 Factory: Setting up MySQL repository');
        // Use the MySQL repository implementation
        if (this.injectedService) {
          this.instance = this.injectedService;
        } else {
          this.logger.error(
            '❌ Factory: CaseRepositoryService not initialized',
          );
          throw new Error(
            'CaseRepositoryService not initialized. Make sure the application has started properly.',
          );
        }
        break;

      default:
        throw new Error(`Unsupported repository type: ${type}`);
    }

    this.currentType = type;
    return this.instance;
  }

  static getCurrentType(): RepositoryType {
    return this.currentType || RepositoryType.JSON;
  }

  static reset(): void {
    this.instance = null;
    this.currentType = null;
  }
}

// Convenience function to get repository
export const getCaseRepository = (
  type?: RepositoryType,
): Partial<ICaseRepository> => {
  const repositoryType =
    type ||
    (process.env.CASE_REPOSITORY_TYPE as RepositoryType) ||
    RepositoryType.MYSQL;

  return CaseRepositoryFactory.getInstance(repositoryType);
};
