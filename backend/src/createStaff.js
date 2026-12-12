import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import prisma from "./config/prisma.js";

dotenv.config();

const createStaff = async () => {
  try {
    const email = "staff@campusdesk.com";
    const password = "Staff@12345";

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
  } finally {
    await prisma.$disconnect();
  }
};

createStaff();