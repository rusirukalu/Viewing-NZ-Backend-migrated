import express, { Application } from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import { generateIdToken } from "./config/firebase";
import logger from "./utils/logger";
import rateLimit from "express-rate-limit";
import apiRoute from "./api.routes";

dotenv.config();

const host = "0.0.0.0";
const port = process.env.API_PORT ? Number(process.env.API_PORT) : 5001;

const app: Application = express();

app.use(express.json());
app.use(cookieParser());
app.use(logger);
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = ["http://localhost:5173"];
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept"],
    credentials: true,
  })
);

app.set("trust proxy", 1);

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 250,
});
app.use(limiter);

generateIdToken();

app.use("/api", apiRoute);

app.get("/", (_, res) => {
  res.send({ message: "Server is running fine" });
});

app.listen(port, host, () => {
  console.log(`[ READY ] Server running on http://localhost:${port}`);
});
