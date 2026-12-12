import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Student dashboard
router.get(
  "/student",
  protect,
  authorize("STUDENT"),
  (req, res) => {
    res.json({
      message: "Student access granted",
      user: req.user,
    });
  }
);

// Admin dashboard
router.get(
  "/admin",
  protect,
  authorize("ADMIN"),
  (req, res) => {
    res.json({
      message: "Admin access granted",
      user: req.user,
    });
  }
);

// Maintenance staff dashboard
router.get(
  "/staff",
  protect,
  authorize("MAINTENANCE_STAFF"),
  (req, res) => {
    res.json({
      message: "Maintenance staff access granted",
      user: req.user,
    });
  }
);

// Cleaning supervisor dashboard
router.get(
  "/cleaning",
  protect,
  authorize("CLEANING_SUPERVISOR"),
  (req, res) => {
    res.json({
      message: "Cleaning supervisor access granted",
      user: req.user,
    });
  }
);

export default router;