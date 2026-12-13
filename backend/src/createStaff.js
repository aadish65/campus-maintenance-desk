import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import prisma from "./config/prisma.js";

dotenv.config();

const createStaff = async () => {
  try {
    const email = process.env.STAFF_EMAIL?.trim().toLowerCase();
    const password = process.env.STAFF_PASSWORD;

    if (!email || !password) {
      throw new Error("STAFF_EMAIL and STAFF_PASSWORD must be configured");
    }

    const existingStaff = await prisma.user.findUnique({
      where: { email },
    });

    if (existingStaff) {
      console.log("Staff account already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const staff = await prisma.user.create({
      data: {
        name: "Maintenance Staff",
        email,
        password: hashedPassword,
        role: "MAINTENANCE_STAFF",
      },
    });

    console.log("Staff account created:", staff.email);
  } catch (error) {
    console.error("Error creating staff:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

createStaff();