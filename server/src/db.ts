import knex, { Knex } from 'knex';
import { config, DbConfig } from './config';

// dateStrings: true makes MySQL DATE/DATETIME columns come back as plain strings
// ("2026-12-18") instead of JS Date objects, which keeps the JSON output predictable.
export function createDb(dbConfig: Omit<DbConfig, 'database'> & { database?: string }): Knex {
  return knex({
    client: 'mysql2',
    connection: { ...dbConfig, dateStrings: true },
    pool: { min: 0, max: 10 },
  });
}

export const db = createDb(config.db);
