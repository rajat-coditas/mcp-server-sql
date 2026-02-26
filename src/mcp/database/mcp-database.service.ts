import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnApplicationShutdown,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { DatabaseConfigService } from '../../core/database/database.config';
import { CasesMcpView } from '../entities/sql-view.entity';

@Injectable()
export class McpDatabaseService
  implements OnApplicationBootstrap, OnApplicationShutdown
{
  private connection: DataSource;
  private initialized = false;
  private logger = new Logger(McpDatabaseService.name);

  constructor(
    @InjectRepository(CasesMcpView)
    private readonly caseViewRepository: Repository<CasesMcpView>,
  ) {}

  async onApplicationBootstrap() {
    if (!this.initialized) {
      try {
        await this.initializeConnection();
        await this.verifyTableExists();
        this.initialized = true;
        this.logger.log('✅ MySQL Database connection initialized successfully');
      } catch (error) {
        this.logger.error('❌ Failed to initialize MySQL Database:', error.message);
        throw error;
      }
    }
  }

  async onApplicationShutdown() {
    this.logger.log('🔄 Application shutting down - closing MySQL connection...');
    if (this.connection && this.connection.isInitialized) {
      await this.closeConnection();
    }
    this.initialized = false;
  }

  private async initializeConnection(): Promise<void> {
    const options = await DatabaseConfigService.getOrmConfig();
    this.connection = new DataSource(options);
    await this.connection.initialize();
  }

  private async verifyTableExists(): Promise<void> {
    try {
      // Use connection directly since we're in initialization phase
      await this.connection.query('SELECT 1 FROM cases LIMIT 1', []);
    } catch (error) {
      this.logger.warn(
        '⚠️ Cases table may not exist or is not accessible:',
        error.message,
      );
      this.logger.log('💡 Make sure your casedb database and cases table exist');
    }
  }

  private ensureInitialized(): void {
    if (!this.initialized || !this.connection?.isInitialized) {
      throw new Error(
        'Database not initialized. Application may still be starting up.',
      );
    }
  }

  // Legacy methods for compatibility
  async getConnection(): Promise<DataSource> {
    this.ensureInitialized();
    return this.connection;
  }

  async executeQuery(query: string, params?: any[]): Promise<any[]> {
    this.ensureInitialized();
    try {
      return await this.connection.query(query, params);
    } catch (error) {
      this.logger.error('🔧 DATABASE QUERY ERROR:', error);
      throw new Error(`Database query failed: ${error.message}`);
    }
  }

  async closeConnection(): Promise<void> {
    try {
      if (this.connection && this.connection.isInitialized) {
        await this.connection.destroy();
      }
    } catch (error) {
      this.logger.error('🔧 DATABASE CLOSE ERROR:', error);
    }
  }

  // Methods matching JsonDatabaseService interface

  async getCaseById(caseId: string): Promise<any> {
    this.ensureInitialized();

    // Convert string to integer if it's a numeric string, otherwise use as string
    const queryParam = !isNaN(Number(caseId)) ? Number(caseId) : caseId;

    const caseEntity = await this.caseViewRepository.findOne({
      where: { id: queryParam as any },
    });

    if (!caseEntity) {
      throw new Error(`Case with ID '${caseId}' not found`);
    }

    // Convert entity to the expected format
    const caseData = this.mapEntityToExpectedFormat(caseEntity);

    return caseData;
  }

  async getAllCases(): Promise<any> {
    this.ensureInitialized();

    const caseEntities = await this.caseViewRepository.find({
      order: {
        id: 'DESC', // Ordering by id since createdDate may not be in view
      },
    });

    const cases = {};
    for (const caseEntity of caseEntities) {
      const caseData = this.mapEntityToExpectedFormat(caseEntity);
      cases[caseData.id] = caseData;
    }

    return cases;
  }

  /**
   * Minimal mapping - only transform fields that absolutely need it
   * 90%+ of fields pass through unchanged via spread operator
   */
  private mapEntityToExpectedFormat(entity: CasesMcpView): any {
    return {
      ...entity, // Pass through all fields unchanged
      id: entity.id.toString(), // Only essential transformation: number → string
    };
  }

  async addCase(caseId: string, caseData: any): Promise<void> {
    this.ensureInitialized();

    // Prepare data for insertion
    const data = { ...caseData, id: caseId };

    // Convert array fields to JSON strings
    if (data.questionsForReview && Array.isArray(data.questionsForReview)) {
      data.questionsForReview = JSON.stringify(data.questionsForReview);
    }

    // Convert dates
    [
      'revDue',
      'requestedDue',
      'clientDue',
      'createdDate',
      'lastUpdated',
    ].forEach((field) => {
      if (data[field]) {
        data[field] = new Date(data[field]);
      }
    });

    // Convert dos (date of service)
    if (data.dos) {
      data.dos = new Date(data.dos);
    }

    const columns = Object.keys(data);
    const values = Object.values(data);
    const placeholders = columns.map(() => '?').join(', ');

    const query = `INSERT INTO cases (${columns.join(', ')}) VALUES (${placeholders})`;
    await this.executeQuery(query, values);
  }
}
