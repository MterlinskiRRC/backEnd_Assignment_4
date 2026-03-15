import express from "express";
import { requestLogger } from "./api/v1/middleware/logging";
import { errorHandler } from "./api/v1/middleware/errorHandler";
import healthRoutes from "./api/v1/routes/healthRoutes";
import authRoutes from "./api/v1/routes/authRoutes";
import loanRoutes from "./api/v1/routes/loanRoutes";

const app = express();

app.use(requestLogger);

app.use(express.json());

// Routes
app.use("/api/v1", healthRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/loans", loanRoutes);

app.use(errorHandler);

export default app;
