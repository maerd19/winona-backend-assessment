import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import * as profileController from "../controllers/profileController";

const router = Router();

router.get("/profile", authMiddleware, profileController.getProfile);

export default router;
