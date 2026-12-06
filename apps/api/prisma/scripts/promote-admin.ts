import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const emailArg = process.argv[2]?.trim().toLowerCase();
  if (!emailArg) {
    console.error('Usage: pnpm --filter @cubilingo/api admin:promote <email>');
    process.exitCode = 1;
    return;
  }

  const user = await prisma.user.findUnique({
    where: { email: emailArg },
    select: { id: true, email: true, username: true, role: true },
  });

  if (!user) {
    console.error(`[admin:promote] No user found with email "${emailArg}"`);
    process.exitCode = 1;
    return;
  }

  if (user.role === 'ADMIN') {
    console.log(`[admin:promote] User "${user.email}" (${user.username}) is already an ADMIN.`);
    return;
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { role: 'ADMIN' },
  });

  console.log(`[admin:promote] Promoted "${user.email}" (${user.username}) to ADMIN.`);
}

main()
  .catch((error) => {
    console.error('[admin:promote] Failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
