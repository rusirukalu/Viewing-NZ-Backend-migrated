import { Request, Response } from "express";
import { createUser, findUserByFirebaseId, getUserById } from "./auth.repository";
import admin from "../../../config/firebase";
import { signupEmail } from "../../../services/aws/awsSES.service";
import { get } from "http";

export const loginController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { idToken } = req.body;
    const decodedToken = await admin.auth().verifyIdToken(idToken);

    if (!decodedToken) {
      res.status(401).json({ error: "invalid-firebase-id" });
      return;
    }

    const existingUser = await findUserByFirebaseId(decodedToken.uid);
    res
      .status(200)
      .json({ message: "user-login-successfully", user: existingUser });
  } catch (err) {
    if (err instanceof Error) {
      res.status(400).json({ error: err.message });
    } else {
      res.status(400).json({ error: "unexpected-error-occured" });
    }
  }
};

export const signupController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { name, email, phoneNumber, firebaseId, idToken, type } = req.body;

    if (type !== "login" && type !== "register") {
      res.status(400).json({ error: "invalid-type" });
      return;
    }

    if (!firebaseId || !idToken || (type === "register" && (!name || !email))) {
      res.status(400).json({ error: "missing-required-fields" });
      return;
    }

    const decodedToken = await admin.auth().verifyIdToken(idToken);
    if (!decodedToken || decodedToken.uid !== firebaseId) {
      res.status(401).json({ error: "invalid-firebase-token" });
      return;
    }

    if (type === "login") {
      const existingUser = await findUserByFirebaseId(firebaseId);
      if (!existingUser) {
        res.status(404).json({ error: "user-not-found" });
        return;
      }

      res.status(200).json({
        message: "login-successful",
        user: {
          id: existingUser.id,
          name: existingUser.name,
          email: existingUser.email,
          phoneNumber: existingUser.phoneNumber,
          firebaseUid: existingUser.firebaseUid,
        },
      });
      return;
    }

    // type === "register"
    const existingUser = await findUserByFirebaseId(firebaseId);
    if (existingUser) {
      res.status(409).json({
        message: "user-exists",
        user: {
          id: existingUser.id,
          name: existingUser.name,
          email: existingUser.email,
          phoneNumber: existingUser.phoneNumber,
          firebaseUid: existingUser.firebaseUid,
        },
      });
      return;
    }

    const newUser = await createUser(name, email, phoneNumber, firebaseId);
    await signupEmail(email, name);

    res.status(201).json({
      message: "user-created-successfully",
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phoneNumber: newUser.phoneNumber,
        firebaseUid: newUser.firebaseUid,
      },
    });
  } catch (err) {
    console.error("Error in signupController:", err);
    res.status(500).json({ error: "unexpected-error-occurred" });
  }
};

export const getUserProfileController = async (req: Request, res: Response) => {
  try {
    const user = req.user?.id;
    if (!user) {
      res.status(401).json({ error: "unauthorized" });
      return;
    }

    const userProfile = await getUserById(String(user));

    if (!userProfile) {
      res.status(404).json({ error: "user-not-found" });
      return;
    }
    res.status(200).json({
      message: "user-profile-retrieved",
      user: {
        name: userProfile.name,
        email: userProfile.email,
        firebaseUid: userProfile.firebaseUid,
        isHomeSeeker: userProfile.isHomeSeeker,
        isPrivateLister: userProfile.isPrivateLister,
      },
    });
  } catch (err) {
    console.error("Error in getUserProfileController:", err);
    res.status(500).json({ error: "unexpected-error-occurred" });
  }
};
