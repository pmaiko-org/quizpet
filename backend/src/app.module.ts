import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import configuration, { TEnvironmentVariables } from "./config/configuration";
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
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService<TEnvironmentVariables>) => {
        const db = configService.get("db", { infer: true })!;

        return {
          type: "postgres",
          host: db.host,
          port: db.port,
          username: db.username,
          password: db.password,
          database: db.database,
          entities: [__dirname + "/features/**/*.entity{.ts,.js}"],
          synchronize: true,
          charset: "utf8mb4_unicode_ci",
        };
      },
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
export class AppModule {}
