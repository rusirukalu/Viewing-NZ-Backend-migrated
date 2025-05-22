import { Request, Response, NextFunction } from "express";
import admin from "../config/firebase";
import { PrismaClient } from "@prisma/client";

declare global {
  namespace Express {
    export interface Request {
      user?: authenticatedUser;
    }
  }
}

export interface authenticatedUser {
  id: number;
  firebaseUid: string;
}

const prisma = new PrismaClient();

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const idToken = authHeader.split(" ")[1];

  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);

    const user = await prisma.user.findUnique({
      where: { firebaseUid: decodedToken.uid },
    });

    if (!user) {
      res.status(401).json({ error: "Invalid or expired token" });
      return;
    }

    req.user = {
      id: user.id,
      firebaseUid: user.firebaseUid ?? "",
    };
    console.log("user name is ", user.name);
    console.log("user id is ", user.id);

    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid or expired token" });
    return;
  }
};
