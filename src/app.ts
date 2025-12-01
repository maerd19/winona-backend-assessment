import express from "express";
import authRoutes from "./routes/auth";
import profileRoutes from "./routes/profile";

const app = express();
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/", profileRoutes);

export default app;
