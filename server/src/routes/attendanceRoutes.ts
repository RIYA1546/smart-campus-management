import express from "express";

import {
  getAttendancePeople,
  markAttendance,
  getAttendance,
  getAttendanceReport,
} from "../controllers/attendanceController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/people", getAttendancePeople);
router.post("/mark", markAttendance);
router.get("/", getAttendance);
router.get("/report", getAttendanceReport);

export default router;