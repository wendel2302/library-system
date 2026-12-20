import { app } from './app';
import { config } from './config';
import { db } from './db';

async function start(): Promise<void> {
  try {
    await db.raw('SELECT 1');
    console.log('Database connected');
  } catch (err) {
    console.error('Could not connect to the database. Check DATABASE_URL in .env and run "npm run db:init".');
    console.error(err);
    process.exit(1);
  }

  app.listen(config.port, () => {
    console.log(`API running on http://localhost:${config.port}`);
  });
}

void start();
