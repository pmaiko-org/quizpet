import { EntityManager } from "typeorm";
import { TopicEntity } from "../../features/sets/entity/topic.entity";

const TOPIC_OPTIONS = [
  {
    label: "Музика",
    value: "music",
    icon: "i-lucide-music-4",
    description:
      "Терміни, стилі, інструменти, жанри та все, що пов’язано з музикою.",
  },
  {
    label: "Медицина",
    value: "medicine",
    icon: "i-lucide-stethoscope",
    description:
      "Анатомія, терміни, діагнози, препарати та інший медичний контент.",
  },
  {
    label: "Книги",
    value: "books",
    icon: "i-lucide-book-open-text",
    description:
      "Автори, сюжети, персонажі, літературні терміни та читацькі добірки.",
  },
  {
    label: "Спорт",
    value: "sport",
    icon: "i-lucide-trophy",
    description:
      "Види спорту, правила, інвентар, команди, тактики та спортивні терміни.",
  },
  {
    label: "Мови",
    value: "languages",
    icon: "i-lucide-languages",
    description: "Слова, переклади, фрази, граматика та мовні конструкції.",
  },
  {
    label: "Наука",
    value: "science",
    icon: "i-lucide-flask-conical",
    description:
      "Формули, поняття, процеси, явища та матеріали з природничих наук.",
  },
  {
    label: "Історія",
    value: "history",
    icon: "i-lucide-landmark",
    description: "Дати, події, особистості, епохи та історичні поняття.",
  },
  {
    label: "Еротика",
    value: "erotica",
    icon: "i-lucide-heart",
    description:
      "Тематика для дорослого контенту, інтимної лексики та пов’язаних наборів.",
  },
  {
    label: "Стосунки 18+",
    value: "adult-relationships",
    icon: "i-lucide-flame",
    description:
      "Набори про інтимні стосунки, дорослу комунікацію та романтичну лексику.",
  },
  {
    label: "ІТ",
    value: "it",
    icon: "i-lucide-cpu",
    description:
      "Програмування, технології, інструменти, архітектура та інший технічний контент.",
  },
  {
    label: "Інше",
    value: "other",
    icon: "i-lucide-shapes",
    description:
      "Універсальна тематика для наборів, які не входять в основні категорії.",
  },
] as const;

export async function seedTopics(manager: EntityManager): Promise<void> {
  await manager.upsert(
    TopicEntity,
    TOPIC_OPTIONS.map((option, position) => ({ ...option, position })),
    {
      conflictPaths: ["value"],
      skipUpdateIfNoValuesChanged: true,
    },
  );
}
