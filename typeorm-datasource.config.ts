import { DataSource } from 'typeorm';
import { DatabaseConfigService } from './src/core/database/database.config';
import { config } from 'dotenv';

config();

const options = DatabaseConfigService.getOrmConfig(
  'migration_connection',
  true,
);
const connection = new DataSource(options);

export default connection;
