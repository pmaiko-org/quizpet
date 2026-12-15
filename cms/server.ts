import { initializeTelemetry } from "@quizpet/telemetry";

initializeTelemetry();

import { createStrapi } from "@strapi/strapi";

void createStrapi({ appDir: process.cwd(), distDir: __dirname }).start();
