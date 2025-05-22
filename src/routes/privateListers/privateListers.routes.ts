import express from "express";
import authRouter from "./auth/auth.routes";

const privateListersRouter = express.Router();

privateListersRouter.use("/auth", authRouter);

export default privateListersRouter;
