// MongoDB in Prisma 7 uses the query engine without a SQL driver adapter.
// PrismaClientOptions requires `adapter` or `accelerateUrl` (SQL/Accelerate pattern),
// but MongoDB is handled by the Prisma query engine which reads DATABASE_URL at runtime.
import { PrismaClient } from "@/generated/prisma/client"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const prisma = globalForPrisma.prisma ?? new PrismaClient({} as any)

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
