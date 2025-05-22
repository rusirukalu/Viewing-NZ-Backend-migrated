import express from "express";
import authRouter from "./auth/auth.routes";
import userRouter from "./user/user.routes";
import listingRouter from "./listing/listing.routes";

const seekersRouter = express.Router();

seekersRouter.use("/auth", authRouter);
seekersRouter.use("/user", userRouter);
seekersRouter.use("/listing", listingRouter);

export default seekersRouter;
