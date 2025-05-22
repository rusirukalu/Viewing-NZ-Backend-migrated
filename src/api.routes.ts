import express from "express";
import featureRouter from "./feature.routes";

const apiRouter = express.Router();

apiRouter.use("/app", featureRouter);

export default apiRouter;
