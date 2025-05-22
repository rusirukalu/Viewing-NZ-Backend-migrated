import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const findUserByFirebaseId = async (firebaseId: string) => {
  return await prisma.user.findUnique({
    where: { firebaseUid: firebaseId },
  });
};

export const findUserByEmail = async (email: string) => {
  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });
    return user;
  } catch (err) {
    console.error("Error in findUserByEmail:", err);
    throw err;
  }
};

export const createUser = async (
  name: string,
  email: string,
  phoneNumber: string,
  firebaseUid: string
) => {
  try {
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        phoneNumber,
        firebaseUid,
      },
    });
    const homeSeeker = await prisma.homeSeeker.create({
      data: {
        userId: newUser.id,
      },
    });
    return newUser;
  } catch (err) {
    console.error("Error in createUser:", err);
    throw err;
  }
};

export const getUserById = async (userId: string) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: Number(userId) },
      select: {
        name: true,
        email: true,
        firebaseUid: true,
        isHomeSeeker: true,
        isPrivateLister: true,
      },
    });
    return user;
  } catch (err) {
    console.error("Error in getUserById:", err);
    throw err;
  }
};
