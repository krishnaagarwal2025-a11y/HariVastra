import { PrismaClient } from "@/generated/prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";
import { env } from "cloudflare:workers";

function createPrismaClient(): PrismaClient {
  const workersEnv = env as unknown as { DB?: D1Database };
  if (workersEnv?.DB) {
    const adapter = new PrismaD1(workersEnv.DB);
    return new PrismaClient({ adapter });
  }
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

// Per-request lazy proxy so the Cloudflare D1 binding (env.DB) is always
// resolved inside the active Worker request context.
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = createPrismaClient();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
