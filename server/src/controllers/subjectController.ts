import { Request, Response } from "express";
import mongoose from "mongoose";
import Subject from "../models/Subject.js";
import Course from "../models/Course.js";

export const addSubject = async (req: Request, res: Response) => {
  try {
    const { course, semester } = req.body;

    if (!mongoose.isValidObjectId(course)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid course",
      });
    }

    const selectedCourse = await Course.findById(course);

    if (!selectedCourse) {
      return res.status(404).json({
        success: false,
        message: "Selected course not found",
      });
    }

    if (Number(semester) > selectedCourse.totalSemesters) {
      return res.status(400).json({
        success: false,
        message: "Semester exceeds the course semester count",
      });
    }

    const subject = await Subject.create(req.body);

    res.status(201).json({
      success: true,
      message: "Subject added successfully",
      subject,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message:
        error.code === 11000
          ? "Subject code already exists"
          : error.message,
    });
  }
};

export const getSubjects = async (req: Request, res: Response) => {
  try {
    const { search, course, semester } = req.query;
    const filter: Record<string, any> = {};

    if (course) filter.course = course;
    if (semester) filter.semester = Number(semester);

    if (search) {
      filter.$or = [
        { subjectName: { $regex: search, $options: "i" } },
        { subjectCode: { $regex: search, $options: "i" } },
      ];
    }

    const subjects = await Subject.find(filter)
      .populate("course", "courseName courseCode")
      .sort({ createdAt: -1 });

    res.json({ success: true, subjects });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSubject = async (req: Request, res: Response) => {
  try {
    if (req.body.course) {
      if (!mongoose.isValidObjectId(req.body.course)) {
        return res.status(400).json({
          success: false,
          message: "Invalid course selected",
        });
      }

      const selectedCourse = await Course.findById(req.body.course);

      if (!selectedCourse) {
        return res.status(404).json({
          success: false,
          message: "Selected course not found",
        });
      }

      const semester = Number(req.body.semester);

      if (
        Number.isFinite(semester) &&
        semester > selectedCourse.totalSemesters
      ) {
        return res.status(400).json({
          success: false,
          message: "Semester exceeds the course semester count",
        });
      }
    }

    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate("course", "courseName courseCode");

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    res.json({
      success: true,
      message: "Subject updated successfully",
      subject,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message:
        error.code === 11000
          ? "Subject code already exists"
          : error.message,
    });
  }
};

export const deleteSubject = async (req: Request, res: Response) => {
  try {
    const subject = await Subject.findByIdAndDelete(req.params.id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    res.json({ success: true, message: "Subject deleted successfully" });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};