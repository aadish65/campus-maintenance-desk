
import prisma from "../config/prisma.js";

export const createNotification = async ({
    userId,
    title,
    message,
    type = "INFO",
    complaintId = null,
}) => {
    if (!userId || !title || !message) {
        throw new Error("Notification user, title and message are required.");
    }

    return prisma.notification.create({
        data: {
            userId: Number(userId),
            title,
            message,
            type,
            complaintId: complaintId ? Number(complaintId) : null,
        },
    });
};

export const createNotifications = async (notifications) => {
    if (!Array.isArray(notifications) || notifications.length === 0) {
        return;
    }

    return prisma.notification.createMany({
        data: notifications.map((notification) => ({
            userId: Number(notification.userId),
            title: notification.title,
            message: notification.message,
            type: notification.type || "INFO",
            complaintId: notification.complaintId
                ? Number(notification.complaintId)
                : null,
        })),
    });
};
