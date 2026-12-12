import prisma from "../config/prisma.js";

// Add a cleaning area
export const createCleaningArea = async (req, res) => {
  try {
    const { name, location, description } = req.body;

    if (!name || !location) {
      return res.status(400).json({
        message: "Name and location are required",
      });
    }

    const area = await prisma.cleaningArea.create({
      data: { name, location, description },
    });

    res.status(201).json({
      message: "Cleaning area created",
      area,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to create cleaning area",
    });
  }
};

// Get all cleaning areas
export const getCleaningAreas = async (req, res) => {
  try {
    const areas = await prisma.cleaningArea.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });

    res.json({ areas });
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve cleaning areas",
    });
  }
};

// Record completed cleaning
export const completeCleaning = async (req, res) => {
  try {
    const areaId = Number(req.params.id);

    if (!Number.isInteger(areaId) || areaId <= 0) {
      return res.status(400).json({
        message: "Invalid cleaning area ID",
      });
    }

    const { notes } = req.body;

    const area = await prisma.cleaningArea.findUnique({
      where: { id: areaId },
    });

    if (!area || !area.isActive) {
      return res.status(404).json({
        message: "Cleaning area not found",
      });
    }

    const record = await prisma.cleaningRecord.create({
      data: {
        cleaningAreaId: areaId,
        cleanedById: req.user.id,
        cleanedAt: new Date(),
        notes,
        date: new Date(),
      },
    });

    res.status(201).json({
      message: "Cleaning completed successfully",
      record,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to record cleaning",
    });
  }
};

// Get cleaning history
export const getCleaningHistory = async (req, res) => {
  try {
    const records = await prisma.cleaningRecord.findMany({
      include: {
        cleaningArea: true,
      },
      orderBy: { cleanedAt: "desc" },
    });

    res.json({ records });
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve cleaning history",
    });
  }
};