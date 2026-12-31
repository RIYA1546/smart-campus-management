
import { Request, Response } from "express";
import Student from "../models/Student.js";

// ADD STUDENT
export const addStudent = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      name,
      email,
      phone,
      rollNumber,
      department,
      semester,
      gender,
      address
    } = req.body;

    if (
      !name ||
      !email ||
      !phone ||
      !rollNumber ||
      !department ||
      !semester ||
      !gender
    ) {
      res.status(400).json({
        success: false,
        message: "Please fill all required fields"
      });
      return;
    }

    const existing = await Student.findOne({
      $or: [
        { email: email.toLowerCase() },
        { rollNumber }
      ]
    });

    if (existing) {
      res.status(409).json({
        success: false,
        message: "Email or roll number already exists"
      });
      return;
    }

    const student = await Student.create({
      name,
      email,
      phone,
      rollNumber,
      department,
      semester,
      gender,
      address
    });

    res.status(201).json({
      success: true,
      message: "Student added successfully",
      student
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to add student"
    });
  }
};

// GET ALL STUDENTS
export const getStudents = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { search, department, semester } = req.query;

    const filter: Record<string, unknown> = {};

    if (search) {
      const regex = new RegExp(
        String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { name: regex },
        { email: regex },
        { rollNumber: regex }
      ];
    }

    if (department) {
      filter.department = department;
    }

    if (semester) {
      const semesterNumber = Number(semester);

      if (!Number.isInteger(semesterNumber)) {
        res.status(400).json({
          success: false,
          message: "Invalid semester"
        });
        return;
      }

      filter.semester = semesterNumber;
    }

    const students = await Student.find(filter).sort({
      createdAt: -1
    });

    res.status(200).json({
      success: true,
      count: students.length,
      students
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch students"
    });
  }
};

// GET SINGLE STUDENT
export const getStudentById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      res.status(404).json({
        success: false,
        message: "Student not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      student
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid student ID"
    });
  }
};

// UPDATE STUDENT
export const updateStudent = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const allowedFields = [
      "name",
      "email",
      "phone",
      "rollNumber",
      "department",
      "semester",
      "gender",
      "address",
      "status"
    ];

    const updates: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.email) {
      updates.email = String(updates.email).toLowerCase();
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!student) {
      res.status(404).json({
        success: false,
        message: "Student not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Student updated successfully",
      student
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Unable to update student. Check duplicate email or roll number."
    });
  }
};

// DELETE STUDENT
export const deleteStudent = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const student = await Student.findByIdAndDelete(
      req.params.id
    );

    if (!student) {
      res.status(404).json({
        success: false,
        message: "Student not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Student deleted successfully"
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Unable to delete student"
    });
  }
};
