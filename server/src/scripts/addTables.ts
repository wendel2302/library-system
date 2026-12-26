import { db } from '../db';

async function main(): Promise<void> {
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
  } else {
    console.log('Table already exists: reservations');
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
  } else {
    console.log('Table already exists: fines');
  }

  await db.destroy();
}

main().catch((err) => {
  console.error('Failed to add tables:', err);
  process.exit(1);
});
