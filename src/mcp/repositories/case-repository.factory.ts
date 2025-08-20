import { ICaseRepository } from './case.repository.interface';
import { CaseRepositoryService } from './case.repository.service';

export enum RepositoryType {
  JSON = 'json',
  POSTGRES = 'postgres',
  MYSQL = 'mysql',
  // Add more as needed
}

export class CaseRepositoryFactory {
  private static instance: ICaseRepository;
  private static currentType: RepositoryType;
  private static injectedService: CaseRepositoryService;

  static setInjectedService(service: CaseRepositoryService) {
    this.injectedService = service;
  }

  static getInstance(
    type: RepositoryType = RepositoryType.JSON,
  ): ICaseRepository {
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
        // TODO: Implement when MySQL is needed
        // this.instance = new MySqlCaseRepository(mysqlConfig);
        throw new Error('MySQL repository not implemented yet');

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
export const getCaseRepository = (type?: RepositoryType): ICaseRepository => {
  const repositoryType =
    type ||
    (process.env.CASE_REPOSITORY_TYPE as RepositoryType) ||
    RepositoryType.JSON;

  return CaseRepositoryFactory.getInstance(repositoryType);
};
