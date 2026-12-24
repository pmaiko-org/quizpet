import { DataSource } from "typeorm";
import { seedTopics } from "./topics.seed";
import { seedEnglishLevels } from "./english-levels.seed";

const seeders = new Map([
  ["Topics", seedTopics],
  ["EnglishLevels", seedEnglishLevels],
]);

export async function seedDatabase(
  source: DataSource,
  name?: string,
): Promise<void> {
  const selected =
    name === undefined ? [...seeders.values()] : [seeders.get(name)];
  await source.transaction(async manager => {
    for (const seed of selected) {
      if (!seed) {
        throw new Error(
          `Unknown seeder "${name}". Available seeders: ${[...seeders.keys()].join(", ")}`,
        );
      }
      await seed(manager);
    }
  });
}
