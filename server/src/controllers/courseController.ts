import { Request, Response } from "express";
import Course from "../models/Course.js";
import Subject from "../models/Subject.js";

export const addCourse = async (req: Request, res: Response) => {
  try {
    const course = await Course.create(req.body);

    res.status(201).json({
      success: true,
      message: "Course added successfully",
      course,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message:
        error.code === 11000
          ? "Course code already exists"
          : error.message,
    });
  }
};

export const getCourses = async (req: Request, res: Response) => {
  try {
    const { search, department } = req.query;
    const filter: Record<string, any> = {};

    if (department && department !== "All") {
      filter.department = department;
    }

    if (search) {
      filter.$or = [
        { courseName: { $regex: search, $options: "i" } },
        { courseCode: { $regex: search, $options: "i" } },
        { department: { $regex: search, $options: "i" } },
      ];
    }

    const courses = await Course.find(filter).sort({ createdAt: -1 });

    res.json({ success: true, courses });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCourseById = async (req: Request, res: Response) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    res.json({ success: true, course });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateCourse = async (req: Request, res: Response) => {
  try {
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    res.json({
      success: true,
      message: "Course updated successfully",
      course,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message:
        error.code === 11000 ? "Course code already exists" : error.message,
    });
  }
};

export const deleteCourse = async (req: Request, res: Response) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const subjectCount = await Subject.countDocuments({ course: course._id });

    if (subjectCount > 0) {
      return res.status(409).json({
        success: false,
        message: "Delete this course's subjects before deleting the course.",
      });
    }

    await course.deleteOne();

    res.json({ success: true, message: "Course deleted successfully" });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};