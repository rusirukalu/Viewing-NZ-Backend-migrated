import express from "express";
import { authenticate } from "../../../middleware/authMiddleware";
import { getUserByIdController } from "./user.controller";

const userRouter = express.Router();

userRouter.get("/get-user/:id", authenticate, getUserByIdController);

export default userRouter;
