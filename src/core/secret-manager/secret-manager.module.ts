import { Module } from '@nestjs/common';
import { SecretService } from './secret-manager.service';

@Module({
  providers: [SecretService],
  exports: [SecretService],
})
export class SecretManagerModule {}