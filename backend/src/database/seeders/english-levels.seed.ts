import { EntityManager } from "typeorm";
import { EnglishLevelEntity } from "../../features/sets/entity/english-level.entity";

const ENGLISH_LEVEL_OPTIONS = [
  {
    label: "A1 — Beginner",
    value: "a1",
    description: "Базові слова та прості фрази для повсякденних ситуацій.",
  },
  {
    label: "A2 — Elementary",
    value: "a2",
    description: "Поширені вислови та нескладне спілкування на знайомі теми.",
  },
  {
    label: "B1 — Intermediate",
    value: "b1",
    description: "Впевнене спілкування у більшості повсякденних ситуацій.",
  },
  {
    label: "B2 — Upper-Intermediate",
    value: "b2",
    description: "Складніші тексти та вільне спілкування з носіями мови.",
  },
  {
    label: "C1 — Advanced",
    value: "c1",
    description: "Гнучке й ефективне використання мови у складних контекстах.",
  },
  {
    label: "C2 — Proficiency",
    value: "c2",
    description: "Практично вільне розуміння та точне висловлення думок.",
  },
] as const;

export async function seedEnglishLevels(manager: EntityManager): Promise<void> {
  await manager.upsert(
    EnglishLevelEntity,
    ENGLISH_LEVEL_OPTIONS.map((option, position) => ({ ...option, position })),
    {
      conflictPaths: ["value"],
      skipUpdateIfNoValuesChanged: true,
    },
  );
}
