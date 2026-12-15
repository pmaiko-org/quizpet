import { initializeTelemetry } from "@quizpet/telemetry";

initializeTelemetry();

import { NestFactory } from "@nestjs/core";
import { WsAdapter } from "@nestjs/platform-ws";
import { AppModule } from "./app.module";
import { ValidationPipe } from "@nestjs/common";
import { GLOBAL_PREFIX } from "./config/constants";
import { setupOpenApi } from "./openapi";
import cookieParser from "cookie-parser";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { createValidationException } from "./common/exceptions/validation.exception";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableShutdownHooks();
  app.set("trust proxy", 1);
  app.use(cookieParser());
  app.useWebSocketAdapter(new WsAdapter(app));
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      stopAtFirstError: true,
      exceptionFactory: createValidationException,
    }),
  );
  app.setGlobalPrefix(GLOBAL_PREFIX);
  setupOpenApi(app);
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
