import prisma from "../config/prisma.js";

const complaintCategories = [
  "ELECTRICAL",
  "PLUMBING",
  "CLEANING",
  "FURNITURE",
  "INTERNET",
  "OTHER",
];
const complaintPriorities = ["LOW", "MEDIUM", "HIGH", "URGENT"];
const complaintIdFrom = (value) => Number.isInteger(Number(value)) && Number(value) > 0;

// STUDENT: Submit complaint
export const createComplaint = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      priority,
      block,
      room,
    } = req.body || {};

    if (
      typeof title !== "string" ||
      typeof description !== "string" ||
      typeof category !== "string" ||
      typeof block !== "string" ||
      !title.trim() ||
      !description.trim() ||
      !block.trim()
    ) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    if (
      !complaintCategories.includes(category) ||
      (priority !== undefined && !complaintPriorities.includes(priority)) ||
      (room !== undefined && room !== null && typeof room !== "string")
    ) {
      return res.status(400).json({
        message: "Invalid complaint category, priority, or room",
      });
    }

    const complaint = await prisma.complaint.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        category,
        priority: priority || "MEDIUM",
        block: block.trim(),
        room: room?.trim() || null,
        reportedById: req.user.id,
      },
    });

    res.status(201).json({
      message: "Complaint submitted successfully",
      complaint,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to submit complaint",
    });
  }
};

// STUDENT: Get own complaints
export const getMyComplaints = async (req, res) => {
  try {
    const complaints = await prisma.complaint.findMany({
      where: {
        reportedById: req.user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json({ complaints });
  } catch (error) {
    console.error("Failed to retrieve student complaints:", error);
    res.status(500).json({
      message: "Failed to retrieve complaints",
    });
  }
};

// STUDENT: Get single complaint
export const getMyComplaintById = async (req, res) => {
  try {
    if (!complaintIdFrom(req.params.id)) {
      return res.status(400).json({
        message: "Invalid complaint ID",
      });
    }

    const complaint = await prisma.complaint.findFirst({
      where: {
        id: Number(req.params.id),
        reportedById: req.user.id,
      },
    });

    if (!complaint) {
      return res.status(404).json({
        message: "Complaint not found",
      });
    }

    res.json({ complaint });
  } catch (error) {
    console.error("Failed to retrieve student complaint:", error);
    res.status(500).json({
      message: "Failed to retrieve complaint",
    });
  }
};

// ADMIN: Get all complaints
export const getAllComplaints = async (req, res) => {
  try {
    const complaints = await prisma.complaint.findMany({
      include: {
        reportedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json({ complaints });
  } catch (error) {
    console.error("Failed to retrieve complaints:", error);
    res.status(500).json({
      message: "Failed to retrieve complaints",
    });
  }
};
// ADMIN: Assign complaint to maintenance staff
export const assignComplaint = async (req, res) => {
  try {
    const complaintId = Number(req.params.id);
    const { staffId } = req.body || {};

    if (!complaintIdFrom(complaintId) || !complaintIdFrom(staffId)) {
      return res.status(400).json({
        message: "Valid complaint ID and staff ID are required",
      });
    }

    const staff = await prisma.user.findUnique({
      where: { id: Number(staffId) },
    });

    if (!staff || staff.role !== "MAINTENANCE_STAFF") {
      return res.status(400).json({
        message: "Invalid maintenance staff member",
      });
    }

    const complaint = await prisma.complaint.update({
      where: { id: complaintId },
      data: {
        assignedToId: staff.id,
        status: "IN_PROGRESS",
      },
    });

    res.json({
      message: "Complaint assigned successfully",
      complaint,
    });

  } catch (error) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Complaint not found",
      });
    }
    res.status(500).json({
      message: "Failed to assign complaint",
    });
  }
};

// ADMIN: Update complaint priority
export const updateComplaintPriority = async (req, res) => {
  try {
    const { priority } = req.body || {};

    if (!complaintIdFrom(req.params.id)) {
      return res.status(400).json({
        message: "Invalid complaint ID",
      });
    }
    if (!complaintPriorities.includes(priority)) {
      return res.status(400).json({
        message: "Invalid priority",
      });
    }

    const complaint = await prisma.complaint.update({
      where: { id: Number(req.params.id) },
      data: { priority },
    });

    res.json({
      message: "Priority updated successfully",
      complaint,
    });

  } catch (error) {
    console.error(error);
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Complaint not found",
      });
    }
    res.status(500).json({
      message: "Failed to update priority",
    });
  }
};
// STAFF: View assigned complaints
export const getAssignedComplaints = async (req, res) => {
  try {
    const complaints = await prisma.complaint.findMany({
      where: {
        assignedToId: req.user.id,
      },
      include: {
        reportedBy: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json({ complaints });

  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve assigned complaints",
    });
  }
};

// STAFF: Update complaint status
export const updateComplaintStatus = async (req, res) => {
  try {
    const complaintId = Number(req.params.id);
    const { status } = req.body || {};

    const allowedStatuses = ["IN_PROGRESS", "RESOLVED"];

    if (!complaintIdFrom(complaintId)) {
      return res.status(400).json({
        message: "Invalid complaint ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid complaint status",
      });
    }

    const result = await prisma.complaint.updateMany({
      where: {
        id: complaintId,
        assignedToId: req.user.id,
      },
      data: {
        status,
        resolvedAt: status === "RESOLVED" ? new Date() : null,
      },
    });

    if (result.count === 0) {
      return res.status(404).json({
        message: "Assigned complaint not found",
      });
    }

    const updatedComplaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
    });

    res.json({
      message: "Complaint status updated",
      complaint: updatedComplaint,
    });

  } catch (error) {
    console.error("Failed to update complaint status:", error);
    res.status(500).json({
      message: "Failed to update complaint status",
    });
  }
};