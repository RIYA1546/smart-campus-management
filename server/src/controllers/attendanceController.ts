import { Request, Response } from "express";
import mongoose from "mongoose";
import Attendance from "../models/Attendance.js";
import Student from "../models/Student.js";
import Faculty from "../models/Faculty.js";

const validTypes = ["Student", "Faculty"];
const validStatuses = ["Present", "Absent", "Late", "Leave"];

const isValidDate = (date: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;

  const parsed = new Date(`${date}T00:00:00.000Z`);

  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date;
};

// Get people for attendance
export const getAttendancePeople = async (
  req: Request,
  res: Response
) => {
  try {
    const type = String(req.query.type || "Student");

    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid person type",
      });
    }

    const Model = type === "Student" ? Student : Faculty;

    const people = await Model.find()
      .select("name email rollNumber employeeId department")
      .sort({ name: 1 });

    res.json({ success: true, people });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Mark or update attendance
export const markAttendance = async (
  req: Request,
  res: Response
) => {
  try {
    const { personId, personType, date, status, remarks } = req.body;

    if (!mongoose.isValidObjectId(personId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid person ID",
      });
    }

    if (!validTypes.includes(personType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid person type",
      });
    }

    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance date",
      });
    }

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance status",
      });
    }

    const Model = personType === "Student" ? Student : Faculty;
    const person = await Model.findById(personId);

    if (!person) {
      return res.status(404).json({
        success: false,
        message: "Student or faculty member not found",
      });
    }

    const attendance = await Attendance.findOneAndUpdate(
      { personId, personType, date },
      { status, remarks: remarks || "" },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({
      success: true,
      message: "Attendance saved successfully",
      attendance,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get date-wise attendance
export const getAttendance = async (
  req: Request,
  res: Response
) => {
  try {
    const { date, personType, search } = req.query;

    const filter: Record<string, any> = {};

    if (date) {
      if (!isValidDate(String(date))) {
        return res.status(400).json({
          success: false,
          message: "Invalid date",
        });
      }
      filter.date = date;
    }

    if (personType && validTypes.includes(String(personType))) {
      filter.personType = personType;
    }

    const records = await Attendance.find(filter).sort({
      createdAt: -1,
    });

    const results = await Promise.all(
      records.map(async (record) => {
        const Model =
          record.personType === "Student" ? Student : Faculty;

        const person = await Model.findById(record.personId).select(
          "name email rollNumber employeeId department"
        );

        return {
          ...record.toObject(),
          person,
        };
      })
    );

    const filtered = search
      ? results.filter((item) =>
          item.person?.name
            ?.toLowerCase()
            .includes(String(search).toLowerCase())
        )
      : results;

    res.json({
      success: true,
      attendance: filtered,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get individual attendance report
export const getAttendanceReport = async (
  req: Request,
  res: Response
) => {
  try {
    const { personId, personType, from, to } = req.query;

    if (
      !mongoose.isValidObjectId(personId) ||
      !validTypes.includes(String(personType))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid person details",
      });
    }

    if (
      !isValidDate(String(from)) ||
      !isValidDate(String(to)) ||
      String(from) > String(to)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid report date range",
      });
    }

    const attendance = await Attendance.find({
      personId,
      personType,
      date: { $gte: from, $lte: to },
    }).sort({ date: 1 });

    const present = attendance.filter(
      (item) => item.status === "Present"
    ).length;

    const late = attendance.filter(
      (item) => item.status === "Late"
    ).length;

    const absent = attendance.filter(
      (item) => item.status === "Absent"
    ).length;

    const leave = attendance.filter(
      (item) => item.status === "Leave"
    ).length;

    // Leave is excluded from the percentage denominator.
    const workingDays = present + late + absent;
    const percentage = workingDays
      ? Number((((present + late) / workingDays) * 100).toFixed(2))
      : 0;

    res.json({
      success: true,
      summary: {
        present,
        late,
        absent,
        leave,
        workingDays,
        percentage,
      },
      attendance,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};