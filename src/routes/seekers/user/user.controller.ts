import { Request, Response } from "express";
import { getUserById } from "./user.repository";

export const getUserByIdController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    if (isNaN(Number(id))) {
      res.status(400).json({ error: "Invalid user ID" });
      return;
    }
    const user = await getUserById(Number(id));
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    res.json(user);
  } catch (err) {
    console.error("Error in getUserByIdController, ", err);
    res.status(500).json("unexpected-error-occurred");
  }
};
