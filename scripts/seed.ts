import env from "@next/env";
import { getDb } from "../src/lib/db/client";
import { seedDatabase } from "../src/lib/combine/seed";
env.loadEnvConfig(process.cwd());
await seedDatabase(await getDb());
console.log("Recipes ready");
