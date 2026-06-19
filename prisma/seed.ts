import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  await prisma.user.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, username: "default", email: "default@local", password: "x" },
  });
  console.log("Default user created");
}

main().finally(() => prisma.$disconnect());
