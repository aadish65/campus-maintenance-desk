import express from "express";

import {
  createCleaningArea,
  getCleaningAreas,
  completeCleaning,
  getCleaningHistory,
} from "../controllers/cleaningController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/areas",
  protect,
  authorize("CLEANING_SUPERVISOR"),
  createCleaningArea
);

router.get(
  "/areas",
  protect,
  authorize("CLEANING_SUPERVISOR"),
  getCleaningAreas
);

router.post(
  "/areas/:id/complete",
  protect,
  authorize("CLEANING_SUPERVISOR"),
  completeCleaning
);

router.get(
  "/history",
  protect,
  authorize("CLEANING_SUPERVISOR"),
  getCleaningHistory
);

export default router;