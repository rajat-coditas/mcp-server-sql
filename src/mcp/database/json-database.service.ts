import {
  Injectable,
  OnApplicationBootstrap,
  OnApplicationShutdown,
} from '@nestjs/common';
import { JsonDB, Config } from 'node-json-db';
import * as path from 'path';
import * as fs from 'fs';

@Injectable()
export class JsonDatabaseService
  implements OnApplicationBootstrap, OnApplicationShutdown
{
  private db: JsonDB;
  private initialized = false;
  private readonly dbPath = path.resolve(process.cwd(), 'case-data.json');

  constructor() {
    // Don't initialize here - wait for application bootstrap
  }

  async onApplicationBootstrap() {
    if (!this.initialized) {
      console.log('🚀 Initializing JSON Database...');

      // Clean up any existing database file on startup
      this.cleanupDatabaseFile();

      // Initialize fresh database
      this.db = new JsonDB(new Config(this.dbPath, true, false, '/'));
      this.initializeSampleData();

      this.initialized = true;
      console.log('✅ JSON Database initialized successfully');
    }
  }

  async onApplicationShutdown() {
    console.log(
      '🔄 Application shutting down - JSON Database will be recreated on next startup',
    );
    this.initialized = false;
  }

  private cleanupDatabaseFile(): void {
    try {
      if (fs.existsSync(this.dbPath)) {
        fs.unlinkSync(this.dbPath);
        console.log('🧹 Cleaned up existing database file');
      }
    } catch (error) {
      console.warn('⚠️ Could not clean up database file:', error.message);
    }
  }

  private initializeSampleData(): void {
    try {
      // Load sample data from db.json (fresh initialization every startup)
      const sampleDataPath = path.resolve(process.cwd(), 'db.json');
      const sampleData = JSON.parse(fs.readFileSync(sampleDataPath, 'utf8'));

      this.db.push('/cases', sampleData.cases);
      console.log('✅ Sample case data loaded from db.json');
    } catch {
      // If db.json doesn't exist, create minimal structure
      this.db.push('/cases', {});
      console.log('⚠️ No db.json found, initialized empty case database');
    }
  }

  private ensureInitialized(): void {
    if (!this.initialized || !this.db) {
      throw new Error(
        'Database not initialized. Application may still be starting up.',
      );
    }
  }

  getCaseById(caseId: string): any {
    this.ensureInitialized();
    try {
      const caseData = this.db.getData(`/cases/${caseId}`);
      return caseData;
    } catch {
      throw new Error(`Case with ID '${caseId}' not found`);
    }
  }

  getAllCases(): any {
    this.ensureInitialized();
    try {
      return this.db.getData('/cases');
    } catch {
      return {};
    }
  }

  addCase(caseId: string, caseData: any): void {
    this.ensureInitialized();
    this.db.push(`/cases/${caseId}`, caseData);
  }

  updateCase(caseId: string, updateData: any): void {
    this.ensureInitialized();
    try {
      // Check if case exists first
      this.db.getData(`/cases/${caseId}`);

      // Update the case
      for (const key in updateData) {
        this.db.push(`/cases/${caseId}/${key}`, updateData[key]);
      }
    } catch {
      throw new Error(`Case with ID '${caseId}' not found`);
    }
  }

  deleteCase(caseId: string): void {
    this.ensureInitialized();
    try {
      this.db.delete(`/cases/${caseId}`);
    } catch {
      throw new Error(`Case with ID '${caseId}' not found`);
    }
  }

  searchCases(searchTerm: string): any[] {
    this.ensureInitialized();
    try {
      const allCases = this.db.getData('/cases');
      const results = [];

      for (const caseId in allCases) {
        const caseData = allCases[caseId];
        const searchableText = JSON.stringify(caseData).toLowerCase();

        if (searchableText.includes(searchTerm.toLowerCase())) {
          results.push(caseData);
        }
      }

      return results;
    } catch {
      return [];
    }
  }
}
