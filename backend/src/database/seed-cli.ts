import source from "./data-source";
import { seedDatabase } from "./seeders/database.seed";

async function run(): Promise<void> {
  await source.initialize();
  try {
    const name = process.argv[2];
    await seedDatabase(source, name);
    console.log(name ? `Seeder completed: ${name}` : "Database seeded");
  } finally {
    await source.destroy();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
