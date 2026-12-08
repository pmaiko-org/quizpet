import { createHash } from "node:crypto";
import type { Context } from "koa";
import { feedbackRequestSchema } from "../../../contracts/cms";

export default {
  async submit(ctx: Context) {
    const parsed = feedbackRequestSchema.safeParse(ctx.request.body);
    if (!parsed.success) return ctx.badRequest("Invalid feedback");
    const data = parsed.data;
    const senderHash = createHash("sha256")
      .update(`${process.env.CMS_PREVIEW_SECRET}:${ctx.ip}`)
      .digest("hex");
    await strapi.db.transaction(async ({ trx }) => {
      await trx.raw("SELECT pg_advisory_xact_lock(hashtext(?))", [
        `feedback:${data.submissionId}`,
      ]);
      const existing = await strapi.db
        .query("api::feedback.feedback")
        .findOne({ where: { submissionId: data.submissionId } });
      if (existing) {
        if (
          existing.email !== data.email ||
          existing.message !== data.message ||
          (existing.name ?? "") !== data.name
        )
          ctx.throw(409, "Submission ID already used");
        return;
      }
      await trx.raw("SELECT pg_advisory_xact_lock(hashtext(?))", [
        `feedback-rate:${senderHash}`,
      ]);
      const count = await strapi.db
        .query("api::feedback.feedback")
        .count({
          where: {
            senderHash,
            createdAt: { $gte: new Date(Date.now() - 600_000).toISOString() },
          },
        });
      if (count >= 5) {
        ctx.set("Retry-After", "600");
        ctx.throw(429, "Too many submissions");
      }
      await strapi
        .documents("api::feedback.feedback")
        .create({ data: { ...data, senderHash } });
    });
    ctx.set("Cache-Control", "no-store");
    ctx.body = { accepted: true };
  },
};
