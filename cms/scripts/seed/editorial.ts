import newsContent from "./news-content.json";
import type { Core, Schema } from "@strapi/strapi";

export const seedEditorial = async (strapi: Core.Strapi) => {
  const reviews = strapi.documents("api::review.review");
  const news = strapi.documents("api::news-item.news-item");
  for (const [index, entry] of [
    {
      author: { uk: "Олена", en: "Olena" },
      role: { uk: "Вивчає англійську", en: "English learner" },
      quote: {
        uk: "Повторювати слова невеликими наборами зручно навіть у короткій перерві.",
        en: "Small vocabulary sets fit comfortably into a short break.",
      },
    },
    {
      author: { uk: "Андрій", en: "Andrii" },
      role: { uk: "Студент", en: "Student" },
      quote: {
        uk: "Створюю картки до кожної теми й повертаюся до них перед заняттями.",
        en: "I create cards for each topic and revisit them before class.",
      },
    },
    {
      author: { uk: "Марія", en: "Mariia" },
      role: { uk: "Викладачка", en: "Teacher" },
      quote: {
        uk: "Картки допомагають поділити велику тему на зрозумілі маленькі кроки.",
        en: "Flashcards help break a large topic into manageable steps.",
      },
    },
  ].entries()) {
    const seedKey = `sample-review-${index + 1}`;
    const existing = await reviews.findFirst({
      locale: "uk",
      status: "draft",
      filters: { seedKey },
    });
    const content = (locale: "uk" | "en") => ({
      author: entry.author[locale],
      role: entry.role[locale],
      quote: entry.quote[locale],
      rating: 5,
      featured: true,
      priority: 3 - index,
    });
    const document =
      existing ??
      (await reviews.create({
        locale: "uk",
        status: "published",
        data: { seedKey, ...content("uk") },
      }));
    if (!document) throw new Error(`Failed to seed ${seedKey}`);
    if (
      await reviews.findFirst({
        locale: "en",
        status: "draft",
        filters: { seedKey },
      })
    )
      continue;
    await reviews.update({
      documentId: document.documentId,
      locale: "en",
      status: "published",
      data: content("en"),
    });
  }
  for (const entry of [
    {
      key: "welcome",
      date: "2026-11-09",
      title: { uk: "Знайомтеся з QuizPet", en: "Meet QuizPet" },
      summary: {
        uk: "Навчальний простір для ваших наборів флеш-карток.",
        en: "A learning space for your flashcard sets.",
      },
    },
    {
      key: "study-routine",
      date: "2026-11-10",
      title: {
        uk: "Знайдіть свій ритм навчання",
        en: "Find your study rhythm",
      },
      summary: {
        uk: "Кілька хвилин для повторення у вашому щоденному розкладі.",
        en: "Make a few minutes for review in your daily schedule.",
      },
    },
    {
      key: "match",
      date: "2026-11-11",
      title: { uk: "Спробуйте режим Match", en: "Try Match mode" },
      summary: {
        uk: "Зіставляйте терміни з визначеннями у своїх наборах.",
        en: "Match terms with definitions in your sets.",
      },
    },
    {
      key: "first-set",
      date: "2026-11-08",
      title: { uk: "Ваш перший набір карток", en: "Your first flashcard set" },
      summary: {
        uk: "Одна тема й кілька точних визначень — гарний початок.",
        en: "One topic and a few clear definitions are a good start.",
      },
    },
  ]) {
    const existing = await news.findFirst({
      locale: "uk",
      status: "draft",
      filters: { seedKey: entry.key },
    });
    const content = (locale: "uk" | "en") => ({
      title: entry.title[locale],
      summary: entry.summary[locale],
      date: entry.date,
      slug: entry.key,
      body: newsContent[entry.key as keyof typeof newsContent][
        locale
      ] as Schema.Attribute.BlocksValue,
    });
    const document =
      existing ??
      (await news.create({
        locale: "uk",
        status: "published",
        data: { seedKey: entry.key, ...content("uk") },
      }));
    if (!document) throw new Error(`Failed to seed news ${entry.key}`);
    if (
      await news.findFirst({
        locale: "en",
        status: "draft",
        filters: { seedKey: entry.key },
      })
    )
      continue;
    await news.update({
      documentId: document.documentId,
      locale: "en",
      status: "published",
      data: content("en"),
    });
  }
};

export const backfillNewsSlugs = async (strapi: Core.Strapi) => {
  const records = await strapi.db.query("api::news-item.news-item").findMany({
    where: { $or: [{ slug: { $null: true } }, { slug: "" }] },
    select: ["id", "documentId", "seedKey"],
  });
  for (const record of records) {
    await strapi.db.query("api::news-item.news-item").update({
      where: { id: record.id },
      data: { slug: record.seedKey || record.documentId },
    });
  }
};
