const { initDatabase } = require('./db');

async function runSeed() {
  console.log('Running database initializer & seeder...');
  try {
    await initDatabase();
    console.log('Database initialization & seed check completed.');
    process.exit(0);
  } catch (err) {
    console.error('Seed execution error:', err);
    process.exit(1);
  }
}

runSeed();
