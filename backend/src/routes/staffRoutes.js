import express from "express";
import { getMaintenanceStaff } from "../controllers/staffController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/maintenance", protect, authorize("ADMIN"), getMaintenanceStaff);

export default router;
