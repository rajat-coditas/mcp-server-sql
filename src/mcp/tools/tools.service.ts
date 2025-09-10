import { Injectable, OnModuleInit } from '@nestjs/common';
import { CaseRepositoryService } from '../repositories/case.repository.service';
import { ICaseRepository } from '../repositories/case.repository.interface';
import { CaseRepositoryFactory } from '../repositories/case-repository.factory';

@Injectable()
export class ToolsService implements OnModuleInit {
  constructor(private readonly caseRepository: CaseRepositoryService) {}

  onModuleInit() {
    // Initialize the factory with the DI-injected service
    CaseRepositoryFactory.setInjectedService(this.caseRepository);
    console.log('✅ CaseRepositoryFactory initialized with DI service');
  }

  getCaseRepository(): Partial<ICaseRepository> {
    return this.caseRepository;
  }
}
