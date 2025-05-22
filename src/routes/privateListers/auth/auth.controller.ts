import { Request, Response } from "express";
import { createPrivateLister } from "./auth.repository";
import { signupPrivateListerEmail } from "../../../services/aws/awsSES.service";

export const signupController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized: User not authenticated" });
      return;
    }

    const userId = req.user.id;
    const { firstName, lastName, dob, streetAddress, apt } = req.body;

    if (!userId || !firstName || !lastName || !dob || !streetAddress || !apt) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }

    const lister = await createPrivateLister(
      userId,
      firstName,
      lastName,
      dob,
      streetAddress,
      apt
    );

    if (!lister.User.email) {
      throw new Error("User email is null or undefined");
    }

    await signupPrivateListerEmail(lister.User.email, firstName);

    res.status(201).json({
      message: "private-lister-created-successfully",
      privateLister: {
        id: lister.id,
        userId: lister.userId,
        firstName: lister.firstName,
        lastName: lister.lastName,
        phoneNumber: lister.User.phoneNumber,
        email: lister.User.email,
        firebaseUid: lister.User.firebaseUid,
        isPrivateLister: lister.User.isPrivateLister,
      },
    });
  } catch (err) {
    console.error("Error in signupController, ", err);
    res.status(500).json({ error: "unexpected-error-occurred" });
  }
};
