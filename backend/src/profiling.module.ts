import { ProfilerModule } from "@eleven-labs/nest-profiler";
import { TypeOrmCollectorModule } from "@eleven-labs/nest-profiler-typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    ProfilerModule.forRoot({ isGlobal: true }),
    TypeOrmCollectorModule.forRoot(),
  ],
})
export class ProfilingModule {}
