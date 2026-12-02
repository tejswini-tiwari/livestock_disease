import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { config } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware.js";
import { createRateLimiter } from "./middleware/rateLimitMiddleware.js";
import { apiRouter } from "./routes/index.js";
import { seedDatabase } from "./services/store.js";

export function createApp() {
  seedDatabase();

  const app = express();

  app.set("trust proxy", 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
    }),
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (config.corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error(`Origin ${origin} is not allowed by CORS.`));
      },
      credentials: true,
    }),
  );

  app.use(express.json({ limit: "256kb" }));
  app.use(cookieParser());

  const globalApiLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 300,
    message: "Too many API requests. Please slow down.",
    skip: () => config.isTest && process.env.ENABLE_TEST_RATE_LIMIT !== "true",
  });

  app.use("/api", globalApiLimiter, apiRouter);
  app.use("/api", notFoundHandler);

  app.use(errorHandler);

  return app;
}
