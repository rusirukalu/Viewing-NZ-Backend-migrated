import express from "express";
import { getUserProfileController, loginController, signupController } from "./auth.controller";
import { auth } from "firebase-admin";
import { authenticate } from "../../../middleware/authMiddleware";

const authRouter = express.Router();

authRouter.post("/signup", signupController);
authRouter.post("/login", loginController);

authRouter.get("/get-user-profile", authenticate, getUserProfileController)

export default authRouter;
