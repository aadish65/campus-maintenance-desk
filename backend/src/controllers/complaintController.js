import prisma from "../config/prisma.js";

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
    } = req.body;

    if (!title || !description || !category || !block) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    const complaint = await prisma.complaint.create({
      data: {
        title,
        description,
        category,
        priority: priority || "MEDIUM",
        block,
        room,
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
    res.status(500).json({
      message: "Failed to retrieve complaints",
    });
  }
};

// STUDENT: Get single complaint
export const getMyComplaintById = async (req, res) => {
  try {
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
    res.status(500).json({
      message: "Failed to retrieve complaints",
    });
  }
};
// ADMIN: Assign complaint to maintenance staff
export const assignComplaint = async (req, res) => {
  try {
    const complaintId = Number(req.params.id);
    const { staffId } = req.body;

    if (!Number.isInteger(complaintId) || complaintId <= 0 ||
        !Number.isInteger(Number(staffId))) {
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
    res.status(500).json({
      message: "Failed to assign complaint",
    });
  }
};

// ADMIN: Update complaint priority
export const updateComplaintPriority = async (req, res) => {
  try {
    const { priority } = req.body;

    const allowedPriorities = ["LOW", "MEDIUM", "HIGH", "URGENT"];

    if (!allowedPriorities.includes(priority)) {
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
    const { status } = req.body;

    const allowedStatuses = ["IN_PROGRESS", "RESOLVED"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid complaint status",
      });
    }

    const complaint = await prisma.complaint.findFirst({
      where: {
        id: complaintId,
        assignedToId: req.user.id,
      },
    });

    if (!complaint) {
      return res.status(404).json({
        message: "Assigned complaint not found",
      });
    }

    const updatedComplaint = await prisma.complaint.update({
      where: { id: complaintId },
      data: {
        status,
        resolvedAt: status === "RESOLVED" ? new Date() : null,
      },
    });

    res.json({
      message: "Complaint status updated",
      complaint: updatedComplaint,
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update complaint status",
    });
  }
};