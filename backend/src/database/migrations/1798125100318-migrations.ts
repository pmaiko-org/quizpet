import { MigrationInterface, QueryRunner } from "typeorm";

export class Migrations1798125100318 implements MigrationInterface {
  name = "Migrations1798125100318";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "storage_files" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "name" character varying NOT NULL, "mimetype" character varying NOT NULL, "size" integer NOT NULL, "userId" uuid, CONSTRAINT "PK_3f5d0395ab1f8358e812ac4fe28" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "cards" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "position" integer NOT NULL, "term" character varying NOT NULL, "termDescription" text, "definition" character varying NOT NULL, "textColor" character varying, "backgroundColor" character varying, "termImageId" uuid, "definitionImageId" uuid, "setId" uuid, CONSTRAINT "PK_5f3269634705fdff4a9935860fc" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "topics" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "label" character varying NOT NULL, "value" character varying NOT NULL, "icon" character varying NOT NULL, "description" text NOT NULL, "position" integer NOT NULL DEFAULT '0', CONSTRAINT "UQ_7e3bec1281f739a96940f96830a" UNIQUE ("value"), CONSTRAINT "PK_e4aa99a3fa60ec3a37d1fc4e853" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "english_levels" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "label" character varying NOT NULL, "value" character varying NOT NULL, "description" text NOT NULL, "position" integer NOT NULL DEFAULT '0', CONSTRAINT "UQ_9de424ada0d8c6451086c9f3f66" UNIQUE ("value"), CONSTRAINT "PK_06a518260d8d108eb567cdfd075" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "sets" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "name" character varying NOT NULL, "description" character varying NOT NULL, "englishLevelId" uuid, "userId" uuid, CONSTRAINT "PK_5d15ed8b3e2a5cb6e9c9921d056" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "googleId" character varying NOT NULL, "email" character varying NOT NULL, "firstName" character varying NOT NULL, "lastName" character varying NOT NULL, "pictureId" uuid, CONSTRAINT "UQ_f382af58ab36057334fb262efd5" UNIQUE ("googleId"), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "REL_ded12396ab7ff578ac34eba5b9" UNIQUE ("pictureId"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "auth_devices" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "identifierHash" character varying(64) NOT NULL, "userAgent" text, "lastSeenAt" TIMESTAMP WITH TIME ZONE NOT NULL, "userId" uuid, CONSTRAINT "PK_a65bdebf3b888127e62fc5a5ffa" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_1dc323f2742061d5f64e8a472f" ON "auth_devices" ("userId", "identifierHash") `,
    );
    await queryRunner.query(
      `CREATE TABLE "auth_refresh_tokens" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "tokenHash" character varying(64) NOT NULL, "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL, "usedAt" TIMESTAMP WITH TIME ZONE, "revokedAt" TIMESTAMP WITH TIME ZONE, "sessionId" uuid, CONSTRAINT "PK_df6893d2063a4ea7bbf1eda31e5" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_217532055d258eab07b3ed14ed" ON "auth_refresh_tokens" ("sessionId", "createdAt") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_0a46a10e3f12d2f654f448133a" ON "auth_refresh_tokens" ("tokenHash") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."auth_session_history_event_enum" AS ENUM('created', 'refreshed', 'loggedOut', 'revoked', 'reuseDetected')`,
    );
    await queryRunner.query(
      `CREATE TABLE "auth_session_history" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "event" "public"."auth_session_history_event_enum" NOT NULL, "ipAddress" character varying(64) NOT NULL, "userAgent" text, "sessionId" uuid, CONSTRAINT "PK_c90ae2a63cb25c59dc202b4eb54" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_a729a20cbab55ae766b6201ffd" ON "auth_session_history" ("sessionId", "createdAt") `,
    );
    await queryRunner.query(
      `CREATE TABLE "auth_sessions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userAgent" text, "ipAddress" character varying(64) NOT NULL, "lastActivityAt" TIMESTAMP WITH TIME ZONE NOT NULL, "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL, "revokedAt" TIMESTAMP WITH TIME ZONE, "revokeReason" character varying(64), "currentRefreshTokenHash" character varying(64) NOT NULL, "userId" uuid, "deviceId" uuid, CONSTRAINT "PK_641507381f32580e8479efc36cd" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_9d7d0179ec0d0a33f1e84db45f" ON "auth_sessions" ("userId", "revokedAt", "expiresAt") `,
    );
    await queryRunner.query(
      `CREATE TABLE "sets_topics" ("setId" uuid NOT NULL, "topicId" uuid NOT NULL, CONSTRAINT "PK_2af3448cc1366c8ca8ab62d5ae9" PRIMARY KEY ("setId", "topicId"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_ecae26803479c4d81b3d98f2b9" ON "sets_topics" ("setId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_5ee1bc71d50d28075369b097a4" ON "sets_topics" ("topicId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "storage_files" ADD CONSTRAINT "FK_26db231ba09805c78d4e4fc6f54" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "cards" ADD CONSTRAINT "FK_808135de460cd30d6f145585819" FOREIGN KEY ("termImageId") REFERENCES "storage_files"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "cards" ADD CONSTRAINT "FK_285ec2d5daf3c2cf91e98d68154" FOREIGN KEY ("definitionImageId") REFERENCES "storage_files"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "cards" ADD CONSTRAINT "FK_11a155fd4cac8a6ac94fb1d6a2c" FOREIGN KEY ("setId") REFERENCES "sets"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sets" ADD CONSTRAINT "FK_79f547347ba7da7c79785a05dc3" FOREIGN KEY ("englishLevelId") REFERENCES "english_levels"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sets" ADD CONSTRAINT "FK_264696c515efbaa9f2bd217862e" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_ded12396ab7ff578ac34eba5b9f" FOREIGN KEY ("pictureId") REFERENCES "storage_files"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "auth_devices" ADD CONSTRAINT "FK_6896ad136b9b5e7ce9fa37ec159" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "auth_refresh_tokens" ADD CONSTRAINT "FK_cff2ac8c5402b0a9bc8f5f40e14" FOREIGN KEY ("sessionId") REFERENCES "auth_sessions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "auth_session_history" ADD CONSTRAINT "FK_cb55cfc347e83c9002fac39d9c3" FOREIGN KEY ("sessionId") REFERENCES "auth_sessions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "auth_sessions" ADD CONSTRAINT "FK_925b24d7fc2f9324ce972aee025" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "auth_sessions" ADD CONSTRAINT "FK_44d3924f19801e24e1920107a02" FOREIGN KEY ("deviceId") REFERENCES "auth_devices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sets_topics" ADD CONSTRAINT "FK_ecae26803479c4d81b3d98f2b91" FOREIGN KEY ("setId") REFERENCES "sets"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "sets_topics" ADD CONSTRAINT "FK_5ee1bc71d50d28075369b097a47" FOREIGN KEY ("topicId") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "sets_topics" DROP CONSTRAINT "FK_5ee1bc71d50d28075369b097a47"`,
    );
    await queryRunner.query(
      `ALTER TABLE "sets_topics" DROP CONSTRAINT "FK_ecae26803479c4d81b3d98f2b91"`,
    );
    await queryRunner.query(
      `ALTER TABLE "auth_sessions" DROP CONSTRAINT "FK_44d3924f19801e24e1920107a02"`,
    );
    await queryRunner.query(
      `ALTER TABLE "auth_sessions" DROP CONSTRAINT "FK_925b24d7fc2f9324ce972aee025"`,
    );
    await queryRunner.query(
      `ALTER TABLE "auth_session_history" DROP CONSTRAINT "FK_cb55cfc347e83c9002fac39d9c3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "auth_refresh_tokens" DROP CONSTRAINT "FK_cff2ac8c5402b0a9bc8f5f40e14"`,
    );
    await queryRunner.query(
      `ALTER TABLE "auth_devices" DROP CONSTRAINT "FK_6896ad136b9b5e7ce9fa37ec159"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "FK_ded12396ab7ff578ac34eba5b9f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "sets" DROP CONSTRAINT "FK_264696c515efbaa9f2bd217862e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "sets" DROP CONSTRAINT "FK_79f547347ba7da7c79785a05dc3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "cards" DROP CONSTRAINT "FK_11a155fd4cac8a6ac94fb1d6a2c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "cards" DROP CONSTRAINT "FK_285ec2d5daf3c2cf91e98d68154"`,
    );
    await queryRunner.query(
      `ALTER TABLE "cards" DROP CONSTRAINT "FK_808135de460cd30d6f145585819"`,
    );
    await queryRunner.query(
      `ALTER TABLE "storage_files" DROP CONSTRAINT "FK_26db231ba09805c78d4e4fc6f54"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_5ee1bc71d50d28075369b097a4"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_ecae26803479c4d81b3d98f2b9"`,
    );
    await queryRunner.query(`DROP TABLE "sets_topics"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_9d7d0179ec0d0a33f1e84db45f"`,
    );
    await queryRunner.query(`DROP TABLE "auth_sessions"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_a729a20cbab55ae766b6201ffd"`,
    );
    await queryRunner.query(`DROP TABLE "auth_session_history"`);
    await queryRunner.query(
      `DROP TYPE "public"."auth_session_history_event_enum"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_0a46a10e3f12d2f654f448133a"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_217532055d258eab07b3ed14ed"`,
    );
    await queryRunner.query(`DROP TABLE "auth_refresh_tokens"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_1dc323f2742061d5f64e8a472f"`,
    );
    await queryRunner.query(`DROP TABLE "auth_devices"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TABLE "sets"`);
    await queryRunner.query(`DROP TABLE "english_levels"`);
    await queryRunner.query(`DROP TABLE "topics"`);
    await queryRunner.query(`DROP TABLE "cards"`);
    await queryRunner.query(`DROP TABLE "storage_files"`);
  }
}
