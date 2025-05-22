import express from "express";
import seekersRouter from "./routes/seekers/seekers.routes";
import privateListersRouter from "./routes/privateListers/privateListers.routes";

const featureRouter = express.Router();

featureRouter.use("/seekers", seekersRouter);
featureRouter.use("/privateListers", privateListersRouter);

export default featureRouter;
