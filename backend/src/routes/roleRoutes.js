import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/student", protect, authorize("STUDENT"), (req, res) => {
  res.json({ message: "Student access granted", user: req.user });
});

router.get("/admin", protect, authorize("ADMIN"), (req, res) => {
  res.json({ message: "Admin access granted", user: req.user });
});

router.get("/staff", protect, authorize("MAINTENANCE_STAFF"), (req, res) => {
  res.json({ message: "Maintenance staff access granted", user: req.user });
});

export default router;
