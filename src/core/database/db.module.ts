import { Module } from '@nestjs/common';
import { DatabaseConfigService } from './database.config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [   TypeOrmModule.forRootAsync({
    useFactory: async () => {
      return await DatabaseConfigService.getOrmConfig();
    },
  }),
  ],
  providers: [DatabaseConfigService],
  exports: [DatabaseConfigService, TypeOrmModule],
})
export class DbModule {} 