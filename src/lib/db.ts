import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";

function stripQuotes(value: string) {
  return value.replace(/^["']|["']$/g, "").trim();
}

function getDatabaseConfig() {
  const isProduction = process.env.NODE_ENV === "production";
  const dbUrlEnvironmentVariable = isProduction
    ? "DATABASE_URL"
    : "LOCAL_DATABASE_URL";
  const rawDbUrl = process.env[dbUrlEnvironmentVariable] || "";
  const dbUrl = stripQuotes(rawDbUrl);

  if (!isProduction && !dbUrl) {
    throw new Error("LOCAL_DATABASE_URL must be set for local development.");
  }

  let host = stripQuotes(process.env.DB_HOST || (isProduction ? "" : "127.0.0.1"));
  let port = Number(stripQuotes(process.env.DB_PORT || "3306")) || 3306;
  let user = stripQuotes(process.env.DB_USER || "");
  let password = stripQuotes(process.env.DB_PASSWORD || "");
  let database = stripQuotes(process.env.DB_NAME || "leave_management");

  if (dbUrl) {
    let url: URL;
    try {
      url = new URL(dbUrl.replace(/^mysql:\/\//i, "mariadb://"));
    } catch {
      throw new Error(`${dbUrlEnvironmentVariable} is not a valid MySQL connection URL.`);
    }

    host = url.hostname;
    port = url.port ? parseInt(url.port, 10) : 3306;
    user = decodeURIComponent(url.username);
    password = decodeURIComponent(url.password);
    database = decodeURIComponent(url.pathname.replace(/^\//, "").split("?")[0]);
  }

  if (!host || !user || !database) {
    throw new Error("Database host, user, and database name must be configured.");
  }

  console.log(`[DB Config] Connecting to ${user}@${host}:${port}/${database}`);

  return {
    host,
    port,
    user,
    password,
    database,
    allowPublicKeyRetrieval: true,
    connectionLimit: 10,
    connectTimeout: 30000,
    acquireTimeout: 30000,
  };
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function getPrismaClient() {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient({
      adapter: new PrismaMariaDb(getDatabaseConfig()),
    });
  }

  return globalForPrisma.prisma;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = getPrismaClient();
    const value = Reflect.get(client, property, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
