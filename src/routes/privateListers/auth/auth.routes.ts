import exprress from "express";
import { signupController } from "./auth.controller";
import { authenticate } from "../../../middleware/authMiddleware";

const authRouter = exprress.Router();

authRouter.post("/signup", authenticate, signupController);

export default authRouter;
