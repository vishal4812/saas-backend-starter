import 'dotenv/config';
import bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import prisma from '../config/db';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const ADMIN_NAME = process.env.ADMIN_NAME || 'Admin User';

const seedAdmin = async (): Promise<void> => {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('Missing ADMIN_EMAIL or ADMIN_PASSWORD in environment');
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const existingUser = await prisma.user.findUnique({ where: { email: ADMIN_EMAIL } });

  if (existingUser) {
    await prisma.user.update({
      where: { id: existingUser.id },
      data: { role: Role.ADMIN, password: passwordHash },
    });
    console.log(`Updated existing user as ADMIN: ${ADMIN_EMAIL}`);
    return;
  }

  await prisma.user.create({
    data: {
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: passwordHash,
      role: Role.ADMIN,
    },
  });

  console.log(`Created ADMIN user: ${ADMIN_EMAIL}`);
};

seedAdmin()
  .catch((error) => {
    console.error('Failed to seed admin:', error.message || error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
