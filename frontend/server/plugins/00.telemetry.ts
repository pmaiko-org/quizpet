import { initializeTelemetry } from "@quizpet/telemetry";

export default defineNitroPlugin(() => {
  initializeTelemetry();
});
