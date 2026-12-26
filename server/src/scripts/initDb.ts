import { config } from '../config';
import { createDb, db } from '../db';

/** Creates the database (if missing) and all five tables. Safe to run more than once. */
async function init(): Promise<void> {
  const { database, ...server } = config.db;
  const root = createDb(server);
  await root.raw('CREATE DATABASE IF NOT EXISTS ?? CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci', [database]);
  await root.destroy();
  console.log(`Database "${database}" ready`);

  if (!(await db.schema.hasTable('books'))) {
    await db.schema.createTable('books', (t) => {
      t.increments('id');
      t.string('title', 255).notNullable();
      t.string('author', 255).notNullable();
      t.string('isbn', 20).notNullable().unique();
      t.string('category', 100).notNullable().index();
      t.integer('total_copies').unsigned().notNullable();
      t.integer('available_copies').unsigned().notNullable();
      t.timestamp('created_at').defaultTo(db.fn.now());
      t.timestamp('updated_at').defaultTo(db.raw('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'));
    });
    console.log('Created table: books');
  }

  if (!(await db.schema.hasTable('members'))) {
    await db.schema.createTable('members', (t) => {
      t.increments('id');
      t.string('name', 150).notNullable();
      t.string('email', 150).notNullable().unique();
      t.string('student_id', 20).notNullable().unique();
      t.string('phone', 20).nullable();
      t.timestamp('created_at').defaultTo(db.fn.now());
      t.timestamp('updated_at').defaultTo(db.raw('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'));
    });
    console.log('Created table: members');
  }

  if (!(await db.schema.hasTable('borrow_records'))) {
    await db.schema.createTable('borrow_records', (t) => {
      t.increments('id');
      t.integer('book_id').unsigned().notNullable().references('id').inTable('books').onDelete('RESTRICT');
      t.integer('member_id').unsigned().notNullable().references('id').inTable('members').onDelete('RESTRICT');
      t.dateTime('borrowed_at').notNullable().defaultTo(db.fn.now());
      t.date('due_date').notNullable();
      t.dateTime('returned_at').nullable();
      t.index(['member_id', 'returned_at']);
    });
    console.log('Created table: borrow_records');
  }

  if (!(await db.schema.hasTable('reservations'))) {
    await db.schema.createTable('reservations', (t) => {
      t.increments('id');
      t.integer('book_id').unsigned().notNullable().references('id').inTable('books').onDelete('RESTRICT');
      t.integer('member_id').unsigned().notNullable().references('id').inTable('members').onDelete('RESTRICT');
      t.dateTime('reserved_at').notNullable().defaultTo(db.fn.now());
      t.string('status', 20).notNullable().defaultTo('pending'); // pending | fulfilled | cancelled
      t.dateTime('fulfilled_at').nullable();
      t.string('notes', 255).nullable();
      t.timestamp('created_at').defaultTo(db.fn.now());
      t.index(['book_id', 'status']);
      t.index(['member_id', 'status']);
    });
    console.log('Created table: reservations');
  }

  if (!(await db.schema.hasTable('fines'))) {
    await db.schema.createTable('fines', (t) => {
      t.increments('id');
      t.integer('borrow_record_id').unsigned().notNullable().references('id').inTable('borrow_records').onDelete('CASCADE');
      t.decimal('amount', 10, 2).notNullable();
      t.string('reason', 255).nullable();
      t.dateTime('paid_at').nullable();
      t.timestamp('created_at').defaultTo(db.fn.now());
      t.index(['borrow_record_id']);
    });
    console.log('Created table: fines');
  }

  await db.destroy();
}

init().catch((err) => {
  console.error('Database setup failed:', err);
  process.exit(1);
});
