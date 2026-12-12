import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import prisma from "./config/prisma.js";

dotenv.config();

const createSupervisor = async () => {
  try {
    const email = "supervisor@campusdesk.com";
    const password = "Supervisor@12345";

    const existing = await prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      console.log("Supervisor already exists");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await prisma.user.create({
      data: {
        name: "Cleaning Supervisor",
        email,
        password: hashedPassword,
        role: "CLEANING_SUPERVISOR",
      },
    });

    console.log("Supervisor created successfully");
  } catch (error) {
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
};

createSupervisor();