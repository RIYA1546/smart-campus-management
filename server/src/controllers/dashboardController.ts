
import { Request, Response } from "express";
import User from "../models/User.js";

export const getDashboardStats = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const [
      totalStudents,
      totalFaculty,
      totalAdmins
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "faculty" }),
      User.countDocuments({ role: "admin" })
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        totalFaculty,
        totalAdmins,
        totalUsers:
          totalStudents + totalFaculty + totalAdmins
      }
    });

  } catch (error) {
    console.error("Dashboard error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard statistics"
    });
  }
};
