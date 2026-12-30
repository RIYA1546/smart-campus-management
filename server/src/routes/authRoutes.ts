
import { Router } from "express";
import {
  register,
  login
} from "../controllers/authController.js";

import {
  protect
} from "../middleware/authMiddleware.js";

const router = Router();

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected route
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user
  });
});

export default router;
