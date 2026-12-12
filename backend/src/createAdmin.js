import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import prisma from "./config/prisma.js";

dotenv.config();

const createAdmin = async () => {
  try {
    const email = "admin@campusdesk.com";
    const password = "Admin@12345";

    const existingAdmin = await prisma.user.findUnique({
      where: { email },
    });

    if (existingAdmin) {
      console.log("Admin account already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await prisma.user.create({
      data: {
        name: "CampusDesk Admin",
        email,
        password: hashedPassword,
        role: "ADMIN",
      },
    });

    console.log("Admin created successfully:", admin.email);
  } catch (error) {
    console.error("Error creating admin:", error);
  } finally {
    await prisma.$disconnect();
  }
};

createAdmin();