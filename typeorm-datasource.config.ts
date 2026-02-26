import { DataSource } from 'typeorm';
import { DatabaseConfigService } from './src/core/database/database.config';
import { config } from 'dotenv';

config();

export default (async () => {
  const options = await DatabaseConfigService.getOrmConfig('migration_connection', true);
  return new DataSource(options);
})();
