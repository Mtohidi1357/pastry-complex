import "dotenv/config";
import { readFileSync } from "node:fs";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";

function databaseTls() {
  const setting = process.env.DATABASE_SSL ?? "false";

  if(setting !== "true" && setting !== "false") {
    throw new Error("DATABSE_SSL must be true or false.");
  }
  if (setting === "false") return undefined;

  const inline = process.env.DATABASE_CA_CERT;
  const file = process.env.DATABASE_CA_PATH;

  if (inline && file) {
    throw new Error(
      "Set only DATABASE_CA_CERT or DATABASE_CA_PATH, not both."
    );
  }

  const ca = (
    inline
    ? inline.replace(/\\n/g, "\n")
    : file
      ? readFileSync(file, "utf8")
      : ""
  ).trim();

  if (
    !ca.includes("-----BEGIN CERTIFICATE-----") ||
    !ca.includes("-----END CERTIFICATE")
  ) {
    throw new Error(
      "TLS requires a PEM certificate in DATABASE_CA_CERT or DATABASE_CA_PATH."
    );
  }

  return {
    ca,
    rejectUnauthorized: true,
    minVersion: "TLSv1.2" as const,
  };
}

function createPrismaClient() {
  const host = process.env.DATABASE_HOST;
  const ssl = databaseTls();

  if (host?.toLowerCase().endsWith(".tidbcloud.com") && !ssl) {
    throw new Error(
      "TiDB Cloud requires DATABASE_SSL=true and a CA certificate."
    );
  }

  const adapter = new PrismaMariaDb({
    host,
    port: Number(process.env.DATABASE_PORT),
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_NAME,
    connectionLimit: 5,
    ...(ssl ? {ssl} : {}),
  });

  return new PrismaClient({adapter});
}

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma
}

// const adapter = new PrismaMariaDb({
//   host: process.env.DATABASE_HOST!,
//   port: Number(process.env.DATABASE_PORT),
//   user: process.env.DATABASE_USER!,
//   password: process.env.DATABASE_PASSWORD!,
//   database: process.env.DATABASE_NAME!,
//   connectionLimit: 5,
// });

// const globalForPrisma = globalThis as typeof globalThis & {
//   prisma?: PrismaClient;
// };

// export const prisma =
//   globalForPrisma.prisma ??
//   new PrismaClient({
//     adapter,
//   });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}