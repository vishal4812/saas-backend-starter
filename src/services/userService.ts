import prisma from '../config/db';

export const getAllUsers = async () => {
  return prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
};

export const getUserById = async (id: string) => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
  if (!user) throw new Error('User not found');
  return user;
};

export const updateUser = async (id: string, data: { name?: string; email?: string }) => {
  const user = await prisma.user.update({
    where: { id },
    data,
    select: { id: true, name: true, email: true, role: true },
  });
  return user;
};

export const deleteUser = async (id: string) => {
  await prisma.user.delete({ where: { id } });
};
