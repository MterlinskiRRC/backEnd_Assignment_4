import express from "express";
import { errorHandler } from "./api/v1/middleware/errorHandler";
import { accessLogger, errorLogger, consoleLogger } from "./api/v1/middleware/logger";
import healthRoutes from "./api/v1/routes/healthRoutes";
import authRoutes from "./api/v1/routes/authRoutes";
import loanRoutes from "./api/v1/routes/loanRoutes";
import userRoutes from "./api/v1/routes/userRoutes";
import adminRoutes from "./api/v1/routes/adminRoutes";

const app = express();

// Log all requests to access.log, errors to error.log, and dev output to console.
app.use(accessLogger);
app.use(errorLogger);
app.use(consoleLogger);

// Parse JSON request bodies.
app.use(express.json());

// Register API route groups.
app.use("/api/v1", healthRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/loans", loanRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/admin", adminRoutes);

// Keep global error handler last.
app.use(errorHandler);

export default app;
