import { DataSourceOptions } from "typeorm";
import { databaseConfig } from "../config/configuration";

export function databaseOptions(): DataSourceOptions {
  const { cmsDatabase, ...db } = databaseConfig();
  if (
    !process.env.DB_DATABASE ||
    db.database === cmsDatabase ||
    db.database === "cms"
  ) {
    throw new Error("DB_DATABASE must point to the backend database");
  }

  const extension = __filename.endsWith(".ts") ? "ts" : "js";
  return {
    type: "postgres",
    ...db,
    entities: [__dirname + "/../features/**/*.entity." + extension],
    migrations: [__dirname + "/migrations/*." + extension],
    synchronize: false,
  };
}
