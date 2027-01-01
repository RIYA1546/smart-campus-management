import { Request, Response } from "express";
import Faculty from "../models/Faculty.js";

// Add faculty
export const addFaculty = async (req: Request, res: Response) => {
  try {
    const faculty = await Faculty.create(req.body);

    res.status(201).json({
      success: true,
      message: "Faculty added successfully",
      faculty,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.code === 11000
        ? "Email or Employee ID already exists"
        : error.message,
    });
  }
};

// Get all faculty
export const getFaculty = async (req: Request, res: Response) => {
  try {
    const { search, department } = req.query;

    const filter: Record<string, any> = {};

    if (department && department !== "All") {
      filter.department = department;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { employeeId: { $regex: search, $options: "i" } },
        { designation: { $regex: search, $options: "i" } },
      ];
    }

    const faculty = await Faculty.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: faculty.length,
      faculty,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get faculty by ID
export const getFacultyById = async (req: Request, res: Response) => {
  try {
    const faculty = await Faculty.findById(req.params.id);

    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: "Faculty not found",
      });
    }

    res.status(200).json({
      success: true,
      faculty,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Update faculty
export const updateFaculty = async (req: Request, res: Response) => {
  try {
    const faculty = await Faculty.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: "Faculty not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Faculty updated successfully",
      faculty,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.code === 11000
        ? "Email or Employee ID already exists"
        : error.message,
    });
  }
};

// Delete faculty
export const deleteFaculty = async (req: Request, res: Response) => {
  try {
    const faculty = await Faculty.findByIdAndDelete(req.params.id);

    if (!faculty) {
      return res.status(404).json({
        success: false,
        message: "Faculty not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Faculty deleted successfully",
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};