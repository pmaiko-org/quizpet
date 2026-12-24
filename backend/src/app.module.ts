import { databaseOptions } from "./database/options";
import { seedDatabase } from "./database/seeders/database.seed";
import { DataSource } from "typeorm";
import { Module, OnModuleInit } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import configuration from "./config/configuration";
import { AuthModule } from "./features/auth/auth.module";
import { AppService } from "./app.service";
import { AppController } from "./app.controller";
import { UsersModule } from "./features/users/users.module";
import { SetsModule } from "./features/sets/sets.module";
import { StorageModule } from "./features/storage/storage.module";
import { PitanyachkaModule } from "./features/pitanyachka/pitanyachka.module";
import { ScheduleModule } from "@nestjs/schedule";
import { RedisModule } from "./common/redis/redis.module";

const profilerEnabled = process.env.NODE_ENV === "development";

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({
      load: [configuration],
      isGlobal: true,
    }),
    RedisModule,
    TypeOrmModule.forRootAsync({
      useFactory: () => ({ ...databaseOptions(), migrationsRun: true }),
    }),
    AuthModule,
    UsersModule,
    SetsModule,
    StorageModule,
    PitanyachkaModule,
    ...(profilerEnabled
      ? [
          import("./profiling.module.js").then(({ ProfilingModule }) => ({
            module: ProfilingModule,
          })),
        ]
      : []),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements OnModuleInit {
  constructor(private readonly source: DataSource) {}

  async onModuleInit(): Promise<void> {
    await seedDatabase(this.source);
  }
}
