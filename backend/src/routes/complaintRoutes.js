import express from "express";
import {
  assignComplaint,
  updateComplaintPriority,
} from "../controllers/complaintController.js";

import {
  getAssignedComplaints,
  updateComplaintStatus,
} from "../controllers/complaintController.js";
import {
  createComplaint,
  getMyComplaints,
  getMyComplaintById,
  getAllComplaints,
} from "../controllers/complaintController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Student routes
router.post(
  "/",
  protect,
  authorize("STUDENT"),
  createComplaint
);

router.get(
  "/my",
  protect,
  authorize("STUDENT"),
  getMyComplaints
);

router.get(
  "/my/:id",
  protect,
  authorize("STUDENT"),
  getMyComplaintById
);

// Admin route
router.get(
  "/",
  protect,
  authorize("ADMIN"),
  getAllComplaints
);
// Admin: Assign complaint
router.patch(
  "/:id/assign",
  protect,
  authorize("ADMIN"),
  assignComplaint
);

// Admin: Update priority
router.patch(
  "/:id/priority",
  protect,
  authorize("ADMIN"),
  updateComplaintPriority
);
// Staff: View assigned complaints
router.get(
  "/assigned",
  protect,
  authorize("MAINTENANCE_STAFF"),
  getAssignedComplaints
);

// Staff: Update complaint status
router.patch(
  "/:id/status",
  protect,
  authorize("MAINTENANCE_STAFF"),
  updateComplaintStatus
);
export default router;