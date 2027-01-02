import { db } from '../db';

async function main(): Promise<void> {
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
