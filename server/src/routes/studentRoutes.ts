
import { Router } from "express";

import {
  addStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent
} from "../controllers/studentController.js";

import {
  protect,
  authorize
} from "../middleware/authMiddleware.js";

const router = Router();

// Only logged-in administrators can manage students
router.use(protect, authorize("admin"));

router.post("/", addStudent);

router.get("/", getStudents);

router.get("/:id", getStudentById);

router.put("/:id", updateStudent);

router.delete("/:id", deleteStudent);

export default router;
