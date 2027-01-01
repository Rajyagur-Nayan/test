import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import routes from "./routes/index.js";
import { apiLimiter } from "./middlewares/rateLimit.middleware.js";
import {
  errorHandler,
  notFoundHandler,
} from "./middlewares/error.middleware.js";
import path from "path";

const app = express();

app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.clientUrls.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  }),
);

app.use(compression());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

if (!env.isProduction) {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined"));
}

// app.get("/", (_req, res) => {
//   res.status(200).json({
//     success: true,
//     message: "Meridian API is running",
//     health: "/api/v1/health",
//   });
// });

app.use("/api", apiLimiter);
app.use("/api/v1", routes);

app.use(express.static(path.join(import.meta.dirname, "dist")));

app.get("*", (req, res) => {
  res.sendFile(path.join(import.meta.dirname, "dist", "index.html"));
});

app.use(notFoundHandler);
app.use(errorHandler);
export default app;
