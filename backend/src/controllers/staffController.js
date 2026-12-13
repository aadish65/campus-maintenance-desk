import prisma from "../config/prisma.js";

// ADMIN: Return maintenance staff members for complaint assignment.
export const getMaintenanceStaff = async (_req, res) => {
  try {
    const staff = await prisma.user.findMany({
      where: { role: "MAINTENANCE_STAFF" },
      select: {
        id: true,
        name: true,
        email: true,
      },
      orderBy: { name: "asc" },
    });

    return res.json({ staff });
  } catch (error) {
    console.error("Failed to retrieve maintenance staff:", error);
    return res.status(500).json({
      message: "Failed to retrieve maintenance staff",
    });
  }
};
