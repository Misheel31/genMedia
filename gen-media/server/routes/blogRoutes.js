import express from "express";

import {
  createBlog,
  deleteBlog,
  getAllBlogs,
  getPublishedBlogs,
  getSinglePublishedBlog,
  updateBlog,
} from "../controllers/blogController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getPublishedBlogs);
router.get("/:id", getSinglePublishedBlog);

// Admin routes
router.get("/admin/all", authMiddleware, getAllBlogs);
router.post("/", authMiddleware, createBlog);
router.put("/:id", authMiddleware, updateBlog);
router.delete("/:id", authMiddleware, deleteBlog);

export default router;
