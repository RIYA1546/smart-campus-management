import express from "express";

import {
  addFaculty,
  getFaculty,
  getFacultyById,
  updateFaculty,
  deleteFaculty,
} from "../controllers/facultyController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Only logged-in admins can manage faculty
router.use(protect, authorize("admin"));

router.post("/", addFaculty);
router.get("/", getFaculty);
router.get("/:id", getFacultyById);
router.put("/:id", updateFaculty);
router.delete("/:id", deleteFaculty);

export default router;