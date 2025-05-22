import { PrismaClient, Prisma } from "@prisma/client";

const prisma = new PrismaClient();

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

export const findUserById = async (id: number) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
    });
    return user;
  } catch (err) {
    console.error("Error in findUserById repository, ", err);
    throw err;
  }
};

export const updateUserById = async (
  id: number,
  data: Prisma.UserUpdateInput
) => {
  try {
    const user = await prisma.user.update({
      where: { id },
      data,
    });
    return user;
  } catch (err) {
    console.error("Error in updateUser repository, ", err);
    throw err;
  }
};

export const createPrivateLister = async (
  userId: number,
  firstName: string,
  lastName: string,
  dob: string,
  streetAddress: string,
  apt: string
) => {
  try {
    await prisma.user.update({
      where: { id: userId },
      data: { isPrivateLister: true },
    });

    const privateLister = await prisma.privateLister.create({
      data: {
        userId,
        firstName,
        lastName,
        dob,
        streetAddress,
        apt,
      },
      include: {
        User: {
          select: {
            email: true,
            firebaseUid: true,
            phoneNumber: true,
            isPrivateLister: true,
          },
        },
      },
    });

    return privateLister;
  } catch (err) {
    console.error("Error in createPrivateLister repository, ", err);
    throw err;
  }
};
